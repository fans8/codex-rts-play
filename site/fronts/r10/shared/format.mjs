// Plain scenario data. No executable plans, references, embedded saves or author callbacks.
function need(ok,why){if(!ok)throw Error(why)}
const keys=(o,allow)=>{need(o&&Object.getPrototypeOf(o)===Object.prototype,'Expected an object');for(const k of Object.keys(o))need(allow.split(' ').includes(k),'Unsupported field: '+k)}
const bounded=(x,n)=>Number.isInteger(x)&&x>=0&&x<n
export function parseMap(raw){
 need(typeof raw==='string'&&new TextEncoder().encode(raw).length<=4194304,'Maximum file size is 4 MiB')
 let d;try{d=JSON.parse(raw)}catch{throw Error('Invalid JSON. Export a scenario from the map editor.')}
 let budget=300000
 function walk(o,h=0){
  need(h<=25&&--budget>0,'Map exceeds data limits')
  if(!o||typeof o!=='object'){
   if(typeof o==='string')need(o.length<=65536&&!/[<>\\/]|(?:javascript|data|file|http|blob):/i.test(o),'Only local scenario data accepted')
   if(typeof o==='number')need(Number.isFinite(o)&&Math.abs(o)<=Number.MAX_SAFE_INTEGER,'Invalid number')
   return
  }
  for(let k of Object.keys(o)){need(!['__proto__','constructor','prototype'].includes(k)&&/^[\w.:-]{1,128}$/.test(k),'Invalid data key');walk(o[k],h+1)}
 }
 walk(d)
 keys(d,'schema version platformIdentity terrain resources startingBuildings startingUnits startingResources startingTech enemyAi objectives missionScript enemyAiFoundation baseConstructionRuntime scienceInitialState editorInitialProperties editorAuthority skyguardRuntime transportRuntime replayPresentation')
 need(d.schema==='rts-scenario'&&d.version===1,'Expected rts-scenario version 1')
 const t=d.terrain
 keys(t,'width height tileSize tiles theme tileset')
 const {width:w,height:h}=t
 need(w>=8&&h>=8&&bounded(w,257)&&bounded(h,257)&&w*h<=32768&&t.tileSize===32&&Array.isArray(t.tiles)&&t.tiles.length===w*h,'Check dimensions, tile size and cell count')
 for(let tile of t.tiles)if(typeof tile!=='string')keys(tile,'type elevation isRamp soil surface blocksSight rampDirection rampStyle')
 let engine
 if(t.tileset?.id==='space-platform-v1'&&!t.theme){keys(t.tileset,'id version');engine=3}
 else {
  need(!t.tileset&&t.theme?.id==='frontier-editor-v1','Unsupported terrain system')
  keys(t.theme,'id version layout skin seed snowPhase ramps abyssCells iceGround iceProps props rampGroups')
  engine=t.theme.skin===undefined?1:t.theme.skin==='icefield-free-brush-private-v1'?0:t.theme.skin==='sand-sea-graybox-v1'?2:-1
  need(engine>=0,'Unknown terrain skin')
  for(const p of t.theme.iceProps??t.theme.props??[])keys(p,'id kind cell z facing variant')
  for(const r of t.theme.ramps??[]){keys(r,'id stamp points lowerWidth upperWidth');keys(r.stamp,'direction rise lanes a b anchor');for(const p of r.points)keys(p,'x y')}
 }
 const ids=new Set
 for(const [name,allowed] of [['startingBuildings','id type owner tileX tileY'],['startingUnits','id role owner tileX tileY hpAuthority facingDirection'],['resources','id type tileX tileY amount']]){
  need(Array.isArray(d[name])&&d[name].length<=512,'Check '+name)
  for(let q of d[name]){
   keys(q,allowed);need(typeof q.id==='string'&&/^[a-zA-Z0-9][\w.-]{0,95}$/.test(q.id)&&!ids.has(q.id)&&!(q.id in Object.prototype),'Use unique local IDs');ids.add(q.id)
   need(bounded(q.tileX,w)&&bounded(q.tileY,h),'Outside bounds: '+q.id)
   if(name==='resources')need(['mineral','vespene-geyser'].includes(q.type)&&bounded(q.amount,1000001)&&q.amount>0,'Invalid resource')
   else need(['player','enemy'].includes(q.owner),'Expected player or enemy')
  }
 }
 for(const side of ['player','enemy']){
  need(d.startingBuildings.some(b=>b.type==='base'&&b.owner===side),'Add a '+side+' Command Center')
  need(d.startingUnits.some(b=>b.role==='worker'&&b.owner===side),'Add a '+side+' worker')
 }
 need(!d.missionScript?.length&&!d.enemyAi?.scriptedWaves?.length,'Use an unscripted scenario')
 need(d.resources.some(q=>q.type==='mineral'),'Add accessible minerals for both sides')
 const seed=d.enemyAiFoundation?.seed??'legacy-map-default'
 need(typeof seed==='string'&&/^[a-zA-Z0-9_-]{1,90}$/.test(seed),'Invalid seed')
 // Only the fields below ever reach the engine. Editor/runtime metadata gets discarded.
 return {engine,seed,layout:{schema:d.schema,version:1,terrain:t,startingBuildings:d.startingBuildings,startingUnits:d.startingUnits,resources:d.resources}}
}
export async function digest(bytes){return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),v=>v.toString(16).padStart(2,'0')).join('')}

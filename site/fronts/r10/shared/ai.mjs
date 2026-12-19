// One controller per match. No map key, scenario name or seed is accepted here.
// Keep decisions in the world for checkpoints. Only the bounded audit stays external.
function commandStaff(engine,spatial){
 const {Hs,_d,fe,Pk,Zt,De,de,Ks,St,ko,ws,du,af,u7,mue,j5,Ik,RH,Ch,P1,D9}=engine
 const report=spatial.reports
 report.campaign=[];report.expansionReceipts=[]
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
 const time=w=>w.missionElapsedSeconds
 const flags=w=>w.enemyAiFoundation.campaign??={revision:1,posture:'screen',changed:0,seen:-999,cooldown:0,ready:0,nextSurvey:0,scan:0,nextAir:0,airFail:0,homeIncome:0,newIncome:0}
 const audit=(w,kind,props={})=>{let list=report.campaign;list.push({time:time(w),kind,...props});if(list.length>220)list.shift()}
 function transition(w,posture,why){
  const state=flags(w); if(state.posture===posture)return
  audit(w,'transition',{from:state.posture,to:posture,why})
  state.posture=posture;state.changed=time(w)
 }
 const armed=u=>['soldier','flameguard','prowler','raider','ghost'].includes(u.role)
 const operational=u=>u.hp>0&&!u.enemyWorkerDefense&&!u.productionExitTransit&&!u.carriedByTransportId&&!u.garrisonedInBuildingId&&!u.pendingGarrisonBuildingId
 const danger=(w,p,r,age=16)=>w.enemyAiFoundation.memory.filter(q=>time(w)-q.lastSeen<age&&dist(p,q)<r&&((q.kind==='unit'&&q.role!=='worker')||['bunker','missile-turret'].includes(q.role??q.type??q.buildingType)))
 function observe(w){
  const a=w.enemyAiFoundation,t=time(w)
  if(w.editor.playtestEnemyAiSettings.masterAiPlan&&w.enemyMasterAi)return
  // The skirmish preset has no campaign master plan. Use its native sight and detection filters.
  const s=flags(w)
  const known=engine.oAe({plan:{budgets:{observationsPerCadence:64}},runtime:{cadenceTick:s.epoch??0},units:w.units,buildings:w.buildings,mapData:w.mapData,defenseRadiusTiles:16,observationEpoch:s.epoch??0})
  s.epoch=(s.epoch??0)+1
  const memory=new Map(a.memory.filter(q=>t-q.lastSeen<45).map(q=>[q.id,q]))
  for(const seen of known){
   const unit=seen.entityKind==='unit'?w.units.find(u=>u.id===seen.entityId):null
   const b=seen.entityKind==='building'?w.buildings.find(u=>u.id===seen.entityId):null
   const pt=de(w.mapData,seen.tileX,seen.tileY)
   memory.delete(seen.entityId)
   memory.set(seen.entityId,{id:seen.entityId,kind:seen.entityKind,role:seen.roleOrType,x:pt.x,y:pt.y,lastSeen:t,...(b?{footprint:engine.sr(b.type,b.tileX,b.tileY)}:{}),...(unit?{armor:engine.hf(unit,w.techTree),siege:unit.raiderLocomotionFireControl?.mode==='siege'}:{})})
  }
  a.memory=[...memory.values()].slice(-128)
 }
 function survey(w,base,exp,workers,army){
  const s=flags(w),t=time(w),m=w.mapData,env=spatial.prepare(w)
  if(!env||exp?.paidCommitmentUsed||workers.length<8||!af(w).some(b=>b.type==="barracks")||s.nextSurvey>t||danger(w,base,580).length)return
  const home=spatial.candidates(m,w.resourceNodes).filter(r=>r.type==='mineral'&&dist(r,base)<460)
  const stock=home.reduce((n,q)=>n+q.amount,0)
  s.draining=stock<home.length*440
  s.saturated=workers.length>=Math.max(8,Math.ceil(home.length*1.22))
  if(!s.saturated&&!s.draining)return
  s.nextSurvey=t+9
  // Test reachable approaches and the sides of the corridor before wider radial exploration.
  const unit=workers.find(u=>u.id===s.scoutId&&RH(w,u))??workers.find(u=>RH(w,u)&&!u.order?.deliveryPolicy?.manual)
  if(s.scan>=32){s.nextSurvey=t+90;s.scan=0;return}
  if(!unit||workers.some(u=>u.id===s.scoutId&&u.order.kind==='move'))return
  const sight=Hs(w.units,w.buildings,'enemy'),open=r=>r.type==='mineral'&&r.amount>0&&_d(m,sight,r.x,r.y)&&dist(r,base)>460
  if(s.plots?.some(p=>plotSafe(w,p)))return
  const visibleOre=w.resourceNodes.filter(open)
  if(visibleOre.some(q=>visibleOre.filter(z=>dist(q,z)<155).length>=3)){
   if(!s.found){s.found=t;audit(w,'cluster-sighted',{ores:visibleOre.map(q=>q.id)})}
   if(!s.skipCluster||t>=s.skipCluster)return
  }
  const center=env.attack,ang=Math.atan2(center.y-base.y,center.x-base.x)
  const blockers=St({mapData:m,resourceNodes:w.resourceNodes.filter(r=>_d(m,sight,r.x,r.y)),buildings:af(w)}).blockedTileKeys
  for(let k=0;k<5;k++){
   const i=s.scan++,a=ang+[0,.18,-.18,.45,-.45,1,-1,Math.PI][Math.floor(i/4)%8],
     d=Math.min([m.tileSize*19,dist(base,center)*.715,m.tileSize*33,m.tileSize*51][i%4],Math.max(490,dist(base,center)*.76))
   if(i%4&&d<=m.tileSize*19)continue
   const tile=De(m,base.x+Math.cos(a)*d,base.y+Math.sin(a)*d)
   if(!m.isWalkable(tile.tileX,tile.tileY))continue
   const p=de(m,tile.tileX,tile.tileY)
   if(dist(p,center)<540||dist(p,base)<440||_d(m,sight,p.x,p.y)||danger(w,p,450,50).length)continue
   const path=Ks(De(m,unit.x,unit.y),tile,m,{blockedTileKeys:blockers})
   if(path.at(-1)?.tileX!==tile.tileX||path.at(-1)?.tileY!==tile.tileY)continue
   ko({units:[unit],mapData:m,resourceNodes:w.resourceNodes,buildings:w.buildings,targetX:p.x,targetY:p.y,terrainMode:'isometric',orderSource:'system',worldIndex:w.worldIndex,groupPathfindingRuntime:w.groupPathfindingRuntime,targetAvoidanceUnits:w.units})
   s.scoutId=unit.id;audit(w,'survey',{worker:unit.id,destination:p,order:unit.order.kind});break
  }
 }
 function sites(w,base){
  const s=flags(w),env=spatial.prepare(w),m=w.mapData
  if(!env||!s.draining&&!s.saturated)return []
  const remembered=s.plots?.filter(p=>plotSafe(w,p))??[]
  if(remembered.length)return remembered
  const seen=Hs(w.units,w.buildings,'enemy'),visible=q=>_d(m,seen,q.x,q.y)
  const mineral=w.resourceNodes.filter(r=>r.type==='mineral'&&visible(r)&&r.amount>0&&dist(r,base)>(s.draining?370:460))
  const opts=[],used=new Set(),own=af(w)
  for(const r of mineral){
   if(used.has(r.id))continue
   const group=mineral.filter(q=>dist(r,q)<155)
   if(group.length<3)continue
   group.forEach(q=>used.add(q.id))
   const richness=group.reduce((n,q)=>n+q.amount,0)
   if(richness<800||group.some(q=>danger(w,q,410,38).length))continue
   const mid=group.reduce((p,q)=>({x:p.x+q.x/group.length,y:p.y+q.y/group.length}),{x:0,y:0})
   const start=De(m,mid.x,mid.y),tested=new Set()
   for(let radius of [170,210,270])for(let k=0;k<12;k++){
    const angle=k*Math.PI/6
    const aim=De(m,mid.x+radius*Math.cos(angle),mid.y+radius*Math.sin(angle))
    const tile={tileX:aim.tileX-1,tileY:aim.tileY-2},key=tile.tileX+','+tile.tileY
    if(tile.tileX<0||tile.tileY<0||tested.has(key))continue
    tested.add(key)
    const preview=Zt({type:'base',owner:'enemy',id:'expansion-preview',...tile})
    if(!visible(preview)||dist(preview,base)<370||danger(w,preview,410,35).length||group.some(q=>dist(preview,q)>305))continue
    if(!Pk({mapData:m,buildings:w.buildings.filter(b=>b.owner==='enemy'||visible(b)),resourceNodes:w.resourceNodes.filter(visible),units:w.units.filter(u=>u.owner==='enemy'||visible(u)),proposedBuilding:preview,constructionState:w.construction}))continue
    let score=dist(mid,preview)+Math.max(0,148-Math.min(...group.map(q=>dist(q,preview))))*1.65+dist(preview,base)*.22-Math.min(12000,richness)/135
    opts.push({...tile,remaining:richness,approach:dist(preview,base),haul:group.reduce((n,q)=>n+dist(q,preview),0)/group.length,score,resourceIds:group.slice(0,3).map(r=>r.id)})
   }
  }
  const legal=opts.sort((a,b)=>a.score-b.score).slice(0,8).filter(env.access).slice(0,3)
  if(!legal.length&&mineral.length>=3)s.skipCluster=time(w)+15;s.site=legal[0]??null
  if(legal.length)s.plots=legal.map(q=>({...q,at:time(w)}))
  audit(w,'survey-result',{remote:mineral.length,valid:legal.length,site:s.site})
  return legal
 }
 function budget(w,base,m,workers,troops,supply,blocked){
  const s=flags(w),t=time(w)
  survey(w,base,m,workers,troops)
  if(m&&!m.paidCommitmentUsed&&(s.saturated||s.draining)&&t>=(s.lookAt??0)&&!s.plots?.some(p=>plotSafe(w,p))){
   s.lookAt=t+(s.scoutId ? .75 : 3)
   const vision=Hs(w.units,w.buildings,'enemy')
   const ore=w.resourceNodes.filter(q=>q.type==='mineral'&&dist(q,base)>460&&_d(w.mapData,vision,q.x,q.y)&&q.amount>0)
   if(!danger(w,base,560).length)followVein(w,ore,workers)
   if(ore.some(q=>ore.filter(r=>dist(q,r)<155).length>=3)){
    if(!s.found){s.found=t;audit(w,'cluster-sighted',{ores:ore.map(q=>q.id)})}
    if(sites(w,base).length)m.nextScanSeconds=t
   }
  }
  if(m&&!m.paidCommitmentUsed&&s.found&&!m.targetTile&&s.found>(s.scanned??-1)){s.scanned=s.found;m.nextScanSeconds=t}
  if(m?.targetTile&&!m.paidCommitmentUsed){
   const b=Zt({type:'base',owner:'enemy',id:'check',...m.targetTile})
   const visible=Hs(w.units,w.buildings,'enemy')
   const plot=s.plots?.find(q=>q.tileX===b.tileX&&q.tileY===b.tileY)
   if(!plot||!plotSafe(w,plot)){
    m.targetTile=null;m.resourceIds=[];m.nextScanSeconds=t
   }
  }
  if(m?.phase==='completed'){
   const b=w.buildings.find(q=>q.id===m.targetBuildingId)
   if(b&&t>=(s.reassess??0)){
    s.reassess=t+7
    const near=spatial.candidates(w.mapData,w.resourceNodes).filter(r=>r.type==='mineral'&&dist(r,b)<320).sort((x,y)=>dist(x,b)-dist(y,b))
    if(danger(w,b,350,7).length||!near.length){
     m.resourceIds=[];m.assignedWorkerIds=[]
    }else m.resourceIds=near.slice(0,3).map(r=>r.id)
   }
  }
  return supply||blocked||(!m?.paidCommitmentUsed&&!s.investment?.earmark)||danger(w,base,500,16).length>0
 }
 // Protect the existing 400 + 100 floor through brief gaps when all qualified builders are hauling.
 function expansion(w,m,urgent,native){
  const s=flags(w),t=time(w)
  if(m&&!m.paidCommitmentUsed&&t<s.retryAfter)return 0
  const keep=m?.targetTile&&m.phase==='saving'&&!m.paidCommitmentUsed
  const site=keep?{targetTile:m.targetTile,resourceIds:m.resourceIds}:null
  const before=m?.candidateCursor
  const reserve=native()
  if(m&&!m.paidCommitmentUsed&&before!==m.candidateCursor&&m.phase==='idle'){
   if(s.plots?.length)s.plots=site?s.plots.filter(z=>z.tileX!==site.targetTile.tileX||z.tileY!==site.targetTile.tileY):s.plots.slice(1)
   m.candidateCursor=0;s.recheckUntil=t+6;m.nextScanSeconds=t+3;audit(w,'plot-refused',{why:m.reason})
  }
  if(!m||m.paidCommitmentUsed||urgent)return reserve
  if(keep&&!reserve&&m.reason==='priority-or-recovery'&&u7(w).filter(u=>u.role==='worker').length>=10&&
    !u7(w).some(u=>RH(w,u))&&!Object.values(w.enemyAiFoundation.assignments).includes('repair')&&
    t-s.storedAt<5){
    Object.assign(m,site,{phase:'saving',reason:'pending-eligible-builder'})
    return 500
  }
  if(!reserve&&s.investment?.earmark&&s.plots?.length&&t<s.recheckUntil&&t-s.reserveStart<96)return 500
  if(!reserve){s.reserveStart=null;return 0}
  s.storedAt=t;s.reserveStart??=t
  if(t-s.reserveStart>96){
    s.retryAfter=t+35;s.reserveStart=null
    m.targetTile=null;m.resourceIds=[];m.phase='idle';m.reason='reassess-income'
    return 0
  }
  return Math.max(500,reserve)
 }
 function fleet(w,buildings,army,urgent,reserve,native){
  const s=flags(w),t=time(w),a=w.enemyAiFoundation
  const ready=type=>buildings.find(b=>b.type===type&&fe(b))
  const need=type=>!buildings.some(b=>b.type===type)&&!w.construction.plans.some(q=>q.owner==='enemy'&&q.buildingType===type)
  const env=spatial.prepare(w)
  const haveAir=du(w,'shade'),capacity=army>=4&&ready('refinery')&&env?.attack&&report.events.at(-1)?.approachLength>0
  s.airCapable=!!(ws()&&capacity&&(w.enemyGas>=100||a.gasTarget>0))
  if(urgent||reserve||!s.airCapable||haveAir>=2||s.nextAir>t)return reserve||urgent?{goal:null,holdGas:0,holdMinerals:0}:native()
  const type=!ready('factory')?'factory':!ready('starport')?'starport':'shade'
  if(type!=='shade'&&!need(type))return {goal:null,holdGas:Math.min(100,w.enemyGas),holdMinerals:0}
  const minerals=type==='shade'?150:j5(type),gas=type==='shade'?100:Ik(type)
  const hold={goal:'air-'+type,holdMinerals:minerals,holdGas:gas}
  if(w.enemyGas<gas||w.enemyMinerals<minerals){
    if(s.saving!==type){s.saving=type;s.saveStart=t}
    if(t-s.saveStart>36){s.nextAir=t+20;s.saving=null;return native()}
    return hold
  }
  const ok=type==='shade'?mue(w,'shade',0,ready('starport').id):engine.frontierLateConstruction1605(w,type,buildings.filter(q=>q.type==='base'&&fe(q)),u7(w).filter(q=>RH(w,q))).started
  s.airFail=ok?0:s.airFail+1
  s.nextAir=t+(ok?3:Math.min(32,4*s.airFail));s.saving=null
  audit(w,'air-commit',{type,ok,minerals,gas})
  return ok?{goal:hold.goal,holdGas:0,holdMinerals:0}:native()
 }
 function op(w,base,units,home,target,env){
  const a=w.enemyAiFoundation,s=flags(w),t=time(w),on=units.filter(operational)
  const troops=on.filter(q=>armed(q)&&q.hp/q.maxHp>=.55).sort((i,j)=>dist(i,base)-dist(j,base))
  const air=on.filter(q=>q.role==='shade')
  const contact=danger(w,base,630,2).sort((u,v)=>dist(u,base)-dist(v,base))
  const attack=env?.attack??home,open=report.events.at(-1)?.approachLength>0
  const guard=(s.posture==='push'&&troops.find(u=>u.id===s.guard))||troops[0],room=troops.length>=4&&base.hp/base.maxHp>.48
  const reserve=new Set()
  const threatened=contact.length>0
  if(threatened){
    s.seen=t;s.origin={x:contact[0].x,y:contact[0].y}
    if(s.posture==='push'||s.posture==='regroup'){s.cooldown=t+28;a.strategy.counterattackUntilSeconds=0}
    transition(w,'repel','seen-at-home')
  }else if(s.posture==='repel'&&t-s.seen>=5){
    if(room&&open&&s.cooldown<=t){s.ready=t+5;transition(w,'regroup','threat-cleared')}
    else if(t-s.seen>18||!open){s.cooldown=t+18;transition(w,'screen','insufficient-reserve-or-path')}
  }else if(s.posture==='regroup'){
    if(!room||!open||t-s.seen>29){transition(w,'screen','unsafe-to-counter')}
    else if(t>=s.ready&&troops.filter(q=>dist(q,base)<635).length>=3){
     s.count=troops.length;s.guard=guard.id;s.destination={x:attack.x,y:attack.y};s.end=t+68
     const vector={x:s.origin.x-base.x,y:s.origin.y-base.y}
     const mark=a.memory.find(q=>q.kind==='building'&&q.role==='base'&&t-q.lastSeen<30&&(q.x-base.x)*vector.x+(q.y-base.y)*vector.y>0&&dist(q,attack)<480)
     s.preferred=mark?.id??null
     audit(w,'counter-goal',{origin:s.origin,target:s.destination,basis:mark?'observed-base':'public-start',guard:guard.id})
     a.strategy.counterattackUntilSeconds=s.end
     transition(w,'push','rally-ready')
     if(a.phase!=='march')Ch(w,'march','counterattack-window')
     a.baselineStrength=troops.length-1
    }
  }
  const lost=s.preferred&&!a.memory.some(q=>q.id===s.preferred&&t-q.lastSeen<35&&
    (!_d(w.mapData,Hs(w.units,w.buildings,'enemy'),q.x,q.y)||w.buildings.some(b=>b.id===q.id&&b.hp>0)))
  if(s.posture==='push'&&(lost||!open||t>s.end||troops.length<Math.max(3,Math.ceil(s.count*.6))||base.hp/base.maxHp<.45||a.phase==='retreat'||!s.destination||dist(s.destination,attack)>380)){
    s.cooldown=t+35;a.strategy.counterattackUntilSeconds=0;transition(w,'recover','loss-timeout-or-target-changed')
  }
  if(s.posture==='recover'&&t-s.changed>14)transition(w,'screen','reset')
  const defending=['repel','regroup','recover'].includes(s.posture)
  const counter=s.posture==='push'
  const forward=reinforce(w,home,base,attack,troops,!open||threatened||counter||defending)
  const combined=air.length&&troops.length>=3&&open&&!defending&&a.phase!=='retreat'&&a.phase!=='reform'&&(counter||['march','engage'].includes(a.phase))
  if(counter&&guard)reserve.add(guard.id)
  // Native tactical fallback can be the rally point if a reverse route to the
  // (occupied) command center has no exact path. Reinforce the actual front
  // on a live offensive, never when reforming or when home is threatened.
  const fallback=combined&&(target.id===base.id||dist(target,base)<240)
  const move=counter?s.destination:fallback?attack:target
  // When ground troops are ready slightly before the first wing, wait briefly at the muster point.
  const staging=!air.length&&!threatened&&!counter&&!defending&&open&&s.airCapable&&
    du(w,'shade')>0&&a.phase==='march'&&troops.length>=4&&troops.filter(u=>dist(u,base)<570).length>=3
  if(staging)s.liftDeadline??=t+25
  const lead=troops.filter(q=>!reserve.has(q.id)).sort((i,j)=>dist(i,move)-dist(j,move))[0]
  const aa=lead&&a.memory.some(q=>t-q.lastSeen<7&&['missile-turret','bunker','skyguard','soldier','shade','warden'].includes(q.role??q.buildingType??q.type)&&dist(q,lead)<400)
  if(combined&&lead){
    const length=Math.max(1,dist(lead,move))
    const offset=aa?-Math.min(160,dist(lead,home)):Math.min(130,length)
    s.focus={x:move.x,y:move.y}
    const aim=aa?home:move,scale=Math.abs(offset)/Math.max(1,dist(lead,aim))
    s.cover={x:lead.x+(aim.x-lead.x)*scale,y:lead.y+(aim.y-lead.y)*scale}
    s.airMode=aa?'stand-off':'escort'
    if(t>=(s.nextReport??0)){s.nextReport=t+3;audit(w,'joint',{focus:s.focus,lead:lead.id,wing:air.map(q=>q.id),airMode:s.airMode,cover:s.cover,approachFallback:!!fallback})}
  }else{s.airMode=air.length?'screen':'none';s.focus=null}
  if(counter)s.guard=guard?.id
  return unit=>{
   home={x:home.x,y:home.y}
   if(unit.role==='shade'){
     if(unit.hp/unit.maxHp<.45||a.phase==='retreat'||!open)return [home,'move']
     if(combined&&lead)return [s.cover,aa?'move':'attackMove']
     return [threatened?s.origin:home,'attackMove']
   }
   if(!armed(unit)||unit.raiderLocomotionFireControl?.mode==='siege')return
   if(threatened)return [s.origin,'attackMove']
   if(forward)return forward(unit)
   if(reserve.has(unit.id)||defending||!open||staging&&s.liftDeadline>t)return [home,'attackMove']
   if(counter)return [unit.hp/unit.maxHp<.45?home:s.destination,'attackMove']
   if(combined&&lead&&!a.recovering.includes(unit.id)&&(unit.id===lead.id||
     fallback&&unit.hp/unit.maxHp>=.55&&unit.id!==guard?.id))return [s.focus,'attackMove']
  }
 }
 function income(w,receipts){
  const s=flags(w),m=w.enemyAiFoundation.secondBaseExpansion
  for(const row of receipts)if(row.kind==='mineral'||row.kind==='minerals'){
    const entry=(s.deposits??=[]);let account=entry.find(q=>q.id===row.base)
    if(!account){account={id:row.base,first:time(w),sum:0};entry.push(account)}
    account.sum+=row.amount
    if(m?.completedOnce&&row.base===m.targetBuildingId){
     s.newIncome+=row.amount
     if(report.expansionReceipts.length<240)report.expansionReceipts.push({...row,t:time(w),balance:w.enemyMinerals})
    }else s.homeIncome+=row.amount
  }
 }
 // Shared skirmish controller. All commands go back to the host's regular construction,
// movement and delivery APIs. Keep compact decisions in the saved campaign state.
 function homeEconomy(w,homes,workers){
  const s=flags(w),t=time(w),a=w.enemyAiFoundation
  const home=homes.find(b=>b.type==='base'&&fe(b))
  if(!home)return
  if(s.home!==home.id){
   audit(w,'home',{before:s.home,after:home.id})
   s.home=home.id
   if(a.secondBaseExpansion&&!a.secondBaseExpansion.paidCommitmentUsed)a.secondBaseExpansion.originBaseId=home.id
  }
  if(t<(s.due??0))return
  s.due=t+3
  const bases=homes.filter(b=>b.type==='base'&&fe(b))
  const counts=engine.Uj(w)
  const stats=report.economics??=[]
  stats.push({t,cap:counts.rawCap,free:counts.rawAvailable,workers:workers.length,idle:workers.filter(u=>u.order.kind==='idle').length,homes:bases.map(b=>b.id),minerals:w.enemyMinerals,gas:w.enemyGas})
  if(stats.length>300)stats.shift()
  if(bases.length<2||a.secondBaseExpansion?.targetBuildingId)return
  // One remote transfer per cadence, only for a base with a verified productive catchment.
  const known=spatial.candidates(w.mapData,w.resourceNodes).filter(r=>r.type==='mineral'&&r.amount>0)
  const assigned=new Map(bases.map(b=>[b,workers.filter(u=>u.gatherTargetBuildingId===b.id).length]))
  for(const b of bases){
   const local=known.filter(r=>dist(r,b)<410&&bases.every(q=>q===b||dist(q,r)>=dist(b,r)))
   if(!local.length||assigned.get(b)>=Math.min(local.length*2,Math.floor(workers.length/bases.length)))continue
   const eligible=workers.filter(u=>RH(w,u)&&u.gatherTargetBuildingId!==b.id&&u.order.kind==='gather'&&known.some(r=>r.id===u.gatherTargetResourceId))
    .filter(u=>{const from=bases.find(h=>h.id===u.gatherTargetBuildingId);return from&&assigned.get(from)>Math.max(2,assigned.get(b)+1)})
    .sort((l,r)=>dist(l,b)-dist(r,b))[0]
   if(!eligible)continue
   const resourceNode=engine.ZEe({worker:eligible,base:b,resourceNodes:local,mapData:w.mapData,assignmentCountsByResourceId:engine.QEe(workers)})
   if(resourceNode){
    D9({allUnits:w.units,workers:[eligible],mapData:w.mapData,resourceNodes:w.resourceNodes,buildings:w.buildings,resourceNode,base:b,worldIndex:w.worldIndex})
    audit(w,'district',{home:b.id,unit:eligible.id,ore:resourceNode.id,actual:eligible.gatherTargetBuildingId})
    break
   }
  }
 }
 // Sample the spaces between existing placement anchors after a refused build.
 // Reserve the attachment, prevent cutting local mineral lines and retain a route
 // around the new footprint. Native placement rechecks the complete world on commit.
 function overflow(w,type){
  if(!['supply-depot','barracks','academy','factory','engineering-bay','starport','armory'].includes(type))return false
  const s=flags(w),m=w.mapData,homes=af(w).filter(b=>b.type==='base'&&fe(b)),t=time(w)
  const candidates=u7(w).filter(u=>RH(w,u))
  if(!candidates.length||w.enemyMinerals<j5(type)||w.enemyGas<Ik(type))return false
  const {Y3,Qs,j3,je,zn,py,Z7}=engine
  const sight=Hs(w.units,w.buildings,'enemy'),seen=q=>_d(m,sight,q.x,q.y)
  const resources=w.resourceNodes.filter(seen),buildings=w.buildings.filter(q=>q.owner==='enemy'||seen(q)),units=w.units.filter(q=>q.owner==='enemy'||seen(q))
  const key=q=>q.tileX+','+q.tileY
  const reserve=engine.$3(w.construction)
  for(const b of buildings)if(b.owner==='enemy'&&['base','factory','starport','science-facility'].includes(b.type)&&!b.addonBuildingId){
   const seat=j3(b);for(const q of engine.sr('nuclear-silo',seat.tileX,seat.tileY))reserve.add(key(q))
  }
  const blocked=St({mapData:m,buildings,resourceNodes:resources}).blockedTileKeys
  const free=q=>q.tileX>=0&&q.tileY>=0&&q.tileX<m.width&&q.tileY<m.height&&m.isWalkable(q.tileX,q.tileY)&&!blocked.has(key(q))&&!reserve.has(key(q))
  const valid=b=>{
   const cells=Qs(b,m)
   return cells.length===b.footprintWidth*b.footprintHeight&&cells.every(free)&&Y3(m,cells).ok&&Pk({mapData:m,buildings,resourceNodes:resources,units,proposedBuilding:b,constructionState:w.construction})
  }
  let options=[],checks=0,why='space',pass=s.placementPass??0
  for(const h of homes){
   const lines=resources.filter(r=>r.amount&&dist(h,r)<470)
   for(let y=-25;y<=25;y+=2)for(let x=-7;x<=7;x++){
    const pos={tileX:h.tileX+x,tileY:h.tileY+y+(pass%2)}
    const b=Zt({type,id:'site-preview',owner:'enemy',...pos})
    const radius=dist(h,b)
    if(radius<150||radius>510||!seen(b)||danger(w,b,240,6).length)continue
    if(lines.some(r=>dist(r,b)+radius<dist(h,r)+90))continue
    checks++
    if(!valid(b))continue
    const seat=['factory','starport'].includes(type)?Zt({type:type==='factory'?'machine-shop':'control-tower',owner:'enemy',id:'seat',...j3(b)}):null
    if(seat&&(!valid(seat)||je(m,seat.tileX,seat.tileY)?.elevation!==je(m,b.tileX,b.tileY)?.elevation))continue
    const cuts=new Set([...Qs(b,m),...(seat?Qs(seat,m):[])].map(key))
    const exits=Qs(b,m).flatMap(zn).filter(q=>free(q)&&!cuts.has(key(q)))
    if(exits.length<4)continue
    options.push({pos,b,h,lines,cuts,rank:radius+40*Math.abs(x%2)-Math.min(20,exits.length)*3})
   }
  }
  for(const q of options.sort((a,b)=>a.rank-b.rank).slice(0,10)){
   const block=new Set([...blocked,...q.cuts])
   const near=Qs(q.h,m).flatMap(zn).filter(z=>free(z)&&!block.has(key(z)))
   if(!near.length)continue
   // Compare usable path endpoints before and after this placement. A refinery
   // already occupying the gas vent must not make every other site ineligible.
   const safe=q.lines.every(r=>{
    const from=near.slice().sort((a,b)=>dist(de(m,a.tileX,a.tileY),r)-dist(de(m,b.tileX,b.tileY),r))[0]
    const tile=De(m,r.x,r.y),around=zn(tile)
    const ends=[...around,...around.flatMap(zn),...around.flatMap(zn).flatMap(zn)].filter(free)
    const reaches=(p,claims)=>!claims.has(key(p))&&(key(from)===key(p)||key(Ks(from,p,m,{blockedTileKeys:claims}).at(-1)??{})===key(p))
    const existing=ends.find(p=>reaches(p,blocked))
    return !existing||reaches(existing,block)||ends.some(p=>reaches(p,block))
   })
   if(!safe)continue
   for(const u of candidates.sort((a,b)=>dist(a,q.b)-dist(b,q.b)).slice(0,3)){
    let paid=py({...w,buildingType:type,owner:'enemy',...q.pos,resourceNodeId:null,preferredBuilderUnitId:u.id,ownerMinerals:w.enemyMinerals,ownerGas:w.enemyGas,constructionState:w.construction})
    if(Z7(w,'build:'+type,paid)){
     audit(w,'alternate-built',{type,checks,choices:options.length,pos:q.pos,builder:paid.builderUnitId,cost:paid.mineralCost})
     return true
    }
    why=paid.failureReason;if(why!=='no-reachable-builder')break
   }
  }
  s.placementPass=pass+1
  audit(w,'alternate-refused',{type,checks,choices:options.length,why})
  return false
 }
 // Forecast the free cash for a second mine separately from its returns.
 function provision(w,home,workers,facilities,capacity){
  const s=flags(w),a=w.enemyAiFoundation,t=time(w),m=a.secondBaseExpansion
  const b=s.investment??={sample:t,receipts:0,rate:0,claims:[],short:0,crew:[],productive:0}
  const army=u7(w).filter(armed),ids=army.map(u=>u.id)
  if(t-b.sample>=4){
   const income=s.homeIncome+s.newIncome
   const turnover=(income-b.receipts)/(t-b.sample)
   b.rate=.57*b.rate+.43*Math.max(0,turnover)
   b.sample=t;b.receipts=income
   const lost=b.claims.filter(id=>!ids.includes(id))
   b.short=Math.min(6,b.short+lost.length)
   if(lost.length)audit(w,'attrition',{lost,short:b.short})
   b.claims=ids
   const producers=facilities.filter(q=>q.type==='barracks'&&fe(q))
   b.productive=producers.length&&producers.every(q=>engine.A7(q)>0)?b.productive+1:0
  }
  const secure=home.hp>home.maxHp*.65&&!danger(w,home,550,13).length
  const ordered=['soldier','flameguard','raider','prowler','ghost'].reduce((z,r)=>z+du(w,r),0)
  const waiting=Math.max(0,ordered-army.length)
  const onRoad=s.sortie?.out?.filter(id=>ids.includes(id)).length??0
  const cohort=ordered-onRoad
  const stock=s.plots?.find(p=>plotSafe(w,p))
  const safe=secure&&stock&&t-stock.at<120&&t>=(s.retryAfter??0)
  if(!m?.paidCommitmentUsed){
   const cost=500+Math.max(0,3-ordered)*50+(capacity.rawAvailable<6?100:0)
   const workersAvailable=Math.max(0,Math.min(6,workers.length-7))
   const haul=stock?.haul??240,distance=stock?.approach??0
   const yieldRate=Math.min(1.15*workersAvailable,8*workersAvailable/(3.5+2*haul/87))
   const horizon=distance/88+76+400/Math.max(1,yieldRate)
   const liquid=Math.max(0,cost-w.enemyMinerals)/Math.max(1,b.rate-2.4)
   const viable=!!(safe&&stock.remaining>=1000&&workersAvailable>=3&&liquid<(b.earmark?129:105)&&horizon<275)
   if(viable&&!b.earmark){audit(w,'finance',{horizon,liquid,cost,workersAvailable,stock:stock.remaining});m.nextScanSeconds=t}
   Object.assign(b,{earmark:viable,liquid,horizon,cost,workersAvailable,haul,distance})
  }else b.earmark=false
  b.army=army.length;b.waiting=waiting;b.forward=onRoad
  b.need=Math.max(0,b.short-waiting)
  b.essential=!secure||b.need>0||ordered<(b.earmark?3:6)||(onRoad>0&&cohort<3)
  const floor=capacity.rawAvailable<6?100:0
  if(b.essential&&capacity.rawAvailable>=2&&ordered<Math.max(10,workers.length+5)){
   const producer=facilities.find(z=>z.type==='barracks'&&fe(z)&&engine.A7(z)===0)
   if(producer&&w.enemyMinerals>=50+floor&&mue(w,'soldier',floor,producer.id)){
    audit(w,'recruit',{id:producer.id,need:b.need,waiting,onRoad,cohort,ordered})
    b.short=Math.max(0,b.short-1)
   }
  }
  if(m?.targetBuildingId&&m.paidCommitmentUsed)workspace(w,m,home,workers,b)
 }
 function workspace(w,m,home,workers,b){
  const site=w.buildings.find(q=>q.id===m.targetBuildingId&&q.hp>0),t=time(w)
  if(!site||t<(b.transferAt??0))return
  b.transferAt=t+1.2
  const known=spatial.candidates(w.mapData,w.resourceNodes)
  const veins=known.filter(q=>q.type==='mineral'&&q.amount>0&&dist(q,site)<320)
  if(!veins.length||danger(w,site,490,12).length||danger(w,home,480,5).length){b.crew=[];return}
  const used=m.assignedWorkerIds,cap=Math.min(6,veins.length*2,Math.max(0,workers.length-8))
  const pool=workers.filter(u=>u.id!==m.builderId&&!used.includes(u.id)&&!u.carryingAmount&&!u.queuedOrders.length&&RH(w,u)&&
    (u.order.kind==='idle'||known.some(r=>r.id===u.gatherTargetResourceId&&r.type==='mineral')))
   .sort((x,y)=>dist(x,site)-dist(y,site))
  if(!fe(site)){
   if(!site.construction||site.construction.status==='paused')return
   b.crew=pool.slice(0,cap).map(u=>u.id)
   if(site.construction.progress<.83||b.advance||pool.length<2||cap<4)return
   const map=w.mapData,sight=Hs(w.units,w.buildings,'enemy')
   const open=St({mapData:map,resourceNodes:w.resourceNodes.filter(n=>_d(map,sight,n.x,n.y)),buildings:af(w)}).blockedTileKeys
   const tile=De(map,site.x,site.y),unit=pool[0]
   for(const [x,y]of [[3,0],[0,3],[-3,0],[0,-3]]){
    const pick={tileX:tile.tileX+x,tileY:tile.tileY+y}
    if(!map.isWalkable(pick.tileX,pick.tileY))continue
    const point=de(map,pick.tileX,pick.tileY)
    if(danger(w,point,460,12).length||veins.some(r=>dist(r,point)<80))continue
    const path=Ks(De(map,unit.x,unit.y),pick,map,{blockedTileKeys:open})
    if(!path.length||path.at(-1).tileX!==pick.tileX||path.at(-1).tileY!==pick.tileY||path.length>40)continue
    ko({units:pool.slice(0,2),mapData:map,resourceNodes:w.resourceNodes,buildings:w.buildings,targetX:point.x,targetY:point.y,terrainMode:'isometric',orderSource:'system',worldIndex:w.worldIndex,groupPathfindingRuntime:w.groupPathfindingRuntime,targetAvoidanceUnits:w.units})
    b.advance=pool.slice(0,2).map(u=>u.id);audit(w,'preposition',{crew:b.advance,point,progress:site.construction.progress});break
   }
   return
  }
  if(used.length>=cap)return
  const counts=engine.QEe(workers)
  for(const worker of pool.slice(0,Math.min(2,cap-used.length))){
    const ore=engine.ZEe({worker,base:site,resourceNodes:veins,mapData:w.mapData,assignmentCountsByResourceId:counts})
    if(!ore)continue
    D9({allUnits:w.units,workers:[worker],mapData:w.mapData,resourceNodes:w.resourceNodes,buildings:w.buildings,resourceNode:ore,base:site,worldIndex:w.worldIndex})
    if(P1(worker.order)?.resourceBaseId===site.id){used.push(worker.id);audit(w,'mine-shift',{id:worker.id,ore:ore.id,assigned:used.length})}
  }
 }
 function capital(w,goal,owned,free,workers,hasGas){
  const a=w.enemyAiFoundation,s=flags(w),b=s.investment
  if(goal==='refinery'&&!hasGas)goal=null
  if(goal==='supply-depot'||goal==='barracks'||!b)return goal
  if(b.earmark&&['refinery','academy','engineering-bay','factory'].includes(goal))return null
  const lines=owned.filter(u=>u.type==='barracks')
  const floor=b.earmark?500:0,capacity=Math.min(hasGas?2:3,Math.floor(b.rate/3.5))
  if(lines.length&&lines.every(fe)&&lines.length<capacity&&free.rawAvailable>=6&&workers.length>=10&&b.productive>=2&&
   w.enemyMinerals>=floor+165+lines.length*35&&!danger(w,owned.find(u=>u.type==='base'),480).length)return 'barracks'
  return goal
 }
 function followVein(w,ore,workers){
  const s=flags(w),t=time(w)
  if(!ore.length||ore.length>=3||t<(s.refine??0))return
  const scout=workers.find(q=>q.id===s.scoutId&&operational(q)&&!q.carryingAmount&&!q.queuedOrders.length&&(q.order.kind==='move'||RH(w,q)))
  if(!scout)return
  const r=ore.slice().sort((x,y)=>dist(scout,x)-dist(scout,y))[0]
  if(dist(scout,r)<85||dist(scout,r)>340||danger(w,r,490,24).length)return
  const map=w.mapData,tile=De(map,r.x,r.y),sight=Hs(w.units,w.buildings,'enemy')
  const open=St({mapData:map,resourceNodes:w.resourceNodes.filter(z=>_d(map,sight,z.x,z.y)),buildings:af(w)}).blockedTileKeys
  for(const [x,y]of [[1,1],[-1,1],[-1,-1],[1,-1],[2,0],[0,2]]){
   const pick={tileX:tile.tileX+x,tileY:tile.tileY+y}
   if(!map.isWalkable(pick.tileX,pick.tileY))continue
   const aim=de(map,pick.tileX,pick.tileY)
   const path=Ks(De(map,scout.x,scout.y),pick,map,{blockedTileKeys:open})
   if(!path.length||path.length>15||path.at(-1).tileX!==pick.tileX||path.at(-1).tileY!==pick.tileY)continue
   ko({units:[scout],mapData:map,resourceNodes:w.resourceNodes,buildings:w.buildings,targetX:aim.x,targetY:aim.y,terrainMode:'isometric',orderSource:'system',worldIndex:w.worldIndex,groupPathfindingRuntime:w.groupPathfindingRuntime,targetAvoidanceUnits:w.units})
   s.refine=t+16;s.nextSurvey=t+8;audit(w,'trace-ore',{id:scout.id,resource:r.id,aim});break
  }
 }
 function reinforce(w,home,base,attack,units,locked){
  const s=flags(w),t=time(w),a=w.enemyAiFoundation
  const f=s.sortie??={serial:0,out:[],bands:[],release:0}
  if(locked||a.phase==='retreat'||a.phase==='reform'){
    if(f.out.length)audit(w,'recall',{reason:a.phase,count:f.out.length})
    f.out=[];f.bands=[];f.enough=null;f.guard=null
    return null
  }
  const available=units.filter(u=>!a.multibaseTactics?.assignments?.[u.id]&&!a.recovering.includes(u.id)&&u.raiderLocomotionFireControl?.mode!=='siege')
  const byId=new Map(available.map(u=>[u.id,u]))
  f.bands=f.bands.map(q=>({...q,ids:q.ids.filter(id=>byId.has(id))})).filter(q=>q.ids.length)
  f.out=f.bands.flatMap(q=>q.ids)
  if(!byId.has(f.guard)||f.out.includes(f.guard))f.guard=available.find(u=>!f.out.includes(u.id))?.id??null
  const pool=available.filter(u=>u.id!==f.guard&&!f.out.includes(u.id))
  const existing=available.filter(u=>f.out.includes(u.id))
  const mode=a.strategy.personality,defensive=mode==='defensive-counterattack',rush=mode==='aggressive-pressure'
  const plan=engine.lAe(a,t),eta=Math.max(dist(home,attack)/94,(report.events.at(-1).approachLength||0)*.45)
  const first=!existing.length
  const split=a.secondBaseExpansion?.paidCommitmentUsed&&!rush&&pool.every(u=>u.role==='soldier')
  const quorum=first?Math.max(3,Math.min(plan.minimumAttack,rush?4:defensive?6:5))+(split?1:0):2
  const enough=pool.length>=quorum
  if(!enough)f.enough=null;else f.enough??=t
  const window=first?Math.max(4,17-eta*.27)+(defensive?5:0)+(a.difficulty.id==='easy'?5:0):Math.max(3,Math.min(9,eta/6))
  const group=pool.filter(q=>pool.some(other=>other!==q&&dist(q,other)<410))
  const packed=group.length>=quorum
  const elapsed=t-(f.enough??t)
  f.muster={available:available.length,attached:f.out.length,assembling:group.length,quorum,window,eta,elapsed}
  if(t>=f.release&&enough&&!plan.defend&&base.hp>base.maxHp*.55&&(packed||elapsed>=window)){
    const batch=packed?group:pool
    const band={serial:++f.serial,ids:batch.map(q=>q.id),sent:t,second:!first,met:first,refresh:t}
    f.bands.push(band);f.out.push(...band.ids);f.release=t+Math.max(5,window);f.enough=null
    if(a.phase==='assemble'){Ch(w,'march','mixed-force-ready');a.baselineStrength=band.ids.length}
    a.members=[...new Set([...a.members,...band.ids])]
    audit(w,'deploy',{...band,...f.muster,guard:f.guard})
  }
  if(!f.out.length)return null
  // Track the densest advancing group and its live route, not a fixed gathering coordinate.
  const field=f.out.map(id=>byId.get(id))
  const lead=field.slice().sort((u,v)=>dist(u,attack)-dist(v,attack)).slice(0,Math.ceil(field.length*.6))
  const team=u=>field.filter(v=>dist(v,u)<355)
  const focus=lead.reduce((best,u)=>team(u).length>team(best).length?u:best)
  const near=team(focus),dangerAt=danger(w,focus,390,3).length
  if(near.length<3&&dangerAt>=near.length*2+1&&dist(focus,base)>500){
   Ch(w,'retreat','force-loss-or-unsustainable-contact')
   f.out=[];f.bands=[];f.release=t+14
   audit(w,'break-contact',{remaining:near.length,enemies:dangerAt})
   return u=>armed(u)?[home,'move']:null
  }
  f.lead=focus.id
  for(const q of f.bands){
   if(!q.second||q.met)continue
   const members=q.ids.map(id=>byId.get(id))
   const prior=f.bands.filter(z=>z.serial<q.serial).flatMap(z=>z.ids.map(id=>byId.get(id)))
   const close=members.some(v=>prior.some(u=>dist(v,u)<285&&dist(u,home)>550))
   if(close||!prior.length||members.some(u=>u.attackTargetId)){
    q.met=true;audit(w,'rendezvous',{serial:q.serial,delay:t-q.sent,close,ids:q.ids});continue
   }
   if(t<q.refresh)continue
   q.refresh=t+5
   const escort=prior.slice().sort((u,v)=>dist(u,attack)-dist(v,attack))[Math.floor((prior.length-1)*.5)]
   const behind=dist(escort,attack)+460<Math.min(...members.map(u=>dist(u,attack)))
   const urgent=prior.some(u=>u.attackTargetId)
   const dangerCount=danger(w,escort,420,4).length
   const support=prior.filter(u=>dist(u,escort)<400).length
   const separated=members.every(x=>members.every(y=>x===y||dist(x,y)>420))
   if((separated||dangerCount>support+members.length+1)&&t-q.sent<11&&!urgent){
    const last=members.slice().sort((u,v)=>dist(u,home)-dist(v,home))[0]
    q.aim={x:last.x,y:last.y};q.reason='wait-for-pair'
   }else if(behind&&!urgent&&dist(escort,attack)>600&&dist(escort,home)>570){
    q.aim={x:escort.x,y:escort.y};q.reason='intercept'
   }else {q.aim=null;q.reason='press'}
  }
  return u=>{
    if(!armed(u)||a.multibaseTactics?.assignments?.[u.id])return
    if(a.recovering.includes(u.id)||u.hp<.47*u.maxHp)return [home,'move']
    const band=f.bands.find(z=>z.ids.includes(u.id))
    if(!band)return [home,'attackMove']
    if(!band.met&&band.aim)return [band.aim,'attackMove']
    return [attack,'attackMove']
  }
 }

 function plotSafe(w,p){
  const m=w.mapData,vision=Hs(w.units,w.buildings,'enemy'),visible=q=>_d(m,vision,q.x,q.y)
  const b=Zt({type:'base',id:'review',owner:'enemy',tileX:p.tileX,tileY:p.tileY})
  if(time(w)-p.at>145||danger(w,b,470,30).length)return false
  if(p.resourceIds.some(id=>w.resourceNodes.some(q=>q.id===id&&visible(q)&&q.amount<=0)))return false
  return Pk({mapData:m,proposedBuilding:b,resourceNodes:w.resourceNodes.filter(visible),buildings:w.buildings.filter(q=>q.owner==='enemy'||visible(q)),units:w.units.filter(q=>q.owner==='enemy'||visible(q)),constructionState:w.construction})
 }

 return {provision,capital,homeEconomy,overflow,budget,sites,expansion,fleet,op,income,observe}
}

// Inputs are native engine services, the authored starts and the computer's current observations.
// This closure is identical on every host. The battlefield key never enters it.
function makePlanner({St,de,De,zn,Ks,Hs,_d,g2,Qs,Pk,Zt,fe,ko},starts){
 const observations=new WeakMap()
 const key=t=>t.tileX+','+t.tileY,dist=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y)
 const toPoint=(m,t)=>de(m,t.tileX,t.tileY)
 const reports={events:[],scouts:[],economy:0,tactics:0,observation:0,work:0,scans:0,choices:[],goals:[]}
 const record=(list,row,cap=40)=>{list.push(row);if(list.length>cap)list.shift()}
 const remember=(map,w)=>{
  let state=observations.get(map)
  if(!state){state={next:-1,known:new Set(),approaches:new Map()};observations.set(map,state)}
  if(w)state.world=w
  return state
 }
 // Terrain is public. For live occupancy use own buildings, enemy memory and visible resources only.
 function survey(w,base,force=false){
  const m=w.mapData,t=w.missionElapsedSeconds,s=remember(m,w),ai=w.enemyAiFoundation
  if(!force&&s.next>t&&s.home===base.id)return s
  s.next=t+6;s.home=base.id;reports.scans++
  const sight=Hs(w.units,w.buildings,'enemy'),visible=r=>_d(m,sight,r.x,r.y)
  const resources=w.resourceNodes.filter(r=>r.amount>0&&visible(r))
  const own=w.buildings.filter(b=>b.owner==='enemy'&&b.hp>0)
  const blocked=St({mapData:m,resourceNodes:resources,buildings:own}).blockedTileKeys
  for(let item of ai.memory)for(let p of item.footprint??[])blocked.add(key(p))
  const open=p=>p.tileX>=0&&p.tileX<m.width&&p.tileY>=0&&p.tileY<m.height&&m.isWalkable(p.tileX,p.tileY)&&!blocked.has(key(p))
  function ring(cells,depth=1){
   let seen=new Set(cells.map(key)),fringe=cells,all=[]
   for(let n=0;n<depth;n++){let q=[];for(let p of fringe)for(let a of zn(p))if(!seen.has(key(a))){seen.add(key(a));q.push(a);if(open(a))all.push(a)}fringe=q}
   return all
  }
  function route(a,b){
   if(!a||!b)return null
   if(key(a)===key(b))return [a]
   const path=Ks(a,b,m,{blockedTileKeys:blocked})
   return path.length&&key(path.at(-1))===key(b)?path:null
  }
  const perimeter=ring(Qs(base,m),2)
  function connect(ends,from=perimeter){
   const target=ends[0];if(!target||!from.length)return null
   const order=(items,to)=>items.slice().sort((a,b)=>dist(toPoint(m,a),toPoint(m,to))-dist(toPoint(m,b),toPoint(m,to)))
   for(const a of order(from,target).slice(0,3))for(const b of order(ends,a).slice(0,4)){
    const path=route(a,b);if(path)return {a,b,path}
   }
   return null
  }
  s.approaches.clear()
  for(let r of resources){
   const p=g2(r,m),cell=De(m,p.x,p.y),near=[cell,...ring([cell],3)].filter(open)
   let c=connect(near);if(!c)for(const other of own.filter(b=>b!==base&&b.type==="base"&&fe(b))){c=connect(near,ring(Qs(other,m),2));if(c)break}
   if(c)s.approaches.set(r.id,{length:c.path.length,end:c.b})
  }
  // The initial spawn is a public exploration destination. Do not query live opponent coordinates.
  const goals=starts.filter(b=>b.owner==='player'&&b.type==='base').map(b=>Zt(b))
  const paths=goals.map(b=>connect(ring(Qs(b,m),2))).filter(Boolean).sort((a,b)=>a.path.length-b.path.length)
  const path=paths[0]?.path??[]
  const stop=path.length?path.at(-1):perimeter[0]
  const rally=path[Math.min(3,Math.floor(path.length/5))]??stop
  s.attack=stop?toPoint(m,stop):{x:base.x,y:base.y}
  s.gather=rally?toPoint(m,rally):s.attack
  s.access=tile=>{const b=Zt({type:'base',owner:'enemy',id:'site',...tile});return !!connect(ring(Qs(b,m)))}
  const usable=resources.filter(r=>s.approaches.has(r.id)),gas=usable.filter(r=>r.type==='vespene-geyser').length
  // Search for local resources using only the worker's location, the base and passable terrain.
  // Do not redirect a builder, defender, carrier or a worker on an active order.
  if(t>0&&!usable.some(r=>r.type==='mineral')&&t>=(s.nextScout??0)){
   s.nextScout=t+8
   const free=w.units.filter(u=>u.owner==='enemy'&&u.role==='worker'&&u.hp>0&&!u.enemyWorkerDefense&&!u.carriedByTransportId&&!u.pendingTransportId&&!u.insideResourceBuilding&&!u.carryingAmount&&u.gatherState==='idle'&&!u.queuedOrders.length&&u.order.kind==='idle'&&!u.order.resourceDeliveryPaused)
   const scout=free.find(u=>u.id===s.scout)??free[0]
   if(scout&&!w.units.some(u=>u.id===s.scout&&u.hp>0&&u.order.kind==='move')){
    const count=s.attempt??0
    const angle=Math.atan2(scout.y-base.y,scout.x-base.x)+count*2.399963229728653
    const radius=m.tileSize*(3+Math.min(12,Math.floor(count/4)))*2
    const spot=De(m,base.x+radius*Math.cos(angle),base.y+radius*Math.sin(angle))
    const origin=De(m,scout.x,scout.y)
    const dest=[spot,...ring([spot],3)].find(p=>open(p)&&dist(toPoint(m,p),scout)>40&&route(origin,p))
    s.attempt=count+1;s.scout=scout.id
    if(dest){
     const target=toPoint(m,dest)
     ko({units:[scout],mapData:m,resourceNodes:w.resourceNodes,buildings:w.buildings,targetX:target.x,targetY:target.y,terrainMode:'isometric',orderSource:'system',worldIndex:w.worldIndex,groupPathfindingRuntime:w.groupPathfindingRuntime,targetAvoidanceUnits:w.units})
     record(reports.scouts,{time:t,id:scout.id,origin,dest,kind:scout.order.kind})
    }
   }
  }
  const issues=[]
  if(!paths.length)issues.push('no reachable spawn approach')
  if(!gas)issues.push('no visible reachable gas')
  if(!usable.some(r=>r.type==='mineral'))issues.push('no visible reachable minerals')
  const space=perimeter.some(tile=>Pk({mapData:m,resourceNodes:resources,buildings:own,units:w.units.filter(u=>u.owner==='enemy'),proposedBuilding:Zt({type:'supply-depot',id:'preview',owner:'enemy',...tile}),constructionState:w.construction}))
  const sample={dimensions:[m.width,m.height],ramps:m.terrainTheme?.ramps?.length??m.tiles?.filter(tile=>tile.isRamp).length,heights:[...new Set(m.tiles.map(tile=>tile.elevation??0))],time:t,home:base.id,exits:perimeter.length,buildableNearBase:space,visible:resources.length,usable:[...s.approaches.keys()],gas,attack:s.attack,rally:s.gather,approachLength:path.length,issues,plan:ai.strategy?.plan,phase:ai.phase,expansion:ai.secondBaseExpansion?.reason}
  record(reports.events,sample,90);reports.first??=sample
  return s
 }
 function prepare(w){
  const b=w.buildings.find(b=>b.owner==='enemy'&&b.type==='base'&&fe(b))
  if(b)return survey(w,b)
 }
 function candidates(map,nodes){
  const s=observations.get(map)
  if(!s)return nodes
  return nodes.filter(r=>s.approaches.has(r.id)&&r.amount>0)
 }
 function choose(worker,map,nodes,native){
  const list=candidates(map,nodes),best=native(list)
  reports.work++
  if(best)record(reports.choices,{time:observations.get(map)?.world.missionElapsedSeconds,worker:worker.id,id:best.id,accessible:list.length})
  return best
 }
 function site(w,sites){
  let s=prepare(w)
  let reachable=s?sites.filter(p=>s.access({tileX:p.tileX,tileY:p.tileY})):[]
  reports.lastExpansion={time:w.missionElapsedSeconds,legal:sites.length,accessible:reachable.length}
  return reachable
 }
 return {reports,prepare,candidates,choose,site}
}

export function bind(engine,starts){const {$3,$La,A7,Bte,By,Ch,D9,De,EX,FPe,Fte,Hs,IWa,Ik,Jn,Kh,Ks,L3,Lu,Mj,My,N9,Oe,PWa,Pk,Q7,QEe,QO,QY,Qs,RI,SWa,So,St,Uj,Ux,VBe,Va,W3,Xdt,Yl,Ym,Z7,ZEe,ZQ,Zo,Zt,_6,_H,_Wa,_d,aJ,af,cne,d4e,dAe,de,du,f2,fe,frontierAssignGas1604,frontierCombatRole1605,frontierFirstResearch1604,frontierGasAvailable1604,frontierHomeConstruction1605,frontierLateConstruction1605,frontierLatePlan1605,frontierLateRules1605,frontierNormalLate1605,frontierOwnedGas1604,frontierResumeIsSafe1605,g2,gS,j5,kI,kWa,ko,lAe,lW,lWa,lue,m2,mue,n3,one,or,pT,pWa,qBe,r16IsMap,s2,sc,u7,wE,ws,yWa,zn,zte}=engine; const spatial=makePlanner(engine,starts);const staff=commandStaff(engine,spatial);
function gWa(e){const a=e.enemyAiFoundation,t=QO(a),r=e.missionElapsedSeconds;if(r<t.nextObservationSeconds)return;const n=N9(a),i=dAe(a,r);spatial.reports.observation++;t.nextObservationSeconds=r+n.observationSeconds;const o=e.buildings.find(h=>h.owner==="enemy"&&h.type==="base"&&h.hp>0);if(!o)return;const s=a.memory.filter(h=>r-h.lastSeen<=32),d=Q7(e)?a.multibaseTactics.tasks.filter(h=>r-h.lastThreatSeconds<2).reduce((h,p)=>h+p.threatIds.length,0):s.filter(h=>h.kind==="unit"&&h.role!=="worker"&&r-h.lastSeen<=2&&Kh(h,o)<600).length;d?t.lastThreatSeconds=r:t.lastThreatSeconds!==null&&r-t.lastThreatSeconds>=8&&r-t.lastThreatSeconds<=24&&(t.counterattackUntilSeconds=r+75);const c=Math.max(s.filter(h=>["soldier","flameguard","corpsman"].includes(h.role)).length,i?["soldier","flameguard","corpsman"].reduce((h,p)=>h+(i.composition[p]??0),0):0),l=Math.max(s.filter(h=>h.role==="raider").length,i?.composition.raider??0),u=Math.max(s.filter(h=>h.role==="bunker"||h.role==="raider"&&h.siege).length,i?.siegeModeCompleted&&l>=2?2:0);t.observations={seconds:r,infantry:c,tanks:l,defenses:u,nearHome:d,scores:Object.fromEntries(["soldier","flameguard","raider"].map(h=>[h,yWa(h,s)]))};let f=t.personality==="aggressive-pressure"?"infantry-pressure":t.personality==="defensive-counterattack"?"hold-and-counter":"combined-arms";u>=2||l>=3?f="siege-investment":d>=3&&(f="hold-and-counter"),f!==t.plan&&r>=t.committedUntilSeconds&&(t.transitions.push({seconds:r,from:t.plan,to:f,reason:u>=2||l>=3?i?"delayed-aggregate-ranged-investment":"observed-ranged-position":d>=3?"observed-home-threat":"observation-window-clear",minerals:e.enemyMinerals,gas:e.enemyGas}),t.transitions=t.transitions.slice(-64),t.plan=f,t.committedUntilSeconds=r+n.commitmentSeconds)}
function xWa(e,a,t,r,n){const i=e.enemyAiFoundation,o=QO(i),s=e.missionElapsedSeconds,d=Q7(e)?[]:i.memory.filter(g=>s-g.lastSeen<2&&g.kind==="unit"&&g.role!=="worker"&&Kh(g,t)<550);if(d.length)return o.objective={...d[0],kind:"defend",issuedSeconds:s,expiresSeconds:s+8,risk:d.length},o.harassment=null,o.objective;const c=o.objective;if(c&&(!Q7(e)||c.kind!=="defend")&&s<c.expiresSeconds&&(c.id===null||i.memory.some(g=>g.id===c.id)))return c;const l=g=>g.role==="worker"||g.role==="refinery"?"harass-economy":g.role==="bunker"||g.role==="raider"&&g.siege?"break-defense":["barracks","factory","academy","machine-shop"].includes(g.role)?"deny-production":"advance",u=i.memory.filter(g=>g.kind==="building"||s-g.lastSeen<2).map(g=>({m:g,kind:l(g),priority:(l(g)==="deny-production"?4:l(g)==="harass-economy"?3:l(g)==="break-defense"?2:1)-Kh(g,a)/1500})).sort((g,x)=>x.priority-g.priority||g.m.id.localeCompare(x.m.id)).slice(0,3),f=De(e.mapData,a.x,a.y),h=De(e.mapData,t.x,t.y),p=St({mapData:e.mapData,resourceNodes:e.resourceNodes,buildings:e.buildings.filter(g=>g.owner==="enemy")}).blockedTileKeys;for(const g of i.memory)for(const x of g.footprint??[])p.add(`${x.tileX},${x.tileY}`);const m=g=>e.mapData.isWalkable(g.tileX,g.tileY)&&!p.has(`${g.tileX},${g.tileY}`),y=m(h)?h:zn(h).find(m),b=(g,x)=>g.length>0&&g[g.length-1].tileX===x.tileX&&g[g.length-1].tileY===x.tileY;for(const g of u){const x=g.m;if(x.kind==="building"&&!x.footprint?.length)continue;const w=x.kind==="building"?x.footprint.flatMap(zn):[De(e.mapData,x.x,x.y)],v=[...new Map(w.filter(m).map(I=>[`${I.tileX},${I.tileY}`,I])).values()].sort((I,S)=>Kh(de(e.mapData,I.tileX,I.tileY),a)-Kh(de(e.mapData,S.tileX,S.tileY),a)||I.tileX-S.tileX||I.tileY-S.tileY);if(y)for(const I of v.slice(0,2)){const S=de(e.mapData,I.tileX,I.tileY),M=i.memory.filter(T=>s-T.lastSeen<8&&(T.kind==="unit"&&!["worker","corpsman"].includes(T.role)||T.role==="bunker")&&Kh(T,S)<(T.siege?Ym("siege").maximumRange:300)).reduce((T,A)=>T+(A.role==="raider"||A.role==="bunker"?3:1),0);if(M>Math.max(2,r*.85))continue;const P=Ks(f,I,e.mapData,{blockedTileKeys:p}),R=Ks(I,y,e.mapData,{blockedTileKeys:p});if(!b(P,I)||!b(R,y))continue;const O=de(e.mapData,I.tileX,I.tileY);return o.objective={id:x.id,kind:g.kind,...O,risk:M,issuedSeconds:s,expiresSeconds:s+24},o.objective}}return o.objective={id:null,kind:"advance",...u.length?t:n,risk:0,issuedSeconds:s,expiresSeconds:s+16},o.objective}
function vWa(e){f2(e)?cne(e):VBe(e);const a=e.enemyAiFoundation,t=e.missionElapsedSeconds;if(t<a.nextEconomySeconds)return;const r=N9(a);spatial.reports.economy++;spatial.prepare(e);a.nextEconomySeconds=t+r.economySeconds,_Wa(e),staff.observe(e),SWa(e),pWa(e),gWa(e);const n=lAe(a,t),i=af(e),o=u7(e).filter(A=>A.role==="worker"),s=i.find(A=>A.type==="base"&&fe(A));if(!s){f2(e)&&lue(e,!1,n.gasBankTarget),gS(e,"economy-blocked",0,0,"no-operational-base");return}staff.homeEconomy(e,i,o);const d=f2(e),c=Uj(e),l=c.rawCap<Mj&&c.rawAvailable<6||!i.some(A=>A.type==="barracks"&&fe(A)),u=d?lue(e,l,n.gasBankTarget):void 0,f=spatial.candidates(e.mapData,e.resourceNodes),h=f.filter(A=>A.type==="mineral"),p=i.some(A=>A.type==="refinery"&&fe(A)),m=a.secondBaseExpansion,y=m?.phase==="completed"?Math.min(4,e.resourceNodes.filter(A=>m.resourceIds.includes(A.id)&&A.amount>0).length*2):0,b=h.reduce((A,C)=>A+(Math.hypot(C.x-s.x,C.y-s.y)>400?3:2),0)+y;const frontierGas1604=!d?frontierOwnedGas1604(e):null;a.gasTarget=p&&(frontierGas1604?frontierGas1604.length>0:f.some(A=>A.type==="vespene-geyser"))?e.enemyGas<n.gasBankTarget?3:e.enemyGas<n.gasBankTarget+150?2:1:0;const g=o.filter(A=>A.order.kind==="build"||A.order.kind==="repair"||A.enemyWorkerDefense).length;a.gasTarget=Math.min(frontierGas1604?.length>1&&frontierLateRules1605(e)&&e.enemyGas<600?6:a.gasTarget,Math.max(0,o.length-g-4)),a.workerTarget=Math.min(n.workerCap,Math.max(6,b+a.gasTarget+Math.min(2,g))),u&&(a.workerTarget=u.workerTarget,a.gasTarget=u.gasTarget);if(!d){const workers=o.filter(A=>!wE(e,A));if(frontierGas1604)frontierAssignGas1604(e,workers,a.gasTarget,frontierGas1604);else RWa(e,workers,a.gasTarget);}const x=e.editor.playtestEnemyAiSettings.economyProductionPlan;d||WEe({...e,units:e.units.filter(A=>!wE(e,A)),economyProductionPlan:x?{...x,workerTargetCount:a.workerTarget,mineralWorkerTargetCount:Math.max(0,o.length-a.gasTarget-g),vespeneWorkerTargetCount:a.gasTarget}:void 0});const w=A=>i.filter(C=>C.type===A&&fe(C)).length,v=A=>i.filter(C=>C.type===A&&(A!=="bunker"||_H(e,C))).length+e.construction.plans.filter(C=>C.owner==="enemy"&&C.buildingType===A&&!i.some(_=>_.id===C.buildingId)&&(A!=="bunker"||_H(e,C))).length,I=Uj(e),S=u7(e).filter(A=>A.role!=="worker").length,M=i.filter(A=>A.construction?.status==="paused"&&!A.construction.builderUnitId&&A.id!==a.secondBaseExpansion?.targetBuildingId&&!a.multibase?.plans.some(C=>C.buildingId===A.id)
   &&!a.multibaseBunkers?.sites.some(C=>C.buildingId===A.id)
   &&(!frontierLateRules1605(e)||frontierResumeIsSafe1605(e,A)
     &&(!(a.frontierResume1605?.[A.id]?.next>t)
       ||(A.construction.progress??0)>a.frontierResume1605[A.id].progress+.02))).sort((A,C)=>+(C.type==="supply-depot")-+(A.type==="supply-depot")||A.id.localeCompare(C.id))[0];if(M&&t>=a.nextPlacementSeconds){
   const frontier=frontierLateRules1605(e);
   if(!frontier)a.nextPlacementSeconds=t+3;
   const availableWorkers=o.filter(C=>!wE(e,C)&&!C.enemyWorkerDefense&&!C.carryingAmount&&!["build","repair","attack"].includes(C.order.kind)).map(C=>C.id);
   const resumed=kI({...e,targetBuilding:M,owner:"enemy",workerIds:availableWorkers,terrainMode:"isometric"});
   if(frontier){
    const retries=a.frontierResume1605??={};
    for(const id of Object.keys(retries)){if(!i.some(building=>building.id===id&&building.construction))delete retries[id];}
    retries[M.id]={next:t+11,progress:M.construction?.progress??0};
    if(resumed)a.nextPlacementSeconds=t+3;
   }
   if(resumed)gS(e,"resume:"+M.type,0,0,"replace-lost-builder-preserve-paid-progress");
  }let P=null;I.rawCap<Mj&&I.rawAvailable<Math.max(6,w("barracks")*4+w("factory")*4)&&v("supply-depot")===w("supply-depot")?P="supply-depot":v("barracks")<1?P="barracks":w("barracks")&&S>=2&&v("bunker")<n.bunkerTarget?P="bunker":!d&&w("barracks")&&(!i.some(A=>A.type==="refinery"&&frontierGasAvailable1604(e,A))&&!e.construction.plans.some(A=>A.owner==="enemy"&&A.buildingType==="refinery"&&frontierGasAvailable1604(e,A)))?P="refinery":w("refinery")&&v("academy")<1?P="academy":w("refinery")&&S>=(frontierLateRules1605(e)?Math.min(n.factoryTroops,4):n.factoryTroops)&&v("factory")<1?P="factory":w("academy")&&S>=4&&v("barracks")<2||w("academy")&&S>=8&&v("barracks")<n.barracksTarget||o.length>=14&&e.enemyMinerals>r.surplusExpansionMinerals&&w("barracks")>=2&&v("barracks")<4?P="barracks":w("factory")&&e.enemyMinerals>400&&e.enemyGas>150&&v("factory")<n.factoryTarget?P="factory":Va()&&w("factory")&&du(e,"prowler")>=2&&e.editor.playtestEnemyAiSettings.researchEnabled&&v("armory")<1?P="armory":Jn()&&e.techTree.enemyInfantryUpgradeLevels&&e.editor.playtestEnemyAiSettings.researchEnabled&&u7(e).filter(A=>["soldier","flameguard","corpsman"].includes(A.role)).length>=6&&e.enemyMinerals>=225&&v("engineering-bay")<1?P="engineering-bay":Jn()&&w("engineering-bay")&&e.techTree.enemyInfantryUpgradeLevels&&e.editor.playtestEnemyAiSettings.researchEnabled&&S>=12&&Math.min(...Object.values(e.techTree.enemyInfantryUpgradeLevels))>=1&&e.enemyMinerals>=300&&e.enemyGas>=150&&(w("factory")&&v("starport")<1?P="starport":w("starport")&&v("science-facility")<1&&(P="science-facility"));const earlyResearch1604=!d&&!a.campaign?.investment?.earmark&&(r16IsMap(e)||frontierLateRules1605(e))&&o.length>=6&&!M&&P!=="supply-depot"&&w("barracks")>0
   ?frontierFirstResearch1604(e,S,n.firstResearch,i):null;
  let researchReserve1604=0;
  if(earlyResearch1604){
   if(e.enemyMinerals>=earlyResearch1604.cost){
    Z7(e,"research:"+earlyResearch1604.id,RI({techId:earlyResearch1604.id,buildingId:earlyResearch1604.buildingId,
     techTree:e.techTree,buildings:e.buildings,minerals:e.enemyMinerals,gas:e.enemyGas,owner:"enemy"}));
   }else researchReserve1604=earlyResearch1604.cost;
  }
  if(frontierLateRules1605(e)&&i.some(b=>b.type==="nuclear-silo"&&fe(b)&&!b.nuclearPayload)&&!a.frontierAdvanced?.completedNuke
   &&I.rawCap<Mj&&I.rawAvailable<Ux&&v("supply-depot")===w("supply-depot"))P="supply-depot";
  staff.provision(e,s,o,i,I);P=staff.capital(e,P,i,I,o,f.some(q=>q.type==="vespene-geyser"));const urgent=staff.budget(e,s,m,o,S,P==="supply-depot",!!M||!!researchReserve1604||P==="barracks"&&v("barracks")<1); const growth=u?.reserveMinerals??staff.expansion(e,m,urgent,()=>$La(e,urgent));const frontierPlan1605=staff.fleet(e,i,S,urgent,growth,()=>frontierLatePlan1605(e,S,i,o,urgent));
  const expansionReserve1604=growth;
  const R=Math.max(expansionReserve1604,researchReserve1604,frontierPlan1605.holdMinerals);if(frontierPlan1605.goal&&P!=="supply-depot"&&!(P==="barracks"&&v("barracks")<1))P=null;
  a.savingFor=frontierPlan1605.goal??(researchReserve1604?"research:"+earlyResearch1604.id:R?a.multibase?.reason==="save-bunker-and-worker-floor"?"bunker":"base":P),P&&t>=a.nextPlacementSeconds&&e.enemyMinerals>=j5(P)+R&&e.enemyGas>=Ik(P)&&(a.nextPlacementSeconds=t+3,(
   frontierHomeConstruction1605.has(P)&&frontierLateRules1605(e)
    &&!e.editor.playtestEnemyAiSettings.buildOrderPlan?.placementAnchors?.some(site=>site.buildingType===P)
    ?((outcome)=>{
      if(!outcome.started&&staff.overflow(e,P))return true;if(!outcome.started)gS(e,"build-blocked:"+P,0,0,outcome.reason);
      return outcome.started;
     })(frontierLateConstruction1605(e,P,i.filter(building=>building.type==="base"&&fe(building)),
        o.filter(unit=>!wE(e,unit)&&!unit.enemyWorkerDefense&&!unit.carryingAmount&&["idle","gather"].includes(unit.order.kind))))
    :PWa(e,P)||staff.overflow(e,P))&&(a.lastBuildSeconds=t,P=null,a.savingFor=R?"base":null));for(const A of i.filter(C=>C.type==="factory"&&fe(C)&&!C.addonBuildingId)){if(S<6)break;const C=aJ({factory:A,...e,claimedTileKeys:$3(e.construction),owner:"enemy",ownerMinerals:Math.max(0,e.enemyMinerals-R),ownerGas:e.enemyGas});if(Z7(e,"build:machine-shop",C))break}const O=Math.max(R,P&&o.length>=8&&(S>=4||P==="barracks"||P==="supply-depot")?j5(P):0);if(du(e,"worker")<a.workerTarget){
  const reserved=frontierNormalLate1605(e)?a.frontierAdvanced?.siloHost:null;
  if(!reserved)mue(e,"worker",o.length<10?0:O);
  else for(const home of i.filter(building=>building.id!==reserved&&building.type==="base"&&fe(building))){
   if(mue(e,"worker",o.length<10?0:O,home.id))break;
  }
 }for(const A of i.filter(C=>fe(C)&&(["barracks","factory"].includes(C.type)||ws()&&C.type==="starport")&&A7(C)===0)){const C=du(e,"soldier"),_=du(e,"corpsman"),B=du(e,"raider"),D=a.memory.some(j=>j.kind==="unit"&&["soldier","flameguard","worker"].includes(j.role)),z=A.type==="factory"?["raider"]:A.type==="starport"?["shade"]:[];A.type==="factory"&&Va()&&du(e,"prowler")<Math.max(1,Math.ceil(C/n.tankRatio))&&(B?z.unshift("prowler"):z.push("prowler")),A.type==="barracks"&&(_<Math.max(1,Math.ceil(C/n.medicRatio))&&z.push("corpsman"),(n.wantFlame||D)&&du(e,"flameguard")<Math.max(1,Math.floor(C/n.flameRatio))&&z.push("flameguard"),z.push("soldier"));for(const j of z){if(j==="raider"&&B>=Math.max(1,Math.floor(C/n.tankRatio))||j==="raider"&&B>=1&&!e.techTree.enemyUnlockedTechIds.includes("siege-mode"))continue;const L=Math.max(1,Math.floor(C/n.tankRatio)),X=w("factory")&&_>=2&&j!=="raider"&&!(j==="flameguard"&&du(e,"flameguard")<1)?B<1?sc(So("train-raider").cost):e.techTree.enemyUnlockedTechIds.includes("siege-mode")?B<L?sc(So("train-raider").cost):0:sc(or("siege-mode").cost):0;if(mue(e,j,S<4?0:O,A.id,Math.max(X,frontierPlan1605.holdGas)))break}}if(!frontierPlan1605.goal&&e.editor.playtestEnemyAiSettings.researchEnabled&&S>=6){for(const A of[n.firstResearch,n.firstResearch==="siege-mode"?"u-238-shells":"siege-mode"]){const C=i.find(B=>B.type===(A==="siege-mode"?"machine-shop":"academy")&&fe(B));if(!C)continue;const _=RI({techId:A,buildingId:C.id,techTree:e.techTree,buildings:e.buildings,minerals:Math.max(0,e.enemyMinerals-O-100),gas:e.enemyGas,owner:"enemy"});if(Z7(e,"research:"+A,_))break}IWa(e,O),kWa(e,O)}}
function Hdt(e){const G4=unit=>frontierCombatRole1605(e,unit);const a=e.enemyAiFoundation,t=e.missionElapsedSeconds;if(cWa(e),t<a.nextTacticalSeconds)return;const r=N9(a);spatial.reports.tactics++;a.nextTacticalSeconds=t+r.tacticalSeconds;const n=e.buildings.find(K=>K.owner==="enemy"&&K.type==="base"&&K.hp>0);if(!n)return;const i=QO(a),o=lAe(a,t);let s;const d=K=>K.productionEgressProof?(s??=new Map(e.buildings.map(Q=>[Q.id,Q])),ZQ(K,e.mapData,s.get(K.productionEgressProof.producerBuildingId))==="moving-egress"):!1,c=e.units.filter(K=>K.owner==="enemy"&&K.hp>0&&!K.carriedByTransportId&&!K.pendingTransportId&&!K.productionExitClearanceActive&&!K.productionExitTransit&&!d(K)).sort((K,Q)=>K.id.localeCompare(Q.id));let l=0;if(one(e)){const K=e.buildings.filter(re=>re.owner==="enemy"&&re.type==="bunker"&&fe(re)&&re.bunkerGarrison&&(qBe(e,re)||o.bunkerTarget&&_H(e,re))).sort((re,be)=>re.bunkerGarrison.occupantUnitIds.length+re.bunkerGarrison.pendingEntryUnitIds.length-(be.bunkerGarrison.occupantUnitIds.length+be.bunkerGarrison.pendingEntryUnitIds.length)||re.id.localeCompare(be.id));let Q=Math.max(0,c.filter(re=>G4(re)&&!re.garrisonedInBuildingId&&!re.pendingGarrisonBuildingId&&!a.multibaseTactics?.assignments[re.id]).length-o.minimumAttack);for(const re of K){const be=re.bunkerGarrison,Ae=Math.min(2-be.occupantUnitIds.length-be.pendingEntryUnitIds.length,2-l,r.orderBudget-l,Q);if(Ae<=0)continue;const $e=c.filter(Ce=>Ce.role==="soldier"&&!Yl(Ce)&&Ce.order.source!=="player"&&!Ce.queuedOrders.length&&!Ce.garrisonedInBuildingId&&!Ce.pendingGarrisonBuildingId&&!a.multibaseTactics?.assignments[Ce.id]&&(!a.members.includes(Ce.id)||a.phase==="assemble")&&Zo(Ce,re)<600),ye=be.pendingEntryUnitIds.length;EX(e,re,$e,Ae);const me=be.pendingEntryUnitIds.length-ye;l+=me,Q-=me}}else{const K=e.buildings.find(Q=>Q.owner==="enemy"&&Q.type==="bunker"&&fe(Q)&&Q.bunkerGarrison);if(K&&o.bunkerTarget){const Q=K.bunkerGarrison,re=2-Q.occupantUnitIds.length-Q.pendingEntryUnitIds.length;if(re>0){const be=c.filter(Ae=>Ae.role==="soldier"&&!Yl(Ae)&&!a.multibaseTactics?.assignments[Ae.id]&&(!a.members.includes(Ae.id)||a.phase==="assemble")&&Zo(Ae,K)<600);EX(e,K,be,Math.min(2,re))&&(l=Math.min(2,re))}}}const u=c.filter(K=>!K.garrisonedInBuildingId&&!K.pendingGarrisonBuildingId&&(G4(K)||K.role==="corpsman")).sort((K,Q)=>+(Q.role==="corpsman")-+(K.role==="corpsman")||K.id.localeCompare(Q.id)),f=new Set(u.map(K=>K.id));a.members=a.members.filter(K=>f.has(K)),a.recovering=a.recovering.filter(K=>f.has(K));for(const K of Object.keys(a.lastOrders))f.has(K)||delete a.lastOrders[K];a.assignments={};for(const K of c)(K.garrisonedInBuildingId||K.pendingGarrisonBuildingId)&&(a.assignments[K.id]="garrison");const h=Q7(e);lWa(e,u,o.minimumAttack);const p=h?u.filter(K=>!a.multibaseTactics.assignments[K.id]):u,m=e.editor.playtestEnemyAiSettings.groundTacticalPlan,y=h?a.multibaseTactics.home??p[0]??n:m?de(e.mapData,m.retreatAnchor.tileX,m.retreatAnchor.tileY):n,survey=spatial.prepare(e),b=h?y:survey?.gather??y,x=survey?.attack??y;let w=u.filter(K=>a.members.includes(K.id));const v=Xdt(w.filter(G4),b),I=a.memory.filter(K=>t-K.lastSeen<=1.5&&Zo(K,v)<700),S=h?[]:a.memory.filter(K=>K.kind==="unit"&&t-K.lastSeen<=1.5&&Zo(K,n)<500),M=w.filter(K=>K.role==="corpsman").reduce((K,Q)=>K+(e.corpsmanRuntime?.sources[Q.id]?.energyQ8??12800),0);for(const K of w)K.hp/K.maxHp<.25&&!a.recovering.includes(K.id)&&a.recovering.push(K.id),K.hp/K.maxHp>.65&&(a.recovering=a.recovering.filter(Q=>Q!==K.id));const P=w.filter(K=>G4(K)&&!a.recovering.includes(K.id)),R=P.reduce((K,Q)=>K+(Q.role==="raider"?2:1)*Q.hp/Q.maxHp,0),O=t-a.phaseEnteredSeconds;if((a.phase==="march"||a.phase==="engage")&&O>=10&&a.baselineStrength>0&&(R<a.baselineStrength*.45||I.length>P.length*2&&M<256)&&Ch(e,"retreat","force-loss-or-unsustainable-contact"),a.phase==="retreat"&&(w.every(K=>Zo(K,y)<220)||t-a.phaseEnteredSeconds>35)&&Ch(e,"reform","retreat-arrival-or-bounded-timeout"),a.phase==="reform"&&t-a.phaseEnteredSeconds>r.reformSeconds&&Ch(e,"assemble","recovery-window-complete"),a.phase==="assemble"){a.members=p.map(be=>be.id),w=p;const K=p.filter(be=>G4(be)&&!a.recovering.includes(be.id)),Q=p.some(be=>be.role==="corpsman"),re=o.counterattack?Math.min(4,o.minimumAttack):o.minimumAttack;!o.defend&&K.length>=re&&(Q||t>o.noMedicAfter)&&t-a.phaseEnteredSeconds>=r.assemblyMinimumSeconds&&(K.filter(be=>Zo(be,b)<260).length>=re||t-a.phaseEnteredSeconds>o.assemblyTimeout)&&(a.baselineStrength=K.reduce((be,Ae)=>be+(Ae.role==="raider"?2:1)*Ae.hp/Ae.maxHp,0),Ch(e,"march",o.counterattack?"counterattack-window":Q?"mixed-force-ready":"affordable-force-fallback"))}a.phase==="march"&&I.length?Ch(e,"engage","visible-contact"):a.phase==="engage"&&!I.length&&t-a.phaseEnteredSeconds>=8&&Ch(e,"march","contact-cleared");const T=xWa(e,v,y,Math.max(R,p.filter(G4).length),x);spatial.reports.goals.length<80&&spatial.reports.goals.push([t,T.kind,T.x,T.y]);if(a.target={x:T.x,y:T.y,id:T.id},i.harassment&&(i.harassment.objective.expiresSeconds<=t||S.length||a.phase==="retreat"||a.phase==="reform")&&(i.harassment=null),r.harassmentMembers>0&&!i.harassment&&(a.phase==="march"||a.phase==="engage")&&T.kind==="harass-economy"&&T.risk<=1&&u.filter(G4).length>=10){const K=u.filter(Q=>Q.role==="soldier"&&Q.hp/Q.maxHp>.75&&!a.recovering.includes(Q.id)).slice(-r.harassmentMembers).map(Q=>Q.id);K.length===r.harassmentMembers&&(i.harassment={members:K,objective:{...T}},a.members=a.members.filter(Q=>!K.includes(Q)))}i.harassment&&(i.harassment.members=i.harassment.members.filter(K=>f.has(K)),i.harassment.members.length<2?i.harassment=null:T.id===i.harassment.objective.id&&(a.target={...x,id:null}));let A=r.orderBudget-l;const C=(K,Q,re)=>{if(K.order.kind==="custom:deploy-mine"||(K.role==="ghost"&&FPe(e,K))||Yl(K)){a.ordersSuppressed++;return}const be=a.lastOrders[K.id];if(Zo(K,Q)<45||be&&be.kind===re&&K.order.kind!=="idle"&&(Zo(be,Q)<64&&(K.path.length>0||t-be.seconds<6)||!_&&K.path.length>0&&t-be.seconds<4)){a.ordersSuppressed++;return}if(re==="attackMove"&&K.attackTargetId&&K.order.kind==="attackMove"){a.ordersSuppressed++;return}A<=0||K.raiderModeTransition||K.raiderLocomotionFireControl?.mode==="siege"||(A--,re==="attackMove"&&m2(K,Q,"system"),ko({units:[K],mapData:e.mapData,resourceNodes:e.resourceNodes,buildings:e.buildings,targetX:Q.x,targetY:Q.y,terrainMode:"isometric",orderSource:"system",preserveOrder:re==="attackMove",worldIndex:e.worldIndex,groupPathfindingRuntime:e.groupPathfindingRuntime,targetAvoidanceUnits:e.units}),a.lastOrders[K.id]={kind:re,...Q,seconds:t},a.ordersIssued++)},_=a.phase==="retreat"||a.phase==="reform",B=_?y:S.length?a.target:o.defend?y:a.phase==="assemble"?b:a.target??x,D={x:B.x-v.x,y:B.y-v.y},z=Math.max(1,Math.hypot(D.x,D.y)),j={x:v.x-D.x/z*100,y:v.y-D.y/z*100},L=w.filter(K=>K.role==="raider");let X=L.some(K=>!!K.raiderModeTransition);for(const K of L){if(K.raiderModeTransition||Yl(K))continue;const Q=K.raiderLocomotionFireControl?.mode??"tank",re=Ym("siege"),be=P.filter(ye=>ye.role!=="raider"&&Zo(ye,K)<300).length>=2,Ae=I.some(ye=>Zo(ye,K)>re.minimumRange+30&&Zo(ye,K)<re.maximumRange-20);let $e=!1;!X&&e.techTree.enemyUnlockedTechIds.includes("siege-mode")&&be&&!_&&Ae&&Q==="tank"?$e=QY(K,"siege"):!X&&Q==="siege"&&(_||!Ae)&&t-(a.lastOrders[K.id]?.seconds??0)>5&&($e=QY(K,"tank")),$e&&(X=!0,a.lastOrders[K.id]={kind:"transform",x:K.x,y:K.y,seconds:t})}const dispatch=staff.op(e,n,c,b,B,survey);const Y=[...new Set([...u,...c.filter(q=>q.role==="shade")])].sort((K,Q)=>+!!lW(e,Q.id)-+!!lW(e,K.id)||Number(i.harassment?.members.includes(Q.id)??!1)-Number(i.harassment?.members.includes(K.id)??!1));let V=f2(e);for(const K of Y){const requested=dispatch(K);if(requested){C(K,...requested);continue}const Q=lW(e,K.id);if(Q){a.assignments[K.id]="defense",Q.status==="defending"?C(K,{x:Q.routeX,y:Q.routeY},"attackMove"):!K.attackTargetId&&a.multibaseTactics.home&&C(K,y,"move");continue}if(V&&(A-=d4e(e,A).issued,V=!1),i.harassment?.members.includes(K.id)&&!_){a.assignments[K.id]="harassment",C(K,i.harassment.objective,"attackMove");continue}if(!a.members.includes(K.id))if(a.assignments[K.id]="reinforcement",Zo(K,v)<240&&!_)a.members.push(K.id);else{C(K,_?y:j,K.role==="corpsman"||_?"move":"attackMove");continue}if(a.recovering.includes(K.id)){a.assignments[K.id]="recovery",C(K,_?y:j,"move");continue}if(K.role==="corpsman"){a.assignments[K.id]="medical";const be=u.filter(Ae=>_6(K,Ae)&&Zo(Ae,K)<280&&Zo(Ae,v)<250).sort((Ae,$e)=>Ae.hp/Ae.maxHp-$e.hp/$e.maxHp||Ae.id.localeCompare($e.id))[0];!_&&be&&(e.corpsmanRuntime?.sources[K.id]?.energyQ8??12800)>256?A>0&&(K.order.kind!=="heal"||K.order.targetUnitId!==be.id)&&Bte(K,be)&&(K.order.source="system",A--,a.ordersIssued++):Zo(K,_?y:j)>80?C(K,_?y:j,"move"):K.order.kind==="move"&&L3(K,"system");continue}a.assignments[K.id]=S.length||o.defend?"defense":"main",C(K,B,_?"move":"attackMove")}V&&(A-=d4e(e,A).issued);const ne=[...L,...c.filter(K=>K.role==="prowler")].filter(K=>K.hp<K.maxHp*.85&&!K.path.length&&!K.raiderModeTransition&&!I.some(Q=>Q.kind==="unit"&&Zo(Q,K)<180)).sort((K,Q)=>K.hp/K.maxHp-Q.hp/Q.maxHp)[0],ee=c.filter(K=>K.role==="worker"&&!Yl(K));if(ne&&ee.length>8&&e.enemyMinerals>=1&&(ne.role==="prowler"||e.enemyGas>=1)&&!_){const K=ee.find(Q=>Q.order.kind==="repair"&&Q.order.targetUnitId===ne.id)??ee.find(Q=>!Q.enemyWorkerDefense&&!Q.carryingAmount&&!["build","attack","repair"].includes(Q.order.kind));K&&(a.assignments[K.id]="repair",(K.order.kind!=="repair"||K.order.targetUnitId!==ne.id)&&pT([K],ne))}for(const K of ee)K.order.kind==="repair"&&K.order.targetUnitId&&!a.assignments[K.id]&&W3(K,"system");const ie=e.buildings.filter(K=>K.owner==="enemy"&&fe(K)&&K.hp<K.maxHp&&Zo(K,n)<800).sort((K,Q)=>K.hp/K.maxHp-Q.hp/Q.maxHp)[0];if(!f2(e)&&ie&&e.enemyMinerals>25&&!S.length&&A>0){const K=ee.find(Q=>!a.assignments[Q.id]&&!Q.enemyWorkerDefense&&!Q.carryingAmount&&!["build","attack"].includes(Q.order.kind));K&&(a.assignments[K.id]="repair",K.order.kind!=="repair"&&By({...e,workers:[K],targetBuilding:ie}))}}
function WEe({units:e,mapData:a,resourceNodes:t,buildings:r,economyProductionPlan:n,worldIndex:i}){const primary=zte(r,"enemy");if(!primary)return;const homes=r.filter(b=>b.owner==="enemy"&&b.type==="base"&&fe(b));const s=e.filter(h=>h.owner==="enemy"&&Oe(h)&&h.role==="worker").sort((h,p)=>h.id.localeCompare(p.id)),d=s.filter(h=>!h.enemyWorkerDefense&&h.gatherState==="idle"&&h.queuedOrders.length===0&&h.carryingAmount<=0&&!(h.order.kind==="idle"&&h.order.resourceDeliveryPaused)&&s2(h)),c=new Map(t.map(h=>[h.id,h])),l=QEe(s);let u=s.filter(h=>c.get(h.gatherTargetResourceId??"")?.type==="mineral").length,f=s.filter(h=>c.get(h.gatherTargetResourceId??"")?.type==="vespene-geyser").length;for(const h of d){const o=homes.slice().sort((b,c)=>Math.hypot(b.x-h.x,b.y-h.y)-Math.hypot(c.x-h.x,c.y-h.y))[0]??primary;if(h.carryingAmount>0){h.gatherTargetBuildingId=o.id,n3(h,e,a,t,r,o,!0,i);continue}const p=n?u<n.mineralWorkerTargetCount?"mineral":f<n.vespeneWorkerTargetCount?"vespene-geyser":"mineral":null,m=t.filter(b=>My(b,r,"enemy")&&(p===null||b.type===p)).sort((b,g)=>b.id.localeCompare(g.id)),y=spatial.choose(h,a,m,nodes=>ZEe({worker:h,base:o,resourceNodes:nodes,mapData:a,assignmentCountsByResourceId:l}));y&&(D9({allUnits:e,workers:[h],mapData:a,resourceNodes:t,buildings:r,resourceNode:y,base:o,worldIndex:i}),l.set(y.id,(l.get(y.id)??0)+1),y.type==="vespene-geyser"?f+=1:u+=1)}}
function YLa(e,a){return staff.sites(e,a)}
function cWa(e){if(!Q7(e))return;const a=e.enemyAiFoundation.multibaseTactics;if(!a.home&&!a.tasks.length&&!Object.keys(a.assignments).length&&!Object.keys(a.routes).length)return;const t=new Set(e.buildings.filter(r=>r.owner==="enemy"&&r.type==="base"&&r.hp>0).map(r=>r.id));if(a.home&&!t.has(a.home.baseId)&&(a.home=null,e.enemyAiFoundation.strategy&&(e.enemyAiFoundation.strategy.objective=null)),a.tasks=a.tasks.filter(r=>t.has(r.baseId)),Object.keys(a.assignments).length||Object.keys(a.routes).length){const r=new Set(e.units.filter(n=>n.owner==="enemy"&&n.hp>0).map(n=>n.id));for(const[n,i]of Object.entries(a.routes))(!r.has(n)||!t.has(i.baseId))&&delete a.routes[n];for(const[n,i]of Object.entries(a.assignments))(!r.has(n)||!a.tasks.some(o=>o.baseId===i.baseId))&&(delete a.assignments[n],a.metrics.releases++);for(const n of a.tasks)n.members=n.members.filter(i=>a.assignments[i]?.baseId===n.baseId)}}
function RWa(e,a,t){const r=af(e).find(d=>d.type==="base"&&fe(d));if(!r)return;const n=a.filter(d=>e.resourceNodes.find(c=>c.id===d.gatherTargetResourceId)?.type==="vespene-geyser"),i=n.length<t;if(n.length===t)return;const o=a.find(d=>!d.carryingAmount&&!d.enemyWorkerDefense&&!["build","repair","attack"].includes(d.order.kind)&&(i?!n.includes(d):n.includes(d))),s=spatial.candidates(e.mapData,e.resourceNodes).find(d=>d.amount>0&&d.type===(i?"vespene-geyser":"mineral")&&Fte(d,r,e.buildings));!o||!s||D9({allUnits:e.units,workers:[o],mapData:e.mapData,resourceNodes:e.resourceNodes,buildings:e.buildings,resourceNode:s,base:r,worldIndex:e.worldIndex})}
return {spatial,staff,gWa,xWa,vWa,Hdt,WEe,YLa,cWa,RWa}}
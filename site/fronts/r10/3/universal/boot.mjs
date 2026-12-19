import {parseMap,digest} from '/codex-rts-play/fronts/r10/shared/format.mjs'
const config={"start":"/codex-rts-play/fronts/r10/3/contact-cc/start.mjs","hub":location.origin,"engine":3,"id":"orbital-freight-platform","title":"Orbital Freight Platform","sha":"6319909cdf48e0823cda84f3e7760b010cd2a05d085079cc79efe88ff7d0b1f0"}
const nonce=Number(location.hash.slice(1))
const send=(kind,items={})=>parent.postMessage({kind,nonce,...items},config.hub)
window.arenaSend=send
const read=async(url,sha)=>{
 const response=await fetch(url)
 const raw=await response.text()
 if(!response.ok||await digest(new TextEncoder().encode(raw))!==sha)throw Error('Map identity mismatch')
 return JSON.parse(raw)
}
let active=false
addEventListener('message',async evt=>{
 if(evt.origin!==config.hub||evt.source!==parent||evt.data?.nonce!==nonce)return
 if(evt.data.reason){window.arenaError?.(evt.data.reason);return}
 if(active||evt.data.engine!==config.engine)return
 active=true
 try{
 let data=await read('/universal/board.json',config.sha),id=config.id,title=config.title
 const raw=evt.data.raw,custom=typeof raw==='string'
 let identity=config.sha
 if(custom){
  const {layout,seed,engine}=parseMap(raw)
  if(engine!==config.engine)throw Error('Map requires a different renderer.')
  data={...layout,startingResources:data.startingResources,enemyAi:{...data.enemyAi,enabled:true},objectives:data.objectives,enemyAiFoundation:{...data.enemyAiFoundation,seed},missionScript:[]}
  identity=await digest(new TextEncoder().encode(JSON.stringify(data)))
  id='custom-'+identity
  title='Custom · '+layout.terrain.width+' × '+layout.terrain.height+' · '+identity.slice(0,7)
  if(layout.terrain.tileset)data.platformIdentity={id,name:title}
 }
 window.arenaSpec=Object.freeze({data,id,title,identity,custom,engine:config.engine})
 window.addEventListener('error',e=>{if(!document.querySelector('.ridge-home'))send('error',{reason:e.message})},{once:true})
 await import(config.start)
 }catch(e){send('error',{reason:e.message})}
})
send('hello')

let phase;setInterval(()=>{const inGame=!document.querySelector('.ridge-home');if(inGame!==phase){phase=inGame;send('inGame',{value:phase})}},500)

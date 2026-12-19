import {parseMap,digest} from '/codex-rts-play/fronts/r10/shared/format.mjs'
const config={"start":"/codex-rts-play/fronts/r10/1/frontier-standard/start.mjs","hub":location.origin,"engine":1,"id":"frontier-excavation","title":"Frontier Excavation","sha":"5724d1281d81df82451266a609c729280b1f58d485f7f51d3f451c7322862974"}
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

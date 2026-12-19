import * as propsV3 from "/codex-rts-play/fronts/r10/0/icefield-brush/objects.mjs";window.iceObjects=propsV3;
import * as ice from "/codex-rts-play/fronts/r10/0/icefield-brush/terrain.mjs";
window.iceFreeBrush=ice;
import {pilotSeed} from '/codex-rts-play/fronts/r10/0/frontier-standard/seed.mjs';
import {api as sand,configureVisual} from './sand-terrain.mjs';

import {fetchCatalogue,configureCatalogue} from './catalogue-runtime.mjs';
import {configureRampArtwork} from './wide-ramp.mjs';
window.sandShared=sand;
window.raiderShadow99Ready = new Promise((resolve,reject)=>{ const image=new Image(); image.onload=()=>resolve(image); image.onerror=()=>reject(Error("Pinned Raider ground-shadow atlas failed to load.")); image.src="/raider-shadow/contact-ac500d8297aa87df8294.webp"; });

const seed=pilotSeed(new URLSearchParams("screeSeed=48271"));
globalThis.frontierPilotSeed=seed;
window.frontierPilotWorkerURL='/sand-shared/worker.mjs'+(seed===null?'':'?screeSeed='+seed);
let frontier,sandTransfer,sendFrontier;
const tasks=new Map();
function once(key,load){
 if(!tasks.has(key))tasks.set(key,load().catch(error=>{tasks.delete(key);throw error}));
 return tasks.get(key);
}
const profiles=["32:north-east-high","32:north-west-high","32:west-high","32:east-high","64:north-east-high","64:north-west-high","64:west-high","64:east-high"];
async function prepareSand(){const {fetchVisual,createVisual}=await import('./v3-art.mjs');
 const [visual,catalogue]=await Promise.all([
  fetchVisual('/sand-shared/v3-materials.json','/sand-shared/v3-pack.bin',['/sand-shared/ramp-v2-materials.json','/sand-shared/ramp-v2-pack.bin']),
  fetchCatalogue()
 ]);
 const [catalogueData,adapter]=await Promise.all([configureCatalogue(catalogue),createVisual(visual)]);
 configureRampArtwork(profiles);
 configureVisual(adapter);
 sandTransfer={visual:adapter.packet,catalogue:catalogueData,profiles};
}
window.registerFrontierTransfer=f=>{sendFrontier=f};
async function prepareFrontier(){
 frontier=await import('/codex-rts-play/fronts/r10/0/frontier-standard/frontier-standard-runtime.mjs');
}
window.prepareMapArt=async text=>{
 const theme=JSON.parse(text)?.terrain?.theme;
 if(theme?.iceProps!==undefined)await propsV3.prepare(theme);if(theme?.id!=='frontier-editor-v1')return;
 if(theme.skin==='icefield-free-brush-private-v1')return ice.loadVisual(theme.snowPhase);
 if(theme.skin==='sand-sea-graybox-v1')return once('sand',prepareSand);
 return once('frontier',prepareFrontier);
};
window.frontierPrivateKernel=(map,origin,options)=>ice.enabled(map)?ice.draw(map,origin):sand.enabled(map)?sand.draw(map,origin):frontier.renderFrontierTerrain(map,origin,options);
// Supply only the decoder results relevant to the first request for a given
// family. The worker owns a structured clone. UI-only canvases stay in page.
window.initFrontierG3Worker=worker=>{
 const send=worker.postMessage.bind(worker);
 const sent=new Set();
 worker.postMessage=(data,...args)=>{
  const m=data?.map;
  if(m&&!m.changes83){
   const key=m.terrainTheme?.skin||'frontier';
   if(ice.enabled(m)){
     propsV3.deliver(m,sent,send);const z=m.terrainTheme.snowPhase;
     if(!sent.has(z)){send({iceTransfer:ice.packet(z,!sent.has(key))});sent.add(key);sent.add(z)}
    }else
   if(!sent.has(key)){
    if(sand.enabled(m))send({sandTransfer});
    else sendFrontier({postMessage:send});
    sent.add(key);
   }
  }
  send(data,...args);
 };
};
await window.raiderShadow99Ready;
 if(globalThis.boardRoute==='/icefield-brush/match/'){
   const response=await fetch('/icefield-brush/match.json'),bytes=await response.arrayBuffer()
   const hex=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),x=>x.toString(16).padStart(2,'0')).join('')
   if(!response.ok||hex!=='ea3218dd8343c7eeab80aa316179d280729e409db81dcb17027d1b7299e12ca8')throw Error('冰原对战副本校验失败')
   await window.prepareMapArt(new TextDecoder().decode(bytes))
 }
await import('/codex-rts-play/science/host/game.js');

import {decodeApprovedPng} from '/codex-rts-play/fronts/r10/1/frontier-relief/straight-png.mjs';
import {approval} from '/codex-rts-play/fronts/r10/1/contact-cc/approval.mjs';

let started,entry;
const state={ready:false,prepareMs:null,manifest:null,atlas:null};
window.commandCenterContactAssets=state;

async function fetchExact(ref) {
 const response=await fetch(ref.route);
 if(!response.ok)throw Error('Command Center contact asset '+ref.route);
 const bytes=await response.arrayBuffer();
 const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');
 if(ref.bytes!==bytes.byteLength||ref.sha256!==hash)throw Error('Command Center contact integrity '+ref.route);
 return bytes;
}
async function unpack(orbital){
 const clock=performance.now();
 const sources=await Promise.all([approval.manifest,approval.bands,...orbital?[approval.wear]:[]].map(fetchExact));
 const manifest=JSON.parse(new TextDecoder().decode(sources[0])),unit=manifest.units?.base;
 if(!unit||Object.keys(manifest.units).length!==1||Object.keys(unit.stages).length!==1)throw Error('Command Center contact scope');
 const natural=unit.stages['healthy-idle'];
 if(JSON.stringify(natural.rect)!=='[0,0,192,160]'||JSON.stringify(natural.frame.anchor)!=='[95,104]')throw Error('Command Center contact frame');
 const images=await Promise.all(sources.slice(1).map(decodeApprovedPng));
 if(images.some(i=>i.width!==192||i.height!==160))throw Error('Command Center contact atlas bounds');
 for(const [i,a] of images[0].data.entries())if(i%4===3&&a!==255)throw Error('Command Center contact band alpha');
 entry={unit,natural,orbitalGeometry:natural,width:192,height:160,bands:images[0].data,wear:images[1]?.data};
 state.ready=true;
 state.prepareMs=performance.now()-clock;
 state.manifest=approval.manifest.sha256;
 state.atlas=approval.bands.sha256;
 return entry;
}
export function prepareCC(orbital=false) { started??=unpack(orbital).catch(e=>{started=null;throw e;});
 if(!orbital)return started;
 return started.then(async value=>{
  if(!entry.wear){const img=await decodeApprovedPng(await fetchExact(approval.wear));if(img.width!==192||img.height!==160)throw Error("Deck CC dimensions");entry.wear=img.data}
  return value;
 }); }
export function commandCenterStage(type,stage) { return type==='base'&&stage==='healthy-idle'?entry:undefined; }

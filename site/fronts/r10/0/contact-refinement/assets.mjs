import {decodeApprovedPng} from '/codex-rts-play/fronts/r10/0/frontier-relief/straight-png.mjs';
import {approval} from '/codex-rts-play/fronts/r10/0/contact-refinement/approval.mjs';

const all=new Map();
let started;
const diagnostic={ready:false,requested:Boolean(approval),pieces:0};
window.contactRefinementAssets=diagnostic;

export function modeFor() {
 if(sessionStorage.getItem('contactRefinementFixture')==='true'&&['A','B','C'].includes(window.contactRefinementMode))return window.contactRefinementMode;
 if(window.contactView1159h===false)return 'B';
 return 'C';
}

async function verified(ref) {
 const response=await fetch(ref.route);
 if(!response.ok)throw Error('Contact refinement resource '+ref.route);
 const bytes=await response.arrayBuffer();
 const actual=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),v=>v.toString(16).padStart(2,'0')).join('');
 if(bytes.byteLength!==ref.bytes||actual!==ref.sha256)throw Error('Contact refinement resource integrity '+ref.route);
 return bytes;
}

function slice(image,rect) {
 const [ox,oy,w,h]=rect;
 if(!rect.every(Number.isSafeInteger)||ox<0||oy<0||w<=0||h<=0||ox+w>image.width||oy+h>image.height)throw Error('Contact refinement rectangle');
 const rgba=new Uint8ClampedArray(w*h*4);
 for(let y=0;y<h;y++){
  const start=((oy+y)*image.width+ox)*4;
  rgba.set(image.data.subarray(start,start+w*4),y*w*4);
 }
 return rgba;
}

async function fetchApproved(orbital){
 const raw=await verified(approval.manifest);
 const manifest=JSON.parse(new TextDecoder().decode(raw));
 const [bands,wear]=await Promise.all([approval.bands,...orbital?[approval.wear]:[]].map(async ref=>decodeApprovedPng(await verified(ref))));
 if(bands.width!==160||bands.height!==576||wear&&(wear.width!==160||wear.height!==576))throw Error('Contact refinement atlas dimensions');
 for(const [name,unit] of Object.entries(manifest.units))for(const [stageName,stage] of Object.entries(unit.stages)){
  const rect=stage.rect??stage.atlasRect;
  if(!rect)throw Error('Contact refinement missing signed stage rect '+name+'/'+stageName);
  const m=slice(bands,rect),w=wear?slice(wear,rect):null;
  for(let i=0;i<m.length;i+=4)if(m[i+3]!==255)throw Error('Contact refinement band alpha');
  all.set(name+'/'+stageName,{natural:stage,orbitalGeometry:stage,
    width:rect[2],height:rect[3],bands:m,wear:w});
 }
 diagnostic.pieces=all.size;diagnostic.ready=true;
 return manifest;
}

export function prepareRefinement(orbital=false){
 if(!approval)return;
 started??=fetchApproved(orbital).catch(error=>{started=null;all.clear();diagnostic.error=error.message;throw error;});
 if(!orbital)return started;
 return started.then(async manifest=>{
  if(!all.values().next().value.wear){
   const image=await decodeApprovedPng(await verified(approval.wear));
   if(image.width!==160||image.height!==576)throw Error("Deck refinement dimensions");
   for(const value of all.values())value.wear=slice(image,value.natural.rect)
  }
  return manifest;
 });
}

export function extraStage(type,stage){return all.get(type+'/'+stage);}

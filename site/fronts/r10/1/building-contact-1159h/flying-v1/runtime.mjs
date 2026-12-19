import {decodeApprovedPng} from '/codex-rts-play/fronts/r10/1/frontier-relief/straight-png.mjs';
import {registration} from '/codex-rts-play/fronts/r10/1/building-contact-1159h/flying-v1/approval.mjs';

let pending,stages;
async function verified(ref){
 const res=await fetch(ref.route);
 if(!res.ok)throw new Error('Flying contact resource '+res.status+' '+ref.route);
 const raw=await res.arrayBuffer();
 const actual=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',raw)),v=>v.toString(16).padStart(2,'0')).join('');
 if(raw.byteLength!==ref.bytes||actual!==ref.sha256)throw new Error('Flying contact resource integrity '+ref.route);
 return raw;
}
async function prepare(){
 const [metadata,mask]=await Promise.all([verified(registration.materials),verified(registration.bands)]);
 const spec=JSON.parse(new TextDecoder().decode(metadata)),packed=await decodeApprovedPng(mask);
 if(spec.id!==registration.id||packed.width!==spec.bands.size[0]||packed.height!==spec.bands.size[1])
  throw new Error('Flying contact bands registration');
 const registered=new Map();
 for(const [type,unit] of Object.entries(spec.units)){
  const stage=unit.stages['healthy-idle'],[x,y,width,height]=stage.rect;
  const band=new Uint8ClampedArray(width*height*4);
  for(let row=0;row<height;row++){
   const left=((row+y)*packed.width+x)*4;
   band.set(packed.data.subarray(left,left+width*4),row*width*4);
  }
  registered.set(type,{fixed:true,flying:true,unit,natural:stage,bands:band,width,height});
 }
 stages=registered;
 return {id:spec.id,atlas:[packed.width,packed.height],count:stages.size};
}
export const prepareFlying=()=>pending??=prepare();
export const flyingStage=(type,stage)=>stage==='healthy-idle'?stages?.get(type):undefined;

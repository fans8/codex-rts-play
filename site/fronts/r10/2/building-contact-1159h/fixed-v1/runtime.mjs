import {decodeApprovedPng} from '/codex-rts-play/fronts/r10/2/frontier-relief/straight-png.mjs';
import {registration} from '/codex-rts-play/fronts/r10/2/building-contact-1159h/fixed-v1/approval.mjs';

let pending,stages;
const sha=async bytes=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),v=>v.toString(16).padStart(2,'0')).join('');
async function get(ref){
 const response=await fetch(ref.route);
 if(!response.ok)throw Error('Fixed contact asset '+response.status+' '+ref.route);
 const bytes=await response.arrayBuffer();
 if(bytes.byteLength!==ref.bytes||await sha(bytes)!==ref.sha256)throw Error('Fixed contact asset digest '+ref.route);
 return bytes;
}
async function prepare(){
 const [bytes,bandBytes]=await Promise.all([get(registration.manifest),get(registration.bands)]);
 const spec=JSON.parse(new TextDecoder().decode(bytes)),packed=await decodeApprovedPng(bandBytes);
 if(packed.width!==spec.bands.size[0]||packed.height!==spec.bands.size[1]||spec.id!==registration.materialId)throw Error('Fixed contact band registration');
 const built=new Map();
 for(const type of registration.targets){
  const unit=spec.units[type];
  for(const stageName of ['healthy-idle','construction-foundation']){
   const stage=unit.stages[stageName],[x0,y0,width,height]=stage.rect;
   const bands=new Uint8ClampedArray(width*height*4);
   for(let y=0;y<height;y++){
    const start=((y+y0)*packed.width+x0)*4;
    bands.set(packed.data.subarray(start,start+width*4),y*width*4);
   }
   built.set(type+'/'+stageName,{fixed:true,unit,natural:{...stage,footYByX:stage.footYByX??stage.frame.footYByX,
    dInclusive:stage.dInclusive??[-4,5]},width,height,bands});
  }
 }
 stages=built;
 return {count:built.size,atlas:[packed.width,packed.height],id:spec.id};
}
export function prepareFixed(){return pending??=prepare();}
export function fixedStage(type,stage){return stages?.get(type+'/'+stage);}

import {decodeApprovedPng} from '/codex-rts-play/fronts/r10/3/frontier-relief/straight-png.mjs';
import {registration} from '/codex-rts-play/fronts/r10/3/building-contact-1159h/orbital-flying-v1/registration.mjs';

const targets=new Set(registration.targets);
const maskCache=new WeakMap(),highDensityFeet=new Map();
let pending,stages;

async function readApproved(ref){
 const response=await fetch(ref.route);
 if(!response.ok)throw Error('Orbital flying contact HTTP '+response.status+' '+ref.route);
 const bytes=await response.arrayBuffer();
 const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),byte=>byte.toString(16).padStart(2,'0')).join('');
 if(bytes.byteLength!==ref.bytes||hash!==ref.sha256)throw Error('Orbital flying contact integrity '+ref.route);
 return bytes;
}
async function prepare(){
 const [manifest,mask,ink]=await Promise.all(registration.assets.map(readApproved));
 const data=JSON.parse(new TextDecoder().decode(manifest));
 const [bands,wear]=await Promise.all([decodeApprovedPng(mask),decodeApprovedPng(ink)]);
 if(data.id!==registration.id||data.theme!=='space-platform-v1'||
    bands.width!==224||bands.height!==800||wear.width!==224||wear.height!==800)throw Error('Orbital flying contact atlas registration');
 const loaded=new Map();
 for(const [type,unit] of Object.entries(data.units)){
  const stage=unit.stages['healthy-idle'],[left,top,width,height]=stage.rect;
  if(left!==0||width!==224||height!==200||top<0||top+height>bands.height)throw Error('Orbital flying contact row '+type);
  const start=top*width*4,end=(top+height)*width*4;
  loaded.set(type,{stage,width,height,bands:bands.data.subarray(start,end),wear:wear.data.subarray(start,end)});
 }
 if(loaded.size!==targets.size||[...targets].some(type=>!loaded.has(type)))throw Error('Orbital flying contact target mismatch');
 stages=loaded;
 return {id:data.id,types:[...loaded.keys()]};
}
export const prepareFlyingDeck=()=>pending??=prepare();

function liveMask(image,width,height){
 let alpha=maskCache.get(image);
 if(!alpha){
  const canvas=document.createElement('canvas');
  canvas.width=width;canvas.height=height;
  const ctx=canvas.getContext('2d',{willReadFrequently:true});
  ctx.drawImage(image,0,0);
  const rgba=ctx.getImageData(0,0,width,height).data;
  alpha=Uint8Array.from({length:width*height},(_,at)=>rgba[4*at+3]);
  maskCache.set(image,alpha);
 }
 return alpha;
}

export function flyingDeckContact(building,located){
 const extra=stages?.get(building.type);
 if(!extra||located.stage!=='healthy-idle'||building.construction||building.flight&&building.flight.phase!=='grounded'||building.fogMemoryObservedAtSeconds!=null)return null;
 const {body,bodyRoute,maskRoute,sourceMask}=located,d=body.density;
 const current=d===1?extra.stage.frame:d===2?extra.stage.two:null;
 if(!current||current.route!==bodyRoute||current.mask!==maskRoute||!sourceMask||
    current.size[0]!==body.width||current.size[1]!==body.height||(sourceMask.naturalWidth??sourceMask.width)!==body.width||(sourceMask.naturalHeight??sourceMask.height)!==body.height)return null;
 const {stage}=extra;
 const left=Math.round(body.left+current.anchor[0]/d-stage.frame.anchor[0]+stage.offsetFromBody[0]);
 const top=Math.round(body.top+current.anchor[1]/d-stage.frame.anchor[1]+stage.offsetFromBody[1]);
 const key=[building.id,d,body.left-left,body.top-top].join('/');
 let feet=stage.footYByX;
 if(d===2){
  feet=highDensityFeet.get(key);
  if(!feet){
   feet=stage.footYByX.map((foot,column)=>{
    const sourceStart=(left+column-body.left)*d;
    const from=Math.floor(sourceStart),to=Math.ceil(sourceStart+d)-1;
    let lower=0;
    for(let x=from;x<=to;x++)lower=Math.max(lower,current.footYByX[x]??0);
    return foot&&lower?Math.max(foot,Math.ceil(body.top+lower/d-top-1e-8)):0;
   });
   if(highDensityFeet.size>=256)highDensityFeet.delete(highDensityFeet.keys().next().value);
   highDensityFeet.set(key,feet);
  }
 }
 return {extra,left,top,feet,
  mask:{...body,alpha:liveMask(sourceMask,body.width,body.height)},route:current.route,maskRoute:current.mask};
}

export function atFlyingContact(geometry,x,y){
 const {extra,left,top}=geometry,{stage}=extra;
 const a=Math.floor(x-left),b=Math.floor(y-top);
 if(a<0||b<0||a>=extra.width||b>=extra.height)return -1;
 const foot=geometry.feet[a],d=b-foot;
 if(!foot||d<stage.dInclusive[0]||d>stage.dInclusive[1]||!stage.spansXHalfOpen.some(([lo,hi])=>a>=lo&&a<hi)||
  stage.guardsXYWH.some(([gx,gy,w,h])=>a>=gx&&a<gx+w&&b>=gy&&b<gy+h))return -1;
 return (b*extra.width+a)*4;
}


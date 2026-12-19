import {decodeApprovedPng} from '/codex-rts-play/fronts/r10/2/frontier-relief/straight-png.mjs';
import {registration} from '/codex-rts-play/fronts/r10/2/building-contact-1159h/orbital-addon-v1/registration.mjs';

const targetTypes=new Set(registration.targets);
let pending,stages;
export const isDeckAddon=type=>targetTypes.has(type);
async function verify(ref){
 const response=await fetch(ref.route);
 if(!response.ok)throw Error('Orbital addon asset '+response.status+' '+ref.route);
 const bytes=await response.arrayBuffer();
 const sha=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),x=>x.toString(16).padStart(2,'0')).join('');
 if(bytes.byteLength!==ref.bytes||sha!==ref.sha256)throw Error('Orbital addon asset integrity '+ref.route);
 return bytes;
}
async function prepare(){
 const [metadata,mask,texture]=await Promise.all(Object.values(registration.routes).map(verify));
 const specification=JSON.parse(new TextDecoder().decode(metadata));
 const [bands,wear]=await Promise.all([decodeApprovedPng(mask),decodeApprovedPng(texture)]);
 if(specification.id!==registration.id||specification.theme!=='space-platform-v1'||
  bands.width!==160||wear.width!==160||bands.height!==864||wear.height!==864)throw Error('Orbital addon atlas registration');
 const entries=new Map();
 for(const [type,unit] of Object.entries(specification.units)){
  const stage=unit.stages['healthy-idle'],[left,top,width,height]=stage.rect;
  if(left!==0||width!==160||height!==144||top<0||top+height>bands.height)throw Error('Orbital addon atlas rect '+type);
  const start=top*width*4,end=(top+height)*width*4;
  entries.set(type,{stage,width,height,bands:bands.data.subarray(start,end),wear:wear.data.subarray(start,end)});
 }
 if(entries.size!==targetTypes.size||[...targetTypes].some(type=>!entries.has(type)))throw Error('Orbital addon cast target registry');
 stages=entries;
 return {id:specification.id,types:[...entries.keys()],atlas:[bands.width,bands.height]};
}
export const prepareDeckAddons=()=>pending??=prepare();
export function deckAddon(type,located){
 const extra=stages?.get(type);
 if(!extra||located.stage!=='healthy-idle')return null;
 const frame=located.body.density===1?extra.stage.frame:located.body.density===2?extra.stage.two:null;
 if(!frame||frame.route!==located.route||frame.mask!==located.mask||
   frame.size[0]!==located.body.width||frame.size[1]!==located.body.height)return null;
 const d=located.body.density;
 return {extra,pose:{...located,left:Math.round(located.body.left+frame.anchor[0]/d-extra.stage.frame.anchor[0]),
  top:Math.round(located.body.top+frame.anchor[1]/d-extra.stage.frame.anchor[1])}};
}

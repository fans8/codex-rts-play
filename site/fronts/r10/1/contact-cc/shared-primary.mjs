import {decodeApprovedPng} from '/codex-rts-play/fronts/r10/1/frontier-relief/straight-png.mjs';
import {profile} from '/codex-rts-play/fronts/r10/1/contact-cc/shared-primary-profile.mjs';

const digest=async bytes=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),x=>x.toString(16).padStart(2,'0')).join('');
let loaded, pending;
export function prepareSharedPrimary(){
 if(pending)return pending;
 pending=(async()=>{
  const approved=profile.primary.approvedStraightPng;
  const response=await fetch(approved.route);
  if(!response.ok)throw Error('Shared Command Center projection '+response.status);
  const bytes=await response.arrayBuffer();
  if(bytes.byteLength!==approved.bytes||await digest(bytes)!==approved.sha256)throw Error('Shared Command Center projection bytes');
  const {width,height,data}=await decodeApprovedPng(bytes);
  if(width!==profile.size[0]||height!==profile.size[1]||await digest(data)!==profile.primary.raw)throw Error('Shared Command Center projection texels');
  const alpha=new Uint8Array(width*height);
  for(let i=0;i<alpha.length;i++)alpha[i]=data[i*4+3];
  loaded={width,height,alpha,alphaSha256:await digest(alpha)};
  return loaded;
 })();
 return pending;
}

export function sharedPrimary(building,z){
 if(!loaded)throw Error('Shared Command Center projection not prepared before rendering');
 const [dx,dy]=profile.offsetFromGround;
 return {...loaded,x:Math.round(building.x)+dx,y:Math.round(building.y)-z+dy,z,
  profileId:profile.id,offsetFromGround:profile.offsetFromGround,rawSha256:profile.primary.raw,weight:profile.weights.cast};
}

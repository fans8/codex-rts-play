import {decodeApprovedPng} from '/codex-rts-play/fronts/r10/3/frontier-relief/straight-png.mjs';
import {decodeApprovedAtlasRGB,coverage,retainsG3,stageOf} from '/codex-rts-play/fronts/r10/3/building-cast/approved-atlas.mjs';
import {profiles} from '/codex-rts-play/fronts/r10/3/building-cast/profiles.mjs';
const hash=async bytes=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),x=>x.toString(16).padStart(2,'0')).join('');
const loaded=new Map(),pending=new Map(),cache=new Map();
let legacy;
async function useLegacy(){
 if(legacy)return legacy;
 legacy=(async()=>{
  const d=profiles.legacyBarracks.approvedStraightPng,response=await fetch(d.route);
  if(!response.ok)throw Error('Barracks original G3 cast was not available');
  const bytes=await response.arrayBuffer();
  if(bytes.byteLength!==d.bytes||await hash(bytes)!==d.sha256)throw Error('Barracks original G3 file identity');
  const {data,width,height}=await decodeApprovedPng(bytes);
  if(await hash(data)!==d.raw||width!==d.size[0]||height!==d.size[1])throw Error('Barracks original G3 source identity');
  const alpha=new Float64Array(width*height),routeAlpha=new Uint8Array(alpha.length);
  for(let i=0;i<alpha.length;i++){routeAlpha[i]=data[i*4+3];alpha[i]=routeAlpha[i]/255;}
  cache.set('g3',{alpha,rawAlphaSha256:await hash(routeAlpha),rawSha256:d.raw,x:0,y:0,width,height,offset:profiles.legacyBarracks.offsetFromGround,
   density:1,weights:[1,1],type:'g3',stage:'g3',key:'barracks/g3'});
 })();
 return legacy;
}
export function prepareBuildingCasts(density){
 if(!pending.has(density)){
  const pack=profiles.density[density];
  const promise=Promise.all([useLegacy(),decodeApprovedAtlasRGB(pack.variants[pack.preferred],pack.size,pack.decoded)]).then(([,atlas])=>{
   loaded.set(density,atlas);
  });
  pending.set(density,promise);
 }
 return pending.get(density);
}
function pixelsFor(key,entry,pack,atlas,density){
 const [left,top,width,height]=pack.rects[key].rect;
 const alpha=new Float64Array(width*height),effective=new Float64Array(alpha.length),channels=new Uint8Array(alpha.length*3);
 const {weights}=entry;
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  const p=((top+y)*atlas.w+left+x)*3,i=y*width+x;
  const c=atlas.rgb[p],l=atlas.rgb[p+1],s=atlas.rgb[p+2];
  channels.set(atlas.rgb.subarray(p,p+3),i*3);
  alpha[i]=coverage(0,l,s,weights);
  effective[i]=coverage(c,l,s,weights);
 }
 const readback=window.ccContactFixture==="true"?Promise.all([
  hash(channels),hash(new Uint8Array(alpha.buffer)),hash(new Uint8Array(effective.buffer))
 ]).then(([rawRgbSha256,cast64Sha256,coverageSha256])=>({rawRgbSha256,cast64Sha256,coverageSha256})):null;
 return {alpha,readback,width,height,offset:pack.rects[key].offset,density,weights,type:'atlas',atlasRawSha256:pack.decoded,key};
}
export function buildingPrimary(building,z,density){
 const spec=profiles.units[building.type];
 if(!spec||building.hp<=0||building.flight&&building.flight.phase!=='grounded')return null;
 const stage=stageOf(building);
 let image;
 if(retainsG3(building))image=cache.get('g3');
 else{
  const rule=spec.states[stage],atlas=loaded.get(density);
  if(!atlas){void prepareBuildingCasts(density);return null;}
  if(!rule?.key)return null;
  const key=building.type+'/'+rule.key,cacheKey=[density,key,...rule.weights].join('/');
  image=cache.get(cacheKey);
  if(!image){image=pixelsFor(key,rule,profiles.density[density],atlas,density);cache.set(cacheKey,image);}
 }
 if(!image)return null;
 const [dx,dy]=image.offset,d=image.density;
 return {...image,stage:image.type==='g3'?'g3':stage,
  x:Math.round(building.x)+dx/d,y:Math.round(building.y)-z+dy/d,z};
}

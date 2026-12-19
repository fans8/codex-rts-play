import {decodeApprovedPng} from '/codex-rts-play/fronts/r10/2/frontier-relief/straight-png.mjs';
import {extraStage,prepareRefinement} from '/codex-rts-play/fronts/r10/2/contact-refinement/assets.mjs';

import {commandCenterStage} from '/codex-rts-play/fronts/r10/2/contact-cc/assets.mjs';
import {prepareFixed, fixedStage} from '/codex-rts-play/fronts/r10/2/building-contact-1159h/fixed-v1/runtime.mjs';
import {prepareFlying, flyingStage} from '/codex-rts-play/fronts/r10/2/building-contact-1159h/flying-v1/runtime.mjs';
import {prepareAddon, addonStage} from '/codex-rts-play/fronts/r10/2/building-contact-1159h/addon-v1/runtime.mjs';

const materialsRoute = '/building-contact-1159h/materials.json';
const W = 640, H = 480, span = 24;
let assets, failed, loading, scene;
const cache = new Map();
const masks = new WeakMap();
const guardedMasks = new WeakMap();
const debug = {draws:0, builds:0, hits:0, assets:null, active:[], rejected:{}};
window.buildingContact1159h = debug;

const sha = async bytes => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)), b=>b.toString(16).padStart(2,'0')).join('');
async function verified(route, bytes, digest) {
 const response = await fetch(route);
 if (!response.ok) throw Error('Building contact resource HTTP '+response.status);
 const payload = await response.arrayBuffer();
 if (payload.byteLength!==bytes || await sha(payload)!==digest) throw Error('Building contact resource integrity '+route);
 return payload;
}
async function load() {
 const t = performance.now();
 const refined=prepareRefinement();
 const raw=refined?null:await verified(materialsRoute,72351,'acfe91c0ec1d2fe17acc93e6b82190e946b05f88ef298756a64ad590c989cff5');
 const spec=refined?await refined:JSON.parse(new TextDecoder().decode(raw));
 const {route,bytes,sha256,size} = spec.texture;
 const image = await decodeApprovedPng(await verified(route,bytes,sha256));
 if (image.width!==size[0] || image.height!==size[1]) throw Error('Building contact atlas dimensions');
 const pieces = new Map();
 for(const piece of spec.pieces){
  const [x,y,w,h] = piece.rect, rgba = new Uint8ClampedArray(w*h*4);
  if(w!==span || h!==span || x<0 || y<0 || x+w>image.width || y+h>image.height) throw Error('Building contact piece bounds '+piece.id);
  for(let j=0;j<h;j++){
   const i=((y+j)*image.width+x)*4;
   rgba.set(image.data.subarray(i,i+w*4),j*w*4);
  }
  if(await sha(rgba)!==piece.rawSHA256) throw Error('Building contact texel integrity '+piece.id);
  pieces.set(piece.id,{...piece,rgba});
 }
 debug.assets={route,bytes,sha256,materialsBytes:raw?.byteLength??54062,pieces:pieces.size,prepareMilliseconds:performance.now()-t};
 return {spec,pieces};
}

let flyingPreparation, addonPreparation;
export function preloadNaturalContact(){
 addonPreparation??=prepareAddon().then(info=>{debug.addonAssets=info;},error=>{debug.addonError=error.message;console.error(error);});
 flyingPreparation??=prepareFlying().then(info=>{debug.flyingAssets=info;},error=>{debug.flyingError=error.message;console.error(error);});
 void prepareFixed()?.catch(error=>{if(!debug.fixedError){debug.fixedError=error.message;console.error(error);}});
 if(!loading&&!failed)loading=load().then(value=>{assets=value;return value;},error=>{
  failed=error.message;debug.error=failed;throw error;
 });
 return loading;
}
export function begin(world, frames, fogGeneration, visible) {
 void preloadNaturalContact()?.catch(error=>{if(!debug.log){debug.log=true;console.error(error);}});
 if(scene?.map!==world.mapData)cache.clear();
 scene={
  map:world.mapData,
  world,
  frames,
  camera:world.camera,
  fogGeneration,
  visible,
  shadow:null,
  seed:window.frontierPilotSeed??48271,
  sand:world.mapData.terrainTheme?.skin==='sand-sea-graybox-v1'
 };
 debug.active=[];
}
export function invalidate(map){if(scene?.map!==map)scene=null;}
export function originalShadow(map,{jobs,legacyJobs,density,ready}) {
 if(scene?.map===map)scene.shadow={jobs:[...legacyJobs,...jobs],density,ready};
}

function integerHash(a,b,seed){
 let h=Math.imul(a,0x9e3779b1)^Math.imul(b,0x85ebca6b)^Math.imul(seed,0xc2b2ae35);
 h=Math.imul(h^(h>>>16),0x7feb352d);
 return (h^(h>>>15))>>>0;
}
function solid(tile,z){
 return tile && !tile.grade && !tile.isRamp && !tile.rampDirection && !tile.rampSegment && (tile.elevation??0)*8===z;
}
function receiver(frames,map,x,y,z) {
 const ox=Math.floor(x/W)*W, oy=Math.floor(y/H)*H;
 const raster=frames.find(f=>f.origin[0]===ox&&f.origin[1]===oy)?.raster;
 if(!raster)return null;
 const i=(y-oy)*W+x-ox, id=raster.owners[i], tile=map.tiles[id];
 if(raster.parts[i] !== (z?2:1) || Math.abs(raster.depth[i]-(y+.5+2*z))>.001 ||
    !solid(tile,z) || tile.type==='rock' || tile.surface==='rock') return null;
 return {id,tile};
}
function materialAt(support,x,y,z,map,sand,sandBlend,frontierMaterial){
 if(!support)return null;
 if(!sand){
  const id=frontierMaterial?.(map,support.id,x,y,z);
  return [...assets.spec.selectors.frontier.dirt,'grass','rock'][id];
 }
 if(z)return assets.spec.selectors.sand.legalHighDeck;
 const blend=sandBlend?.(map,[[x,y]])[0];
 if(!blend)return assets.spec.selectors.sand.soil[support.tile.soil??0];
 const [w1,w2]=blend.weights, weights=[1-w1-w2,w1,w2];
 const i=weights.reduce((lead,w,k)=>w>weights[lead]?k:lead,0);
 return assets.spec.selectors.sand.soil[i];
}
function shadowAt(jobs,density,x,y,z){
 let maximum=0;
 for(const j of jobs){
  const u=x-j.x,v=y-j.y;
  if(j.z!==z || u<0 || v<0 || u>=j.w || v>=j.h)continue;
  let amount;
  if(j.legacy){
   const p=(Math.floor(v)*j.w+Math.floor(u))*4+3;
   amount=1-(1-j.legacy.contact[p]/255)*(1-j.legacy.cast[p]/255);
  }else{
   const w=j.w*density,left=Math.floor(u*density),top=Math.floor(v*density);
   // Sample the centre of this native texel when the accepted receiver uses 2× masks.
   const bias=Math.floor(density/2);
   amount=j.coverage[(top+bias)*w+left+bias];
  }
  if(amount>maximum)maximum=amount;
 }
 return maximum;
}

function imageMask(ownerImage){
 if(!ownerImage)return null;
 const previous=masks.get(ownerImage);
 if(previous)return previous;
 const canvas=document.createElement('canvas');
 canvas.width=ownerImage.naturalWidth;canvas.height=ownerImage.naturalHeight;
 const ctx=canvas.getContext('2d',{willReadFrequently:true});
 ctx.drawImage(ownerImage,0,0);
 const rgba=ctx.getImageData(0,0,canvas.width,canvas.height).data;
 masks.set(ownerImage,rgba);
 return rgba;
}

function protectedOwnerMask(image,density,allChannels=false,threshold=0){
 const previous=guardedMasks.get(image);
 if(previous?.density===density&&previous.allChannels===allChannels&&previous.threshold===threshold)return previous.data;
 const rgba=imageMask(image),w=image.naturalWidth,h=image.naturalHeight;
 const guarded=new Uint8Array(w*h);
 // One native pixel of filter support protects owner colour at fractional camera positions.
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const p=(y*w+x)*4;
  if(rgba[p]<=threshold&&!(allChannels&&(rgba[p+1]>threshold||rgba[p+2]>threshold)))continue;
  for(let b=Math.max(0,y-density);b<=Math.min(h-1,y+density);b++)
   guarded.fill(1,b*w+Math.max(0,x-density),b*w+Math.min(w,x+density+1));
 }
 guardedMasks.set(image,{density,allChannels,threshold,data:guarded});
 return guarded;
}

function affectedFrames(frames,left,top,right,bottom){
 return frames.filter(({origin:[x,y]})=>left<x+W&&right>x&&top<y+H&&bottom>y);
}
function reject(reason){
 debug.rejected[reason]=(debug.rejected[reason]??0)+1;
}
function build(slotData, {left,top,z,frames,jobs,density,bodyAt,unit,seed,sandBlend,frontierMaterial,extra}) {
 const {map,sand,visible} = scene;
 const stage=slotData,[width,height]=stage.frame.size,fixed=extra?.fixed===true;
 const mapName=sand?"sand":"frontier",spans=fixed?stage.spansByMap[mapName]:stage.spansXHalfOpen;
 const guards=[stage.guardXYWH,stage.attachmentGuardXYWH,...(fixed?stage.guardsByMap[mapName]:[])].filter(Boolean);
 const rows=Math.max(height+9,extra?.height??0), image=new Uint8ClampedArray(width*rows*4);
 const roots=new Array(width), samples=new Array(width);
 const materials={}, chosen=[];
 const ordinary=new Uint8ClampedArray(image.length),turn=new Uint8ClampedArray(image.length);
 const overlaps={left:0,right:0,corner:0}, cornerLayers=new Set();
 const readback=sessionStorage.getItem('contactRefinementFixture')==='true'?{left:[],right:[],corner:[]}:null;
 function bandAt(x,y,channel){
  return extra&&x>=0&&y>=0&&x<extra.width&&y<extra.height?extra.bands[(y*extra.width+x)*4+channel]:0;
 }
 const maskAt=(x,y,channel)=>fixed?bandAt(x,y,sand?0:1)>0:bandAt(x,y,channel)===255;
 function sourceOver(buffer,at,src,a){
  const sa=src[a+3]/255,da=buffer[at+3]/255,A=sa+da*(1-sa);
  if(!A)return;
  for(let k=0;k<3;k++)buffer[at+k]=Math.round((src[a+k]*sa+buffer[at+k]*da*(1-sa))/A);
  buffer[at+3]=Math.round(A*255);
 }
 const permitted=x=>spans.some(([start,end])=>x>=start&&x<end);
 function addonFalloff(x,y){
  const run=spans.find(([lo,hi])=>x>=lo&&x<hi);
  const foot=stage.footYByX[x];
  if(!run||!foot)return 0;
  const [lo,hi]=run;
  return Math.max(0,Math.min(1,(x-lo+.5)/3,(hi-x-.5)/3,(4.7-y+foot)/3));
 }
 const surface=(x,y)=>receiver(frames,map,left+x,top+y,z);
 const shown=(hit,x,y)=>hit && (!visible||visible(hit.id,left+x,top+y+z));
 const amount=(x,y)=>shadowAt(jobs,density,left+x,top+y,z);
 for(let x=0;x<width;x++){
  if(!permitted(x)||!stage.footYByX[x])continue;
  const y=stage.footYByX[x], root=surface(x,y+2);
  if(!shown(root,x,y+2))continue;
  const name=materialAt(root,left+x,top+y+2,z,map,sand,sandBlend,frontierMaterial);
  if(!name)continue;
  roots[x]=name;
  samples[x]=.65*amount(x,y)+.25*amount(x,y+1)+.10*amount(x,y+2);
 }
 let darkened=0,blockedDepth=0,blockedMaterial=0,blockedBody=0,blockedDoor=0,ownerRejected=0;
 const ax=left+stage.frame.anchor[0],ay=top+stage.frame.anchor[1]+z;
 const slots=fixed?stage.slotsByMap[mapName]:stage.slots;
 for(const {slot,edge,xy:[sx,sy],offsetFromGround:[dx,dy],required,layer,variant:prescribed} of slots){
  const isCorner=edge==='corner'||layer==='corner';
  if(!fixed&&!required&&!isCorner&&integerHash(ax,ay,seed)%(extra?.unit?8:5)===slot)continue;
  const slotError=Math.max(Math.abs(sx-stage.frame.anchor[0]-dx),Math.abs(sy-stage.frame.anchor[1]-dy));
  if((extra?.flying||extra?.addon)?slotError>0.000001:sx!==stage.frame.anchor[0]+dx||sy!==stage.frame.anchor[1]+dy)continue;
  const name=roots[sx];
  if(!name)continue;
  const variant=fixed?prescribed:integerHash(ax+slot,ay,seed)%(edge==='corner'?2:4);
  const piece=assets.pieces.get(name+'-'+edge+'-'+variant);
  if(!piece)continue;
  const [px,py]=piece.offset;
  chosen.push({id:piece.id,slot,x:ax+dx,y:ay-z+dy});
  for(let j=0;j<span;j++)for(let i=0;i<span;i++){
   const a=(j*span+i)*4,x=sx+px+i,y=sy+py+j;
   const band=fixed?gradedCoverage(bandAt(x,y,sand?0:1)):1;
   const fade=extra?.addon&&band?addonFalloff(x,y):1;
   const alpha=Math.round(piece.rgba[a+3]*(band*fade));
   if(!alpha||x<0||x>=width||y<0||y>=rows||roots[x]!==name){if(alpha&&x>=0&&x<width&&roots[x]&&roots[x]!==name)blockedMaterial++;continue;}
   const foot=stage.footYByX[x], d=y-foot;
   if(d < (extra?stage.dInclusive[0]:-unit.maxUp) || d > (extra?stage.dInclusive[1]:6))continue;
   if(guards.some(([gx,gy,w,h])=>x>=gx&&x<gx+w&&y>=gy&&y<gy+h)){blockedDoor++;continue;}
   const p=(y*width+x)*4;
   const {paint,alpha:own}=bodyAt(x,y);
   if(paint){ownerRejected++;continue;}
   if(own>=(extra?1:135)&&!maskAt(x,y,isCorner?1:0)){blockedBody++;continue;}
   const hit=surface(x,Math.max(y,foot+2));
   if(!shown(hit,x,Math.max(y,foot+2))){blockedDepth++;continue;}
   // Do not let the raised edge overpaint a better depth winner even at the upper pigment pixels.
   if(d<0&&!surface(x,y)){blockedDepth++;continue;}
   if(isCorner&&extra&&!fixed){
    sourceOver(turn,p,piece.rgba,a);cornerLayers.add(piece.id);
   }else if(alpha>ordinary[p+3]){
    ordinary.set(piece.rgba.subarray(a,a+4),p);
    ordinary[p+3]=alpha;
    if(fixed&&isCorner)cornerLayers.add(piece.id);
   }
  }
 }
 let pixels=0,fingerprint=2166136261;
 for(let p=0;p<image.length;p+=4){
  if(!ordinary[p+3]&&!turn[p+3])continue;
  const at=p/4,x=at%width,y=Math.floor(at/width),foot=stage.footYByX[x],d=y-foot,name=roots[x];
  if(ordinary[p+3])image.set(ordinary.subarray(p,p+4),p);
  if(turn[p+3])sourceOver(image,p,turn,p);
  if(bodyAt(x,y).alpha>=135&&extra){
   if(turn[p+3]&&maskAt(x,y,1)){overlaps.corner++;readback?.corner.push([left+x,top+y]);}
   if(ordinary[p+3]&&maskAt(x,y,0)){
    const group=spans.find(([start,end])=>x>=start&&x<end);
    if(group&&(!extra.unit||group[2]!==0)){const side=group[2]>0?'left':'right';overlaps[side]++;readback?.[side].push([left+x,top+y]);}
   }
  }
  const C=samples[x]*.5+(roots[x-1]===name?samples[x-1]:samples[x])*.25+
    (roots[x+1]===name?samples[x+1]:samples[x])*.25;
  const L=d<=0?Math.min(.36,.9*C-.012*d):.93*amount(x,y);
  for(let k=0;k<3;k++)image[p+k]=Math.round(image[p+k]*(1-L));
  if(L>0)darkened++;
  pixels++;
  for(let k=0;k<4;k++)fingerprint=Math.imul(fingerprint^image[p+k],16777619);
 }
 for(const piece of chosen){const family=piece.id.split('-')[0];materials[family]=(materials[family]??0)+1;}
 const proof={pixels,darkened,blockedDepth,blockedMaterial,blockedBody,blockedDoor,ownerRejected,overlaps,...(readback?{readback}:{}),cornerLayers:[...cornerLayers],materials,chosen,hash:fingerprint>>>0};
 if(!pixels)return {canvas:null,proof};
 const canvas=document.createElement('canvas');
 canvas.width=width;canvas.height=rows;
 canvas.getContext('2d').putImageData(new ImageData(image,width,rows),0,0);
 return {canvas,proof};
}

export function draw(ctx,building,stageName,frame) {
 if(!assets||!scene||!scene.shadow||!scene.frames.length||building.hp<=0||
    building.flight&&building.flight.phase!=='grounded')return;
 if(!scene.shadow.ready&&(building.type!=='base'||!scene.shadow.jobs.some(job=>job.id===building.id&&job.legacy)))return;
 const flying=flyingStage(building.type,stageName);
 const addon=addonStage(building.type,stageName);
 const fixed=fixedStage(building.type,stageName)??flying??addon;
 if(fixed&&!fixedInstanceEligible(building,Boolean(flying||addon)))return;
 const extra=commandCenterStage(building.type,stageName)??extraStage(building.type,stageName)??fixed;
 const unit=extra?.unit??assets.spec.units[building.type];
 const stage=extra?.natural??unit?.stages[stageName];
 if(!stage)return;
 const {screenLeft,screenTop,referenceLeft,referenceTop,translateX=0,translateY=0,body,ownerImage,route,maskRoute,density,sandBlend,frontierMaterial}=frame;
 const atDensity=path=>density===1?path:path.replace('/1x/','/2x/').replace('-1x.webp','-2x.webp');
 const ideal=stage.frame.size;
 const source=fixed?(density===1?stage.frame:stage.two):null;
 const routeOf=value=>typeof value==="string"?value:value?.url??value?.route;
 const accepted=fixed?source&&routeOf(route)===source.route&&routeOf(maskRoute)===source.mask&&body?.width===source.size[0]&&
   ownerImage?.naturalHeight===source.size[1]&&body.alpha.length===source.size[0]*source.size[1]:
   [1,2].includes(density)&&route===atDensity(stage.frame.route)&&maskRoute===atDensity(stage.frame.mask)&&
   Math.abs(body.width-density*ideal[0])<=1&&Math.abs(ownerImage.naturalHeight-density*ideal[1])<=1;
 if(!accepted||ownerImage.naturalWidth!==body.width){reject(fixed?'fixed-frame':'frame');return;}
 const ownerMask=imageMask(ownerImage),protectedPaint=extra?protectedOwnerMask(ownerImage,density,Boolean(fixed),fixed&&building.type==="bunker"?1:0):null;
 if(!ownerMask)return;
 const {map,camera,shadow,fogGeneration}=scene;
 const relativeLeft=fixed?screenLeft+source.anchor[0]/density-stage.frame.anchor[0]:referenceLeft;
 const relativeTop=fixed?screenTop+source.anchor[1]/density-stage.frame.anchor[1]:referenceTop;
 const left=Math.round(relativeLeft+camera.cameraX),top=Math.round(relativeTop+camera.cameraY);
 const supportingTile=addon?map.tiles[building.tileY*map.width+building.tileX]:null;
 const z=addon?(supportingTile?.elevation??0)*8:Math.round(building.y-top-stage.frame.anchor[1]);
 if(![0,32,64].includes(z)||addon&&!solid(supportingTile,z)||fixed&&!addon&&Math.abs(building.x-left-stage.frame.anchor[0])>1){reject(fixed?'fixed-anchor':'height');return;}
 const bodyLeft=screenLeft+camera.cameraX,bodyTop=screenTop+camera.cameraY;
 const bodyAt=(x,y)=>{
  const u=Math.floor((left+x+.5-bodyLeft)*density),v=Math.floor((top+y+.5-bodyTop)*density);
  if(u<0||v<0||u>=body.width||v>=ownerImage.naturalHeight)return {paint:false,alpha:0};
  const p=v*body.width+u;
  return {paint:protectedPaint?Boolean(protectedPaint[p]):ownerMask[p*4]>0,alpha:body.alpha[p]};
 };
 const right=left+stage.frame.size[0],bottom=top+Math.max(stage.frame.size[1]+9,extra?.height??0);
 const frames=affectedFrames(scene.frames,left,top,right,bottom);
 const jobs=shadow.jobs.filter(j=>j.z===z&&j.x<right&&j.x+j.w>left&&j.y<bottom&&j.y+j.h>top);
 const light=jobs.map(j=>[j.id,j.stage,j.x,j.y,j.z]).join(';');
 const key=[stageName,left,top,z,shadow.density,light,fogGeneration,scene.seed].join('/');
 let entry=cache.get(building.id);
 if(!entry||entry.key!==key||entry.ownerImage!==ownerImage||entry.extra!==extra||
    entry.rasters.length!==frames.length||entry.rasters.some((r,i)=>r!==frames[i].raster)){
  debug.builds++;
  const made=build(stage,{left,top,z,frames,jobs,density:shadow.density,bodyAt,unit,seed:scene.seed,sandBlend,frontierMaterial,extra});
  entry={key,ownerImage,extra,rasters:frames.map(f=>f.raster),...made};
  if(cache.size>=256&&!cache.has(building.id))cache.delete(cache.keys().next().value);
  cache.set(building.id,entry);
 }else debug.hits++;
 debug.active.push({id:building.id,type:building.type,stage:stageName,z,left,top,density,...entry.proof});
 if(entry.canvas){
  ctx.drawImage(entry.canvas,left-camera.cameraX-translateX,top-camera.cameraY-translateY);
  debug.draws++;
 }
}


function gradedCoverage(value){return value===217?.85:value===232?.91:value/255;}
function fixedInstanceEligible(building,flying){
 if(building.fogMemoryObservedAtSeconds!=null)return false;
 if(sessionStorage.getItem('contactRefinementFixture')==='true'&&window.qaFixedNaturalView===false&&(!window.qaShadowTargetId||window.qaShadowTargetId===building.id))return false;
 if(scene.world.editor?.isActive)return false;
 const registered=scene.fixedLive??=new Map(scene.world.buildings.map(b=>[b.id,b]));
 const live=registered.get(building.id);
 if(!live||live.hp<=0||live.type!==building.type)return false;
 if(flying&&(live.construction||live.flight&&live.flight.phase!=='grounded'))return false;
 if(building.type==='refinery'){
  return Boolean(building.resourceNodeId&&scene.world.resourceNodes?.some(r=>r.id===building.resourceNodeId&&r.type==='vespene-geyser'));
 }
 return true;
}

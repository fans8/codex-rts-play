import {prepareFlyingDeck,flyingDeckContact,atFlyingContact} from '/codex-rts-play/fronts/r10/2/building-contact-1159h/orbital-flying-v1/assets.mjs';
let flyingPreparation;
import {prepareFixedDeck,fixedDeckContact,atFixedContact} from '/codex-rts-play/fronts/r10/2/building-contact-1159h/orbital-fixed-v1/assets.mjs';
let fixedPreparation;
import {coverage} from '/codex-rts-play/fronts/r10/2/frontier-shadow-1603/ground-layer.mjs';
import {modeFor,extraStage,prepareRefinement} from '/codex-rts-play/fronts/r10/2/contact-refinement/assets.mjs';

import {sharedPrimary} from '/codex-rts-play/fronts/r10/2/contact-cc/shared-primary.mjs';
import {commandCenterStage} from '/codex-rts-play/fronts/r10/2/contact-cc/assets.mjs';

import {buildingPrimary} from '/codex-rts-play/fronts/r10/2/building-cast/current.mjs';

import {profiles} from '/codex-rts-play/fronts/r10/2/building-cast/profiles.mjs';
import {isDeckAddon,prepareDeckAddons,deckAddon} from '/codex-rts-play/fronts/r10/2/building-contact-1159h/orbital-addon-v1/assets.mjs';
export {isDeckAddon};
const ownedInlineShadows=new Set();
export const supersedesInlineAddonShadow=id=>ownedInlineShadows.has(id);
let addonPreparation;
const fixedBuildings = new Set([...profiles.fixedTargets,...profiles.flyingTargets]);
const registered = new Map();
const cache = new Map();
const proof = {draws:0,rebuilds:0,reused:0,active:[],contact:[]};
window.orbitalContactRefinement = proof;
let mapNow,merged;


export function registerNativeGeometry(pieces) {
 for(const piece of pieces) registered.set(piece.unit,piece.stages);
}

function buildSupport(scene,box,z) {
 const [x0,y0,x1,y1]=box;
 const faces=scene.faces(x0,y0,x1,y1);
 return (x,y)=>{
  const hit=scene.receiver(x+.5,y+.5,z);
  if(!hit.ok)return hit;
  for(const face of faces){
   if(face.vacuum&&face.row<hit.row)continue;
   let pos=false,neg=false;
   for(let i=0;i<4;i++){
    const a=face.points[i],b=face.points[(i+1)%4];
    const sign=(b.x-a.x)*(y+.5-a.y)-(b.y-a.y)*(x+.5-a.x);
    pos||=sign>0;neg||=sign<0;
    if(pos&&neg)break;
   }
   if((pos||neg)&&!(pos&&neg))return {ok:false,reason:'foreground-face'};
  }
  return hit;
 };
}

function inGuard(guard,x,y){
 return guard&&x>=guard[0]&&y>=guard[1]&&x<guard[0]+guard[2]&&y<guard[1]+guard[3];
}

function cachedAlpha(body,x,y) {
 const X=Math.floor((x+.5-body.left)*body.density),Y=Math.floor((y+.5-body.top)*body.density);
 return X>=0&&Y>=0&&X<body.width&&Y<body.height?body.alpha[Y*body.width+X]:0;
}

function smoothfall(distance,radius) {
 const t=Math.min(1,Math.max(0,distance/radius));
 return 1-t*t*(3-2*t);
}

function rawBase(stage,x,y) {
 const [lo,hi]=[stage.spansXHalfOpen[0][0],stage.spansXHalfOpen.at(-1)[1]];
 const sampleX=Math.max(lo,Math.min(hi-1,x-3));
 if(!stage.spansXHalfOpen.some(([start,end])=>sampleX>=start&&sampleX<end))return 0;
 const d=y-stage.footYByX[sampleX], shoulder=Math.max(lo-(x-3),x-3-(hi-1));
 if(d<0||d>=18||shoulder>=7)return 0;
 const cross=smoothfall(shoulder,7);
 const near=Math.round(47*smoothfall(d,5)*cross),projected=Math.round(31*smoothfall(d,18)*cross);
 return coverage(near,0,projected,[.9,.4]);
}

function writeCanvas(data,w,h){
 const canvas=document.createElement('canvas');
 canvas.width=w; canvas.height=h;
 canvas.getContext('2d').putImageData(new ImageData(data,w,h),0,0);
 return canvas;
}

function prepare(scene,stage,located,extra) {
 const {left,top,z,body}=located;
 const [width,height]=stage.frame.size;
 const ow=Math.max(width+16,(extra?.width??0)+5),oh=Math.max(height+26,extra?.height??0);
 const lengths=ow*oh;
 const dark=new Uint8ClampedArray(lengths*4),wear=new Uint8ClampedArray(lengths*4),unlit=new Uint8ClampedArray(lengths*4),amounts=new Uint8ClampedArray(lengths);
 const allowed=buildSupport(scene,[left-8,top,left+ow,top+oh],z);
 const roots=new Map();
 const guards=[stage.guardXYWH,stage.attachmentGuardXYWH];
 const weight={base:0,short:0,both:0,visible:0,wear:0,tintedWear:0,bodyRejected:0,gateRejected:0,invalid:{}};
 for(let y=0;y<oh;y++)for(let x=0;x<ow;x++){
  const ax=x-5;
  const base=rawBase(stage,ax,y),activeExtra=ax>=0&&ax<extra?.width&&y<extra?.height;
  const at=activeExtra?(y*extra.width+ax)*4:-1;
  const short=at<0?0:extra.bands[at+2]/255;
  const alpha=at<0?0:extra.wear?.[at+3]??0;
  if(!base&&!short&&!alpha)continue;
  if(guards.some(guard=>inGuard(guard,ax,y))){weight.gateRejected++;continue;}
  if(cachedAlpha(body,left+ax,top+y)>0){weight.bodyRejected++;continue;}
  const hit=allowed(left+ax,top+y);
  if(!hit.ok){weight.invalid[hit.reason]=(weight.invalid[hit.reason]??0)+1;continue;}
  const ux=Math.max(0,Math.min(width-1,ax)),foot=stage.footYByX[ux];
  if(!foot)continue;
  if(!roots.has(ux))roots.set(ux,allowed(left+ux,top+foot+1).ok);
  if(!roots.get(ux))continue;
  const i=y*ow+x,amount=Math.round(255*Math.max(base,short));
  if(amount){
   amounts[i]=amount;dark[4*i+3]=amount;weight.visible++;
   if(base)weight.base++;
   if(short)weight.short++;
   if(base&&short)weight.both++;
  }
  if(alpha){wear[4*i+3]=alpha;unlit.set(extra.wear.subarray(at,at+4),4*i);weight.wear++;}
 }
 for(let i=0;i<lengths;i++){
  const alpha=wear[4*i+3];
  if(!alpha)continue;
  const x=i%ow-5,y=Math.floor(i/ow),a=(y*extra.width+x)*4;
  const amount=amounts[i]/255;
  for(let k=0;k<3;k++)wear[4*i+k]=Math.round(extra.wear[a+k]*(1-amount));
  if(amount)weight.tintedWear++;
 }
 return {left:left-5,top,w:ow,h:oh,amounts,unlit,shadow:weight.visible?writeCanvas(dark,ow,oh):null,
  wear:weight.wear?writeCanvas(wear,ow,oh):null,weight};
}

function prepareShared(scene,stage,located,extra,primary,attachment,local){
 const {z,body}=located;
 const left=Math.min(located.left-5,primary.x),top=Math.min(located.top,primary.y);
 const right=Math.max(located.left+201,primary.x+primary.width);
 const bottom=Math.max(located.top+176,primary.y+primary.height);
 const w=right-left,h=bottom-top;
 const dark=new Uint8ClampedArray(w*h*4),wear=new Uint8ClampedArray(w*h*4),unlit=new Uint8ClampedArray(w*h*4);
 const amounts=new Uint8ClampedArray(w*h);
 const allowed=buildSupport(scene,[left,top,right,bottom],z),roots=new Map();
 const reportSamples=window.ccContactFixture==="true"?[]:null;
 const weight={base:0,short:0,both:0,visible:0,wear:0,tintedWear:0,bodyRejected:0,gateRejected:0,invalid:{},
  right:{start:164,accepted:0}, primary:{profileId:primary.profileId,rawSha256:primary.rawSha256,alphaSha256:primary.alphaSha256,
   x:primary.x,y:primary.y,z,size:[primary.width,primary.height],offset:primary.offsetFromGround,weight:primary.weight,
   accepted:0,bodyRejected:0,doorRejected:0,attachmentRejected:0,invalid:{},...(reportSamples?{samples:reportSamples}:{})}};
 const count=(bucket,key)=>{bucket[key]=(bucket[key]??0)+1;};
 for(let y=top;y<bottom;y++)for(let x=left;x<right;x++){
  const ax=x-located.left,ay=y-located.top,px=x-primary.x,py=y-primary.y;
  const alpha=px>=0&&px<primary.width&&py>=0&&py<primary.height?primary.alpha[py*primary.width+px]*primary.weight:0;
  const allowLocal=local&&ax>=0&&ax<extra.width&&ay>=0&&ay<extra.height&&!inGuard(stage.attachmentGuardXYWH,ax,ay);
  const at=allowLocal?(ay*extra.width+ax)*4:-1;
  let short=at<0?0:extra.bands[at+2],wearAlpha=at<0?0:extra.wear[at+3];
  if(!alpha&&!short&&!wearAlpha)continue;
  if(inGuard(stage.guardXYWH,ax,ay)){
   weight.gateRejected++;if(alpha)weight.primary.doorRejected++;
   continue;
  }
  if(cachedAlpha(body,x,y)>0){
   weight.bodyRejected++;if(alpha)weight.primary.bodyRejected++;
   continue;
  }
  if(attachment&&(attachment.body?cachedAlpha(attachment.body,x,y)>0:ax>=164)){
   if(alpha)weight.primary.attachmentRejected++;
   continue;
  }
  const hit=allowed(x,y);
  if(!hit.ok){
   count(weight.invalid,hit.reason);
   if(alpha)count(weight.primary.invalid,hit.reason);
   continue;
  }
  if(short||wearAlpha){
   const foot=stage.footYByX[ax];
   if(!roots.has(ax))roots.set(ax,Boolean(foot&&allowed(x,located.top+foot+1).ok));
   if(!roots.get(ax)){short=0;wearAlpha=0;}
  }
  const amount=Math.max(alpha,short),p=(y-top)*w+x-left;
  if(amount){
   amounts[p]=amount;dark[p*4+3]=amount;weight.visible++;
   if(short)weight.short++;
   if(short&&alpha)weight.both++;
   if(alpha){
    weight.base++;weight.primary.accepted++;
    if(ax>=164)weight.right.accepted++;
    reportSamples?.push([px,py,alpha,amount,hit.tileX,hit.row,hit.depth,hit.receiverSurface]);
   }
  }
  if(wearAlpha){
   unlit.set(extra.wear.subarray(at,at+4),p*4);
   wear[p*4+3]=wearAlpha;
   for(let c=0;c<3;c++)wear[p*4+c]=Math.round(extra.wear[at+c]*(1-amount/255));
   weight.wear++;if(amount)weight.tintedWear++;
  }
 }
 return {left,top,w,h,amounts,unlit,shadow:weight.visible?writeCanvas(dark,w,h):null,
  wear:weight.wear?writeCanvas(wear,w,h):null,weight};
}

function prepareBuilding(scene,located,localStage,extra,cast,addonPolicy,fixed){
 const {z,body}=located,d=cast.density;
 const [localWidth,localHeight]=(fixed?.extra.stage??localStage)?.frame.size??[0,0];
 const localLeft=fixed?.left??located.left,localTop=fixed?.top??located.top;
 const useBounds=Boolean(fixed||localStage);
 const left=Math.min(cast.x,useBounds?localLeft-5:cast.x),top=Math.min(cast.y,useBounds?localTop:cast.y);
 const right=Math.max(cast.x+cast.width/d,useBounds?localLeft+localWidth+11:cast.x);
 const bottom=Math.max(cast.y+cast.height/d,useBounds?localTop+localHeight+26:cast.y);
 const w=right-left,h=bottom-top,W=w*d,H=h*d;
 const amounts=new Uint8ClampedArray(W*H),dark=new Uint8ClampedArray(W*H*4);
 const wear=new Uint8ClampedArray(W*H*4),unlit=new Uint8ClampedArray(W*H*4);
 const deck=buildSupport(scene,[left,top,right,bottom],z),root=new Map(),supported=new Map();
 const detail={type:cast.type,stage:cast.stage,key:cast.key,offset:cast.offset,density:d,weight:cast.weights,
  atlasRawSha256:cast.atlasRawSha256,rawSha256:cast.rawSha256,rawAlphaSha256:cast.rawAlphaSha256,
  origin:[cast.x,cast.y],size:[cast.width,cast.height],accepted:0,invalid:{},bodyExcluded:0,doorExcluded:0};
 if(cast.readback)void cast.readback.then(hash=>Object.assign(detail,hash));
 const weight={base:0,short:0,both:0,wear:0,visible:0,tintedWear:0,primary:detail};
 for(let py=0;py<H;py++)for(let px=0;px<W;px++){
  const x=left+px/d,y=top+py/d,p=py*W+px;
  const j=(y-cast.y)*d,i=(x-cast.x)*d;
  const primary=i>=0&&j>=0&&i<cast.width&&j<cast.height?cast.alpha[j*cast.width+i]:0;
  const ax=Math.floor(x-located.left),ay=Math.floor(y-located.top);
  const atlas=fixed?.extra??extra;
  const at=fixed?(fixed.feet?atFlyingContact(fixed,x,y):atFixedContact(fixed,x,y)):extra&&ax>=0&&ay>=0&&ax<extra.width&&ay<extra.height&&!inGuard(localStage.attachmentGuardXYWH,ax,ay)?
   (ay*extra.width+ax)*4:-1;
  let contact=at<0?0:atlas.bands[at+2]/255,wearAlpha=at<0?0:atlas.wear?.[at+3]??0;
  if(!primary&&!contact&&!wearAlpha)continue;
  if(addonPolicy&&(contact||wearAlpha)){
   const foot=localStage.footYByX[ax],d=ay-foot;
   const permitted=localStage.spansXHalfOpen.some(([a,b])=>ax>=a&&ax<b);
   if(!foot||!permitted||d<0||d>7||localStage.guardsXYWH.some(guard=>inGuard(guard,ax,ay))){
    contact=0;wearAlpha=0;
   }
  }
  if(!primary&&!contact&&!wearAlpha)continue;
  if(inGuard(localStage?.guardXYWH,ax,ay)){
   if(primary)detail.doorExcluded++;
   continue;
  }
  // Same source position as the original drawn body, including partially transparent texels.
  if(cachedAlpha(body,x+.5/d-.5,y+.5/d-.5)>0||addonPolicy?.hostBody&&cachedAlpha(addonPolicy.hostBody,x+.5/d-.5,y+.5/d-.5)>0){
   if(primary)detail.bodyExcluded++;
   continue;
  }
  const pixelX=Math.floor(x),pixelY=Math.floor(y),position=(pixelY-top)*w+pixelX-left;
  if(!supported.has(position))supported.set(position,deck(pixelX,pixelY));
  const hit=supported.get(position);
  if(!hit.ok){
   if(primary)detail.invalid[hit.reason]=(detail.invalid[hit.reason]??0)+1;
   continue;
  }
  if(contact||wearAlpha){
   const localX=fixed?Math.floor(x-fixed.left):ax;
   const foot=fixed?.feet?.[localX]??(fixed?.extra.stage??localStage).footYByX[localX];
   const footX=localLeft+localX,footY=localTop+foot+(fixed||addonPolicy?2:1);
   if(!root.has(localX))root.set(localX,Boolean(foot&&deck(footX,footY).ok&&(!fixed||scene.fixedDeck(footX+.5,footY+.5,z))));
   if(!root.get(localX)||fixed&&(!scene.fixedDeck(pixelX+.5,pixelY+.5,z)||
      cachedAlpha(fixed.mask,x+.5/d-.5,y+.5/d-.5)>0||
      fixed.attachment&&cachedAlpha(fixed.attachment,x+.5/d-.5,y+.5/d-.5)>0)){contact=0;wearAlpha=0;}
  }
  const amount=Math.round(255*Math.max(primary,contact));
  if(amount){amounts[p]=amount;dark[4*p+3]=amount;weight.visible++;}
  if(primary){detail.accepted++;weight.base++;}
  if(contact)weight.short++;
  if(primary&&contact)weight.both++;
  if(wearAlpha){
   unlit.set(atlas.wear.subarray(at,at+4),4*p);wear[4*p+3]=wearAlpha;
   for(let c=0;c<3;c++)wear[4*p+c]=Math.round(atlas.wear[at+c]*(1-amount/255));
   weight.wear++;if(amount)weight.tintedWear++;
  }
 }
 return {left,top,w,h,density:d,amounts,unlit,weight,
  shadow:weight.visible?writeCanvas(dark,W,H):null,wear:weight.wear?writeCanvas(wear,W,H):null};
}

function intersects(a,b){
 return a.left<b.left+b.w&&b.left<a.left+a.w&&a.top<b.top+b.h&&b.top<a.top+a.h;
}

function drawSet(ctx,camera,entries){
 const draw=(canvas,x,y,w,h)=>{
  if(canvas)ctx.drawImage(canvas,Math.round(x-camera.cameraX),Math.round(y-camera.cameraY),w,h);
 };
 if(!entries.some((a,i)=>entries.slice(0,i).some(b=>intersects(a,b)))){
  for(const a of entries){draw(a.shadow,a.left,a.top,a.w,a.h);draw(a.wear,a.left,a.top,a.w,a.h);}
  return;
 }
 if(!merged||entries.length!==merged.entries.length||entries.some((e,i)=>e!==merged.entries[i])){
  const left=Math.min(...entries.map(e=>e.left)),top=Math.min(...entries.map(e=>e.top));
  const w=Math.max(...entries.map(e=>e.left+e.w))-left,h=Math.max(...entries.map(e=>e.top+e.h))-top;
  const d=Math.max(...entries.map(e=>e.density??1)),W=w*d,H=h*d;
  const shadow=new Uint8ClampedArray(W*H*4),wear=new Uint8ClampedArray(W*H*4);
  for(const e of entries){
   const ox=(e.left-left)*d,oy=(e.top-top)*d,ed=e.density??1;
   for(let y=0;y<e.h*d;y++)for(let x=0;x<e.w*d;x++){
    const source=Math.floor(y*ed/d)*(e.w*ed)+Math.floor(x*ed/d),target=((y+oy)*W+x+ox)*4;
    shadow[target+3]=Math.max(e.amounts[source],shadow[target+3]);
    if(e.unlit[source*4+3]>wear[target+3])wear.set(e.unlit.subarray(4*source,4*source+4),target);
   }
  }
  for(let p=0;p<wear.length;p+=4)if(wear[p+3]){
   const transmission=1-shadow[p+3]/255;
   for(let k=0;k<3;k++)wear[p+k]=Math.round(wear[p+k]*transmission);
  }
  merged={entries:[...entries],left,top,w,h,shadow:writeCanvas(shadow,W,H),wear:writeCanvas(wear,W,H)};
 }
 draw(merged.shadow,merged.left,merged.top,merged.w,merged.h);
 draw(merged.wear,merged.left,merged.top,merged.w,merged.h);
}

export function drawGround(ctx,world,scene,buildings,describe){
 if(mapNow!==world.mapData){mapNow=world.mapData;cache.clear();merged=null;}
 proof.active=[];proof.contact=[];ownedInlineShadows.clear();
 flyingPreparation??=prepareFlyingDeck().then(info=>{proof.flyingAssets=info;},error=>{proof.flyingError=error.message;console.error(error);});
 fixedPreparation??=prepareFixedDeck().then(info=>{proof.fixedAssets=info;},error=>{proof.fixedError=error.message;console.error(error);});
 addonPreparation??=prepareDeckAddons().then(info=>{proof.addonAssets=info;},error=>{proof.addonError=error.message;console.error(error);});
 prepareRefinement(true)?.catch(error=>{if(!proof.assetError){proof.assetError=error.message;console.error(error);}});
 const mode=modeFor();

 const deck=world.camera,entries=[];
 if(window.ccContactFixture==="true")proof.addonReceiverReadback=queries=>queries.map(([x,y,z])=>{
  const result=buildSupport(scene,[x-1,y-1,x+2,y+2],z)(x,y);
  if(!result.ok&&result.reason==='deck')return {ok:false,reason:'not-same-height-deck'};
  return result;
 });
 const target=window.ccContactFixture==="true"?window.qaShadowTargetId:null;
 for(const b of buildings){
  const measured=target?b.id===target:b.type==='base';
  if(isDeckAddon(b.type)){
   if(b.hp<=0||b.construction||b.flight&&b.flight.phase!=='grounded'||b.fogMemoryObservedAtSeconds!=null||
      b.x<deck.cameraX-190||b.x>deck.cameraX+ctx.canvas.width+190||
      b.y<deck.cameraY-155||b.y>deck.cameraY+ctx.canvas.height+155)continue;
   const native=describe(b);if(!native)continue;
   const registered=deckAddon(b.type,native);if(!registered)continue;
   const {extra,pose}=registered;
   const cast=buildingPrimary(b,pose.z,scene.density);if(!cast)continue;
   ownedInlineShadows.add(b.id);
   if(mode==='A'&&measured)continue;
   const host=b.parentBuildingId?buildings.find(candidate=>candidate.id===b.parentBuildingId&&candidate.addonBuildingId===b.id&&candidate.hp>0&&
    (!candidate.flight||candidate.flight.phase==='grounded')):null;
   const hostBody=host?describe(host)?.body??null:null;
   const local=mode==='C'||!measured;
   const key=[pose.left,pose.top,pose.body.left,pose.body.top,pose.z,pose.body.density,world.mapData.terrainVersion,scene.generation,
    local,cast.key,cast.x,cast.y,cast.density,host?.id,hostBody?.left,hostBody?.top,hostBody?.density].join('/');
   let item=cache.get(b.id);
   if(!item||item.key!==key||item.extra!==extra||item.alpha!==pose.body.alpha||item.hostAlpha!==hostBody?.alpha){
    const rendered=prepareBuilding(scene,pose,extra.stage,local?extra:null,cast,{hostBody});
    item={key,extra,alpha:pose.body.alpha,hostAlpha:hostBody?.alpha,...rendered};
    if(cache.size>=256&&!cache.has(b.id))cache.delete(cache.keys().next().value);
    cache.set(b.id,item);proof.rebuilds++;
   }else proof.reused++;
   if(item.shadow||item.wear)entries.push(item);
   if(item.shadow)proof.draws++;
   proof.active.push({id:b.id,type:b.type,stage:pose.stage,x:pose.left,y:pose.top,z:pose.z,body:[pose.route,pose.mask,pose.body.density],...item.weight});
   if(item.wear)proof.contact.push({id:b.id,stage:pose.stage,pixels:item.weight.wear,tinted:item.weight.tintedWear});
   continue;
  }
  if(b.hp<=0||b.flight&&b.flight.phase!=='grounded'||(!registered.has(b.type)&&b.type!=='base'&&!fixedBuildings.has(b.type))||(mode==='A'&&measured))continue;
  if(b.x<deck.cameraX-200||b.x>deck.cameraX+ctx.canvas.width+200||
     b.y<deck.cameraY-160||b.y>deck.cameraY+ctx.canvas.height+160)continue;
  const located=describe(b);
  if(!located)continue;
  const cc=commandCenterStage(b.type,located.stage);
  const isTarget=b.type==='barracks'||b.type==='supply-depot'||fixedBuildings.has(b.type);
  const stage=cc?.natural??registered.get(b.type)?.[located.stage];
  const final=cc??extraStage(b.type,located.stage);
  const activeStage=final?.orbitalGeometry??stage;
  const addon=cc&&b.addonBuildingId?buildings.find(a=>a.id===b.addonBuildingId&&a.parentBuildingId===b.id&&a.hp>0):null;
  const attachment=addon?{id:addon.id,body:addon.type==='comsat-station'?describe(addon)?.body:null}:null;
  const cast=isTarget?buildingPrimary(b,located.z,scene.density):cc?sharedPrimary(b,located.z):null;
  if(isTarget&&!cast||!isTarget&&!stage)continue;
  const local=mode==='C'||!measured;
  const flying=flyingDeckContact(b,located);
  const child=flying&&b.addonBuildingId?buildings.find(a=>a.id===b.addonBuildingId&&a.parentBuildingId===b.id&&a.hp>0):null;
  const childBody=child?describe(child)?.body??null:null;
  const fixed=flying?{...flying,attachment:childBody}:fixedDeckContact(b,located);
  const key=[located.stage,located.left,located.top,located.z,located.body.density,world.mapData.terrainVersion,scene.generation,
   local,fixed?.left,fixed?.top,child?.id,childBody?.left,childBody?.top,cast?.key,cast?.stage,cast?.density,attachment?.id,attachment?.body?.left,attachment?.body?.top,attachment?.body?.density].join('/');
  let item=cache.get(b.id);
  if(!item||item.key!==key||item.extra!==final||item.fixed!==fixed?.extra||item.childAlpha!==childBody?.alpha||item.alpha!==located.body.alpha||item.addonAlpha!==attachment?.body?.alpha){
   const layer=isTarget?prepareBuilding(scene,located,activeStage??registered.get(b.type)?.['healthy-idle'],local?final:null,cast,undefined,local?fixed:null):
    cc?prepareShared(scene,activeStage,located,final,cast,attachment,local):prepare(scene,activeStage,located,local?final:null);
   item={key,extra:final,fixed:fixed?.extra,childAlpha:childBody?.alpha,type:b.type,alpha:located.body.alpha,addonAlpha:attachment?.body?.alpha,...layer};
   if(cache.size>=256&&!cache.has(b.id))cache.delete(cache.keys().next().value);
   cache.set(b.id,item);
   proof.rebuilds++;
  }else proof.reused++;
  if(item.shadow||item.wear)entries.push(item);
  if(item.shadow)proof.draws++;
  proof.active.push({id:b.id,type:b.type,stage:located.stage,x:located.left,y:located.top,z:located.z,
   fixed:fixed&&{left:fixed.left,top:fixed.top,route:fixed.route,mask:fixed.maskRoute,density:located.body.density},...item.weight});
  if(item.wear)proof.contact.push({id:b.id,stage:located.stage,pixels:item.weight.wear,tinted:item.weight.tintedWear});
 }

 drawSet(ctx,deck,entries);
}

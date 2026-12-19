import {terrainFetch as fetch,decodeLossless,mode,transfer} from '/codex-rts-play/fronts/r10/0/lossless/transport.mjs';
import {decodeApprovedPng} from '/codex-rts-play/fronts/r10/0/frontier-relief/straight-png.mjs';
import {geometricRuns} from './wide-ramp.mjs';

const native=(m,i)=>[i%m.width+Math.ceil(Math.floor(i/m.width)/2),Math.floor(Math.floor(i/m.width)/2)-i%m.width];
const toIndex=(m,a,b)=>{const y=a+b,x=a-Math.ceil(y/2);return x>=0&&x<m.width&&y>=0&&y<m.height?y*m.width+x:-1;};
const position=([a,b],z=0)=>[32+32*(a-b),16+16*(a+b),z];
const height=t=>(t?.elevation??0)*8;
const acceptsHeight=(family,z)=>family.id==='roller'?(z===32||z===64):z===family.height;
const heightLabel=family=>family.id==='roller'?'32 / 64 px':family.height+' px';
const key=(x,y)=>x+','+y;
const smooth=x=>{const t=Math.max(0,Math.min(1,x));return t*t*(3-2*t);};
let byFamily=new Map(),frames=new Map(),ground={},groundSwatches={};
const active=new WeakMap(),soils=new WeakMap();

export async function fetchCatalogue(){
 const [m,p]=await Promise.all([fetch('/sand-shared/catalogue.json'),fetch('/sand-shared/catalogue.bin')]);
 if(!m.ok||!p.ok)throw Error('沙海图元资料载入失败。');
 const [metadata,bytes]=await Promise.all([m.json(),p.arrayBuffer()]);
 const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),v=>v.toString(16).padStart(2,'0')).join('');
 if(bytes.byteLength!==metadata.packBytes||hash!==metadata.packSHA256)throw Error('沙海图元资料校验失败。');
 return {metadata,bytes};
}
export async function configureCatalogue({metadata,bytes,layers}){
 const decoded=new Map();
 await Promise.all(Object.entries(metadata.frames).map(async([id,frame])=>{
  const {offset,bytes:count}=metadata.packing[frame.sha];
  const layer=layers?layers.get(id):await decodeApprovedPng(bytes.slice(offset,offset+count));
  if(layer.width!==frame.size[0]||layer.height!==frame.size[1])throw Error('沙海物件图尺寸不符。');
  let image,thumbnail;
  if(typeof document!=='undefined'){
   image=document.createElement('canvas');image.width=layer.width;image.height=layer.height;
   image.getContext('2d').putImageData(new ImageData(layer.data,layer.width,layer.height),0,0);
   thumbnail=image.toDataURL('image/png');
  }
  decoded.set(id,{...frame,...layer,image,thumbnail});
 }));
 frames=decoded;
 byFamily=new Map(metadata.catalogue.map(f=>[f.id,f]));
 ground=Object.fromEntries(Object.entries(metadata.ground).map(([tag,entries])=>[tag,entries.map(({id,crop})=>({image:frames.get(id),crop}))]));
 if(typeof document!=='undefined')for(const [tag,[{image,crop}]] of Object.entries(ground)){
  const sample=document.createElement('canvas');sample.width=crop[2];sample.height=crop[3];
  sample.getContext('2d').drawImage(image.image,...crop,0,0,sample.width,sample.height);
  groundSwatches[tag]=sample.toDataURL('image/png');
 }
 return {metadata,layers:new Map([...decoded].map(([id,{width,height,data}])=>[id,{width,height,data}]))};
}

export const soilSwatch=tool=>groundSwatches[tool==='brown'?1:tool==='dry'?2:0];
export const labels=new Proxy({dirt:'底沙',brown:'压实沙',dry:'砾面'},{get:(target,id)=>target[id]??byFamily.get(id)?.label});
export function palette(){
 return [...byFamily.values()].map(f=>({id:f.id,label:f.label,group:f.group,height:f.height,heightLabel:heightLabel(f),facing:f.facing,
   variants:f.styles.map(id=>({id,thumbnail:frames.get(id).thumbnail}))}));
}

function crossing(poly,axis,edge,direction){
 const out=[];
 for(let i=0;i<poly.length;i++){
  const p=poly[i],q=poly[(i+1)%poly.length],a=direction*(p[axis]-edge),b=direction*(q[axis]-edge);
  if(a>=0)out.push(p);
  if((a>=0)!==(b>=0)){
   const t=a/(a-b);out.push(p.map((v,k)=>v+(q[k]-v)*t));
  }
 }
 return out;
}
function area(poly){return Math.abs(poly.reduce((n,[a,b],i)=>{
 const [c,d]=poly[(i+1)%poly.length];return n+a*d-b*c;
},0)*.5);}
export function footprintOffsets(f){
 if(!f.foot)return [[0,0]];
 const points=f.foot.map(p=>p.map((v,i)=>v+f.offsetInGrid[i]));
 const [a,b]=[0,1].map(i=>points.map(p=>p[i])),out=[];
 for(let y=Math.ceil(Math.min(...b)-.5);y<=Math.floor(Math.max(...b)+.5);y++)
  for(let x=Math.ceil(Math.min(...a)-.5);x<=Math.floor(Math.max(...a)+.5);x++){
   let clipped=points;
   for(const [axis,edge,dir] of [[0,x-.5,1],[0,x+.5,-1],[1,y-.5,1],[1,y+.5,-1]])clipped=crossing(clipped,axis,edge,dir);
   if(area(clipped)>=f.threshold)out.push([x,y]);
  }
 return out;
}
function hash(...xs){
 let n=2166136261;
 for(const ch of xs.join('/'))n=Math.imul(n^ch.charCodeAt(0),16777619);
 n^=n>>>16;n=Math.imul(n,0x7feb352d);n^=n>>>15;n=Math.imul(n,0x846ca68b);return (n^(n>>>16))>>>0;
}
function chosen(map,p,f){
 const r=hash(map?.width??0,map?.height??0,p.cell,p.id,p.kind)/4294967296;
 if(f.id==='rock'||f.id==='grass')return f.styles[r<.45?0:r<.78?1:2];
 return f.styles[Math.floor(r*f.styles.length)];
}
function describe(map,p){
 const family=byFamily.get(p.kind);if(!family||!acceptsHeight(family,p.z))return null;
 const ab=native(map,p.cell);
 const tiles=footprintOffsets(family).map(([a,b])=>toIndex(map,ab[0]+a,ab[1]+b));
 if(!tiles.length||!tiles.every(i=>map.tiles[i]&&!map.tiles[i].grade&&height(map.tiles[i])===p.z))return null;
 const style=p.variant??chosen(map,p,family);
 if(!family.styles.includes(style))return null;
 const anchor=position(ab.map((v,i)=>v+family.offsetInGrid[i]),p.z);
 return {...p,variant:style,tiles,anchor,family,solid:!!family.foot};
}
export function objects(map){
 const props=map.terrainTheme.props??[],slot=active.get(map);
 if(slot?.props===props&&slot.version===map.terrainVersion)return slot.rows;
 const rows=props.map(p=>describe(map,p)).filter(Boolean);
 active.set(map,{props,version:map.terrainVersion,rows});
 return rows;
}
export function normalizeProps(items){
 if(!Array.isArray(items)||items.length>192)throw Error('沙海物件表无效。');
 const ids=new Set();
 return items.map(p=>{
  const f=byFamily.get(p?.kind);
  const legacy=p?.variant===undefined&&['rock','grass','track','cargo','stop','roller'].includes(p?.kind)&&p?.facing==='SE';
  if(!p||!Number.isSafeInteger(p.id)||p.id<1||ids.has(p.id)||!Number.isSafeInteger(p.cell)||p.cell<0||p.cell>1048575||![0,32,64].includes(p.z)||
   !(legacy&&(p.kind!=='roller'||p.z===32)||f&&acceptsHeight(f,p.z)&&p.facing===f.facing&&f.styles.includes(p.variant)))throw Error('沙海物件编号、图元、朝向或格锚无效。');
  ids.add(p.id);
  return {id:p.id,kind:p.kind,cell:p.cell,z:p.z,facing:p.facing,...legacy?{}:{variant:p.variant}};
 });
}
function compatibleTrackEnd(map,a,b){
 const rail=a.kind==='track'?a:b.kind==='track'?b:null;
 const stop=a.kind==='stop'?a:b.kind==='stop'?b:null;
 if(!rail||!stop||rail.z!==stop.z||rail.facing!==stop.facing)return false;
 const [ra,rb]=native(map,rail.cell),[sa,sb]=native(map,stop.cell);
 return rb===sb&&ra===sa-1;
}
export function checkObjects(map){
 const used=new Map(),nativeObjects=new Set(objects(map).map(o=>o.id)),reserved=rampFootprint(map);
 for(const p of map.terrainTheme.props??[]){
  if(!map.tiles[p.cell])throw Error('沙海物件格锚越出地图。');
  if(p.variant!==undefined&&!nativeObjects.has(p.id))throw Error('沙海物件缺少指定高程的完整支撑。');
 }
 for(const p of objects(map)){
  for(const i of p.tiles){
   if(p.variant!==undefined&&reserved.has(i))throw Error('沙海物件占用坡面或坡口保留格。');
   const others=used.get(i)??[];
   if(others.some(q=>!compatibleTrackEnd(map,p,q)))throw Error('沙海物件占地重叠。');
   used.set(i,[...others,p]);
  }
 }
}
function rampFootprint(map){
 const ids=new Set();
 for(const {stamp,across,down,rows,width} of geometricRuns(map.terrainTheme)){
  for(let along=-1;along<=rows;along++)for(let lane=0;lane<width;lane++)
   ids.add(toIndex(map,stamp.a-down[0]*along+across[0]*lane,stamp.b-down[1]*along+across[1]*lane));
 }
 return ids;
}
export function occupiedForRamp(map,occupied){
 const result=new Set(occupied);
 for(const p of objects(map))for(const i of p.tiles)result.add(key(i%map.width,Math.floor(i/map.width)));
 return result;
}
export function updateObject(map,request,id,occupied,selection='auto'){
 const props=map.terrainTheme.props??[];
 if(request==='prop-remove'){
  const p=props.find(o=>o.cell===id)??objects(map).find(o=>o.tiles.includes(id));
  return p?{props:props.filter(q=>q.id!==p.id),cells:p.tiles??[p.cell]}:{error:'此处没有沙海物件。'};
 }
 const kind=request.slice(5),family=byFamily.get(kind),tile=map.tiles[id];
 if(!family||!tile||tile.grade||!acceptsHeight(family,height(tile)))return {error:family?'该物件需要 '+heightLabel(family)+' 的平面支撑。':'未审核的沙海物件。'};
 const p={id:Math.max(0,...props.map(q=>q.id))+1,kind,cell:id,z:height(tile),facing:family.facing};
 p.variant=selection==='auto'?chosen(map,p,family):selection;
 const actual=describe(map,p);
 if(!actual)return {error:'物件占地必须处于同高的可用平面。'};
 const reserved=rampFootprint(map);
 if(actual.tiles.some(i=>reserved.has(i)))return {error:'请避开坡面、坡顶和坡脚的保留格。'};
 const current=objects(map);
 if(actual.tiles.some(i=>current.some(q=>q.tiles.includes(i)&&!compatibleTrackEnd(map,actual,q))||
   occupied.has(key(i%map.width,Math.floor(i/map.width)))))
  return {error:'该位置已有单位、建筑、资源或沙海物件。'};
 return {props:[...props,p],cells:actual.tiles,preview:actual};
}

function phaseHash(a,b,tag){
 let n=Math.imul(a,0x9e3779b1)^Math.imul(b,0x85ebca6b)^Math.imul(tag,0xc2b2ae35);
 n=Math.imul(n^(n>>>16),0x7feb352d);return (n^(n>>>15))>>>0;
}
function sample(tag,x,y){
 const pool=ground[tag];
 if(!pool)return null;
 const stepX=24,stepY=14,xx=(x+.5)/stepX,yy=(y+.5)/stepY;
 const gx=Math.floor(xx),gy=Math.floor(yy),u=smooth(xx-gx),v=smooth(yy-gy);
 const weights=[(1-u)*(1-v),u*(1-v),(1-u)*v,u*v],out=[0,0,0,0];
 for(let k=0;k<4;k++){
  if(weights[k]<.001)continue;
  const a=gx+(k&1),b=gy+(k>>1),h=phaseHash(a,b,tag);
  const {image,crop:[left,top,w,hg]}=pool[h%pool.length];
  const px=left+Math.max(0,Math.min(w-1,x-a*stepX+stepX)),py=top+Math.max(0,Math.min(hg-1,y-b*stepY+stepY)),at=(py*image.width+px)*4;
  const alpha=image.data[at+3]/255*weights[k];
  for(let c=0;c<3;c++)out[c]+=image.data[at+c]*alpha;
  out[3]+=alpha;
 }
 return out;
}
function soilAt(map,a,b){
 const tile=map.tiles[toIndex(map,a,b)];
 return tile&&!tile.grade&&height(tile)===0?tile.soil??0:-1;
}
function receiveTags(map,id){
 let cache=soils.get(map);
 if(cache?.version!==map.terrainVersion){
  cache={version:map.terrainVersion,tags:new Map()};
  soils.set(map,cache);
 }
 if(!cache.tags.has(id)){
  const [a,b]=native(map,id),tags=[];
  for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++)tags.push(soilAt(map,a+i,b+j));
  const used=new Set(tags.filter(tag=>tag>=0)),tag=used.size===1?[...used][0]:null;
  cache.tags.set(id,used.size===0||tag===0?null:{a,b,tags,tag});
 }
 return cache.tags.get(id);
}
function noise(x,y,sx,sy,seed){
 const a=Math.floor(x/sx),b=Math.floor(y/sy),u=smooth(x/sx-a),v=smooth(y/sy-b);
 const n=(i,j)=>(phaseHash(i,j,seed)&1023)/1023-.5;
 return ((1-u)*n(a,b)+u*n(a+1,b))*(1-v)+((1-u)*n(a,b+1)+u*n(a+1,b+1))*v;
}
function displacement(x,y,seed){
 // Like Frontier, phase three different world-space scales along the boundary.
 return 14*noise(x,y,47,31,seed)+7*noise(x,y,13,8,seed+5)+
        4*noise(x,y,4,3,seed+7)+2*((phaseHash(x,y,seed+19)&1023)/1023-.5);
}
const axis=coord=>{
 const center=Math.floor(coord+.5),delta=coord-center;
 return [center,center+Math.sign(delta),smooth((Math.abs(delta)-.20)/.60)];
};
function materialWeights(map,id,x,y){
 const adjacent=receiveTags(map,id);
 if(!adjacent)return null;
 const {a,b,tags,tag}=adjacent;
 if(tag!==null)return [+(tag===1),+(tag===2)];
 const dx=displacement(x,y,31),dy=.64*displacement(x,y,71);
 const screenX=x+.5-32+dx,screenY=y+.5-16+dy;
 const [a0,a1,wa]=axis(screenX/64+screenY/32);
 const [b0,b1,wb]=axis(screenY/32-screenX/64),out=[0,0,0];
 const add=(u,v,w)=>{
  if(!w)return;
  const material=Math.abs(u-a)<=1&&Math.abs(v-b)<=1
   ?tags[(v-b+1)*3+u-a+1]:soilAt(map,u,v);
  if(material>=0)out[material]+=w;
 };
 add(a0,b0,(1-wa)*(1-wb));add(a1,b0,wa*(1-wb));add(a0,b1,(1-wa)*wb);add(a1,b1,wa*wb);
 const sum=out[0]+out[1]+out[2];
 return sum>0?[out[1]/sum,out[2]/sum]:null;
}
export function soilBoundarySignature(map,origin,width,height){
 // A neighbor can color a ground receiver even when its diamond misses this chunk.
 const [x,y]=origin,minY=Math.max(0,Math.floor((y-58)/16)),maxY=Math.min(map.height,Math.ceil((y+height+58)/16));
 const minX=Math.max(0,Math.floor((x-112)/64)),maxX=Math.min(map.width,Math.ceil((x+width+80)/64));
 const tags=[];
 for(let row=minY;row<maxY;row++)for(let col=minX;col<maxX;col++){
  const t=map.tiles[row*map.width+col];
  tags.push(t.grade||(t.elevation??0)>0?3:t.soil??0);
 }
 return tags.join('');
}
export function paintSoil(data,p,map,id,x,y){
 const weights=materialWeights(map,id,x,y);if(!weights)return;
 const weighted=[0,0,0],top=weights.map((w,i)=>w>.001?sample(i+1,x,y):null);
 let opacity=0;
 for(let i=0;i<2;i++){
  if(!top[i])continue;
  opacity+=top[i][3]*weights[i];
  for(let k=0;k<3;k++)weighted[k]+=top[i][k]*weights[i];
 }
 for(let k=0;k<3;k++)data[p+k]=Math.round(data[p+k]*(1-opacity)+weighted[k]);
}
export function inspectBlend(map,points){
 return points.map(([x,y])=>{
  const a=Math.round((x+.5-32)/64+(y+.5-16)/32),b=Math.round((y+.5-16)/32-(x+.5-32)/64);
  const id=toIndex(map,a,b);
  return {x,y,weights:id<0?[0,0]:materialWeights(map,id,x,y)??[0,0],tag:map.tiles[id]?.soil??0};
 });
}

function overlayParts(map,[ox,oy],width,height){
 return objects(map).flatMap(obj=>{
  const {family,anchor:[x,y,z]}=obj;
  return [family.flat?obj.variant:null,family.shadow??null].flatMap(id=>{
   if(!id)return [];
   const im=frames.get(id),left=Math.round(x+im.offset[0]),top=Math.round(y-z+im.offset[1]);
   return left<ox+width&&top<oy+height&&left+im.width>ox&&top+im.height>oy?[{im,left,top,z}]:[];
  });
 });
}
export function overlaySignature(map,origin){
 return overlayParts(map,origin,640,480).map(o=>[o.im.sha,o.left,o.top,o.z]);
}
export function paintFlat(out,map,[ox,oy]){
 const {data,depth,owners,parts}=out;
 for(const {im,left,top,z} of overlayParts(map,[ox,oy],640,480)){
  for(let y=Math.max(oy,top);y<Math.min(oy+480,top+im.height);y++)
   for(let x=Math.max(ox,left);x<Math.min(ox+640,left+im.width);x++){
    const n=(y-oy)*640+x-ox,k=((y-top)*im.width+x-left)*4,a=im.data[k+3]/255;
    if(!a||owners[n]<0||map.tiles[owners[n]]?.grade||parts[n]!==1&&parts[n]!==2||Math.abs((depth[n]-y-.5)/2-z)>.08)continue;
    for(let c=0;c<3;c++)data[n*4+c]=Math.round(data[n*4+c]*(1-a)+im.data[k+c]*a);
   }
 }
}
const bodyMasks=new WeakMap();
function bodyWithTerrain(map,p,im,readTerrain){
 let cache=bodyMasks.get(map);
 if(cache?.version!==map.terrainVersion){
  cache={version:map.terrainVersion,images:new Map(),chunks:new Map()};bodyMasks.set(map,cache);
 }
 if(cache.images.has(p.id))return cache.images.get(p.id).image;
 const [x,y,z]=p.anchor,left=Math.round(x+im.offset[0]),top=Math.round(y-z+im.offset[1]);
 const foot=p.family.foot?.map(([a,b])=>[x+32*(a-b),y+16*(a+b)]);
 const nearestGround=(wx)=>{
  if(!foot)return y;
  const hits=[];
  for(let i=0;i<foot.length;i++){
   const [a,b]=foot[i],[c,d]=foot[(i+1)%foot.length];
   if(wx<Math.min(a,c)||wx>Math.max(a,c))continue;
   hits.push(a===c?Math.max(b,d):b+(d-b)*(wx-a)/(c-a));
  }
  return hits.length?Math.max(...hits):y;
 };
 let data,hidden=0,supported=0;
 for(let u=0;u<im.width;u++){
  const wx=left+u,footY=nearestGround(wx+.5);
  for(let v=0;v<im.height;v++){
   const k=(v*im.width+u)*4+3;
   if(!im.data[k])continue;
   supported++;
   const wy=top+v,origin=[Math.floor(wx/640)*640,Math.floor(wy/480)*480],id=origin.join(',');
   if(!cache.chunks.has(id))cache.chunks.set(id,readTerrain(map,origin).result);
   const surface=cache.chunks.get(id),t=(wy-origin[1])*640+wx-origin[0];
   if(surface.parts[t]>=2&&surface.depth[t]>wy+.5+2*z+.8&&surface.depth[t]>2*footY-wy-.5+.8){
    data??=new Uint8ClampedArray(im.data);
    data[k]=0;hidden++;continue;
   }
   if(p.kind==='grass'&&surface.parts[t]===1&&Math.abs(wx-x)<18&&wy>=y-4&&wy<=y+8){
    const falloff=Math.max(0,1-Math.abs(wy-y-1)/8)*(1-im.data[k]/510)*.47;
    if(falloff<.05)continue;
    data??=new Uint8ClampedArray(im.data);
    for(let c=0;c<3;c++)data[k-3+c]=Math.round(im.data[k-3+c]*(1-falloff)+surface.data[t*4+c]*falloff);
   }
  }
 }
 let image=im.image;
 if(data){
  image=document.createElement('canvas');image.width=im.width;image.height=im.height;
  image.getContext('2d').putImageData(new ImageData(data,im.width,im.height),0,0);
 }
 cache.images.set(p.id,{image,hidden,supported});return image;
}
export function visibleBodyCounts(map){
 const value=bodyMasks.get(map);return value?.version===map.terrainVersion?[...value.images].map(([id,{hidden,supported}])=>({id,hidden,supported})):[];
}
export function drawBodies(queue,ctx,map,camera,viewW,viewH,visible,sort,entry,readTerrain){
 for(const p of objects(map)){
  if(p.family.flat)continue;
  const im=frames.get(p.variant),[x,y,z]=p.anchor;
  const left=Math.round(x+im.offset[0]-camera.cameraX),top=Math.round(y-z+im.offset[1]-camera.cameraY);
  if(left>=viewW||left+im.width<=0||top>=viewH||top+im.height<=0||!visible(x,y))continue;
  const footprintTiles=p.tiles.map(i=>({tileX:i%map.width,tileY:Math.floor(i/map.width)}));
  const sortKey=sort({id:'sand-prop:'+p.id,footprintTiles,fallbackX:x,fallbackY:y-z,mapData:map,occlusionMode:p.solid?'structure':'ground-surface'});
  queue.push(entry({sortKey,renderLegacy:()=>ctx.drawImage(bodyWithTerrain(map,p,im,readTerrain),left,top)}));
 }
}
export function drawPreview(ctx,p,[cx,cy]){
 if(!p)return;
 const im=frames.get(p.variant),[x,y,z]=p.anchor;
 ctx.save();ctx.globalAlpha=.65;ctx.drawImage(im.image,Math.round(x+im.offset[0]-cx),Math.round(y-z+im.offset[1]-cy));ctx.restore();
}

const solidPolygons=new WeakMap();
function solidAreas(map){
 const rows=objects(map),former=solidPolygons.get(map);
 if(former?.rows===rows)return former.areas;
 const areas=rows.filter(p=>p.solid).map(p=>{
  const [a,b]=worldAB(p.anchor[0],p.anchor[1]);
  const polygon=p.family.foot.map(([x,y])=>[x+a,y+b]);
  return {polygon,z:p.z,min:polygon.reduce(([x,y],[i,j])=>[Math.min(x,i),Math.min(y,j)],[Infinity,Infinity]),
   max:polygon.reduce(([x,y],[i,j])=>[Math.max(x,i),Math.max(y,j)],[-Infinity,-Infinity])};
 });
 solidPolygons.set(map,{rows,areas});return areas;
}
const worldAB=(x,y)=>[(x-32)/64+(y-16)/32,(y-16)/32-(x-32)/64];
function insideFoot([x,y],polygon){
 let inside=false;
 for(let j=polygon.length-1,i=0;i<polygon.length;j=i++){
  const [a,b]=polygon[i],[c,d]=polygon[j];
  if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)inside=!inside;
 }
 return inside;
}
function surfaceAt(map,[a,b]){
 const tile=map.tiles[toIndex(map,Math.round(a),Math.round(b))];
 return tile&&!tile.grade?height(tile):null;
}
export function blocksSolidPoint(map,x,y){
 if(map.terrainTheme?.skin!=='sand-sea-graybox-v1')return false;
 const areas=solidAreas(map);if(!areas.length)return false;
 const p=worldAB(x,y),[a,b]=p;
 return areas.some(({min,max,z,polygon})=>a>=min[0]&&a<=max[0]&&b>=min[1]&&b<=max[1]&&
  surfaceAt(map,p)===z&&insideFoot(p,polygon));
}
export function blocksSolidSegment(map,from,to){
 if(map.terrainTheme?.skin!=='sand-sea-graybox-v1')return false;
 const areas=solidAreas(map);if(!areas.length)return false;
 const start=worldAB(from.x,from.y),end=worldAB(to.x,to.y),[a,b]=start,[c,d]=end,dx=c-a,dy=d-b;
 for(const {polygon,z,min,max} of areas){
  if(Math.max(a,c)<min[0]||Math.min(a,c)>max[0]||Math.max(b,d)<min[1]||Math.min(b,d)>max[1])continue;
  if(insideFoot(start,polygon)&&!insideFoot(end,polygon))continue;
  const stops=[0,1];
  for(let i=0;i<polygon.length;i++){
   const [x,y]=polygon[i],[p,q]=polygon[(i+1)%polygon.length],ex=p-x,ey=q-y,det=dx*ey-dy*ex;
   if(Math.abs(det)<1e-7)continue;
   const ux=x-a,uy=y-b,t=(ux*ey-uy*ex)/det,u=(ux*dy-uy*dx)/det;
   if(t>0&&t<1&&u>=0&&u<=1)stops.push(t);
  }
  stops.sort((a,b)=>a-b);
  for(let i=1;i<stops.length;i++){
   const t=(stops[i-1]+stops[i])*.5,pos=[a+t*dx,b+t*dy];
   if(!insideFoot(pos,polygon))continue;
   if(surfaceAt(map,pos)===z)return true;
  }
 }
 return false;
}

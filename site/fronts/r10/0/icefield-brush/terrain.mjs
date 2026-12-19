import {book,artSheet} from '/codex-rts-play/fronts/r10/0/icefield-brush/seasonal.mjs'
import * as propsV3 from "./objects.mjs";
import {terrainFetch as fetch,decodeLossless,mode,transfer} from '/codex-rts-play/fronts/r10/0/lossless/transport.mjs';
import {snowReceiver} from './flat-snow.mjs';
import {shorePacket,adoptShore} from './shore.mjs';
import {rampPacket,adoptRamps} from './ramps.mjs';
import {cellPacket,adoptCells} from './visual.mjs';
import {surfaceLayers,upperKey,paintUpper,groundModel,groundKey,receiveGround} from './ground.mjs';
export {planGround,groundTools} from './ground.mjs';
import {loadCells,makeModel,visualPlan,paintCells} from './visual.mjs';
export {tileAB as tileABForStroke} from './topology.mjs';
export {planStroke,addPoint} from './brush.mjs';
import {decodeApprovedPng} from '/codex-rts-play/fronts/r10/0/frontier-relief/straight-png.mjs';
import {checkMap,enabled,gradeError,heights,indexAt,skin,themeExtra,tileAB,tileHeight} from './topology.mjs';
import {paintSnow} from './snow.mjs';
import {planLake} from './topology.mjs';
import {loadShore,paintShore,shoreModel,shorePlan} from './shore.mjs';

import {crossesMouth,drawRamps,loadRamps,mouthCuts,previewRamp,rampModel,relevantRamps} from './ramps.mjs';

export {checkMap,enabled,gradeError,planLake,previewRamp,skin,themeExtra};
const WIDTH=640,HEIGHT=480,PIXELS=WIDTH*HEIGHT, root='/icefield-brush/kit/';
const mixedRoot='/icefield-brush/mixed/materials/',mixedPins={"color.png":"ea4b4bb7899efbb4297f9f4887af0711f6a51b0350e8df719d117ceefdb23f68","part.png":"9d4e557821e235176c7e6f6e2f278be3f226c5ee723d074174b084ecfc03f7a1","kit.json":"b38e742da1e313f1c79a7bc780e5e230599a0b69bbb3594607d73dd641d0ef43","select.mjs":"4703e8ca3c0984655ce949c4ae51ad2d261d2b07f1c06b3d556dbb466034508d"};
let selectMixed;
async function mixedAssets(){
 if(location.pathname==='/icefield-brush/play/')return null;
 async function bytes(name){
  const response=await globalThis.fetch(mixedRoot+name);
  if(!response.ok)throw Error('混合高崖资源无法读取');
  const data=await response.arrayBuffer();
  const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data)),b=>b.toString(16).padStart(2,'0')).join('');
  if(mixedPins[name]!==digest)throw Error('混合高崖资源校验失败');
  return data;
 }
 const [module,text,ink,roles]=await Promise.all([import((s=>s.startsWith('/')?"/codex-rts-play/fronts/r10/0"+s:s)(mixedRoot+'select.mjs')),bytes('kit.json'),...['color.png','part.png'].map(name=>bytes(name).then(decodeApprovedPng))]);
 selectMixed=module.selectMixed;
 const kit=JSON.parse(new TextDecoder().decode(text));
 if(![ink,roles].every(p=>p.width===kit.size[0]&&p.height===kit.size[1]))throw Error('混合高崖图集尺寸不匹配');
 return {kit,ink,roles};
}
function joins(byHeight){
 if(!byHeight[32].length||!byHeight[64].length)return false;
 const low=new Set(byHeight[32].map(p=>p.join(',')));
 return byHeight[64].some(([a,b])=>low.has((a+1)+','+b)||low.has((a-1)+','+b)||low.has(a+','+(b+1))||low.has(a+','+(b-1)));
}
function jointCliffs(map,byHeight){
 if(!art.mixed||!selectMixed)throw Error('未载入冰原混合高崖');
 const cells=heights.flatMap(z=>byHeight[z].map(([a,b])=>[a,b,z]));
 return selectMixed(cells,map.terrainTheme.seed,art.mixed.kit,art.library).map(job=>{
  const [x,y,w,h]=job.worldXYWH,[sx,sy]=job.rect,owner=indexAt(map,...job.ownerAB);
  return {job,owner,x,y,w,h,sx,sy,height:job.anchorABZ[2],...(job.page==='mixed'?art.mixed:art.atlas[job.page])};
 });
}

const scenes=new WeakMap();
let art,loading,groundRenderer=snowReceiver;
export function configureGround(render) {groundRenderer=render;}
async function fetchExact(route){
 const response=await fetch(route);
 if(!response.ok)throw Error('冰原原生私有资源无法读取。');
 return response;
}
async function png(route,[width,height]){
 const image=await decodeApprovedPng(await (await fetchExact(route)).arrayBuffer());
 if(image.width!==width||image.height!==height)throw Error('冰原原寸资源尺寸错误。');
 return image;
}
const phases=new Map();
const snowRoot='/icefield-brush/snow/',dir='/icefield-brush/ground-v1/';
function requestPhase(z){
 if(!heights.includes(z))throw Error('冰原雪面规格错误。');
 if(!phases.has(z))phases.set(z,png(snowRoot+'phase-'+z+'.png',[1024,640]).catch(e=>{phases.delete(z);throw e}));
 return phases.get(z);
}
export async function loadVisual(z=32){
 const phase=requestPhase(z);
 if(!loading)loading=(async()=>{
  const [registry,library,selector,exterior,groundAtlas,registration,groundModule,mixed,cornice]=await Promise.all([
   fetchExact(root+'materials/registration.json').then(response=>response.json()),
   fetchExact(root+'materials/library.json').then(response=>response.json()),
   import((s=>s.startsWith('/')?"/codex-rts-play/fronts/r10/0"+s:s)(root+'materials/select.mjs')),png(snowRoot+'exterior.png',[512,320]),
   png(dir+'plates.png',[1024,1024]),fetchExact(dir+'registration.json').then(r=>r.json()),import((s=>s.startsWith('/')?"/codex-rts-play/fronts/r10/0"+s:s)(dir+'blend.mjs')),
   mixedAssets(),loadCornice(),loadRamps(),loadShore(),loadCells()
  ]);
  if(!registry.privateOnly||registry.defaultEnabled||registry.sourceScale!==1||!registration||typeof groundModule.paintGround!=='function')throw Error('冰原私有资源登记不符。');
  const atlas=await Promise.all(heights.map(async height=>{
   const {size,color,part}=registry.atlas[height];
   const [ink,roles]=await Promise.all([png(root+color,size),png(root+part,size)]);
   return [height,{ink,roles}];
  }));
  art={cornice,mixed,groundAtlas,groundModule,selector,library:selector.prepareBrushLibrary(library),atlas:Object.fromEntries(atlas),snow:{exterior}};
 })().catch(error=>{loading=null;throw error});
 const [image]=await Promise.all([phase,loading]);
 art.snow[z]=image;
}
export function packet(z,includeBase){
 const {selector,groundModule,snow,...staticArt}=art;
 return {z,phase:snow[z],base:includeBase?{staticArt,exterior:snow.exterior,shore:shorePacket(),cells:cellPacket(),ramps:rampPacket()}:null};
}
export async function adopt({z,phase,base}){
 if(base){
  const [selector,groundModule]=await Promise.all([import((s=>s.startsWith('/')?"/codex-rts-play/fronts/r10/0"+s:s)(root+'materials/select.mjs')),import((s=>s.startsWith('/')?"/codex-rts-play/fronts/r10/0"+s:s)(dir+'blend.mjs')),adoptCells(base.cells),adoptRamps(base.ramps)]);
  if(base.staticArt.mixed)selectMixed=(await import((s=>s.startsWith('/')?"/codex-rts-play/fronts/r10/0"+s:s)(mixedRoot+'select.mjs'))).selectMixed;
  adoptShore(base.shore);
  art={...base.staticArt,selector,groundModule,snow:{exterior:base.exterior}};
 }
 if(!phase||!art)throw Error('冰原雪地数据未就绪。');
 art.snow[z]=phase;
}
export function wants(text) {
 try{return JSON.parse(text)?.terrain?.theme?.skin===skin;}catch{return false;}
}
function node(job,map){
 const {worldXYWH:[x,y,w,h],rect:[sx,sy]}=art.selector.locateJob(job,art.library);
 const [a,b,height]=job.anchorABZ;
 const owner=job.role==='level-top'?indexAt(map,a,b):(()=>{
  const [i,j]=job.vertices[0];
  const cells=[[i-1,j-1],[i,j-1],[i,j],[i-1,j]];
  return indexAt(map,...cells.find((_,index)=>job.mask&(1<<index)));
 })();
 return {job,owner,x,y,w,h,sx,sy,height,...art.atlas[height]};
}
// Reassemble only the 18 approved opaque snow diamonds. Height, rank,
// footprint and coverage stay with the original job, including at overlaps.
const snowSheets=new WeakMap();
function deckSheet(z){
 const {ink,roles}=art.atlas[z];
 if(snowSheets.has(ink))return snowSheets.get(ink);
 const data=new Uint8Array(192*96*3),seen=new Uint8Array(192*96),mean=[0,0,0];
 for(let u=0;u<6;u++)for(let v=u&1;v<6;v+=2){
  const [x,y,w,h]=art.library.get('h'+z+'-deck-'+u+'-'+v).rect;
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
   const q=((y+j)*ink.width+x+i)*4;
   if(!ink.data[q+3])continue;
   const n=((v*16+j)%96)*192+(u*32+i)%192;
   if(seen[n]++||ink.data[q+3]!==255||roles.data[q+2]!==255||roles.data[q+1]!==2)throw Error('冰原台面图集接头不完整');
   for(let c=0;c<3;c++)mean[c]+=data[n*3+c]=ink.data[q+c];
  }
 }
 if(seen.includes(0))throw Error('冰原台面图集缺格');
 const sheet={data,mean:mean.map(q=>q/seen.length)};
 snowSheets.set(ink,sheet);
 return sheet;
}
// Shared vertex weights give a continuous transition to unmodified rim cells.
// A 6x6 uninterrupted level area is required. No grading or slope jobs.
function interiorSnow(map,jobs){
 const vertices=new Map(),seed=map.terrainTheme.seed>>>0;
 function core(a,b,z){
  const key=a+','+b+','+z;
  if(vertices.has(key))return vertices.get(key)
  let ok=true;
  for(let j=b-3;j<b+3&&ok;j++)for(let i=a-3;i<a+3;i++){
   const tile=map.tiles[indexAt(map,i,j)];
   if(tileHeight(tile)!==z||tile.grade||tile.isRamp){ok=false;break}
  }
  vertices.set(key,+ok);
  return +ok;
 }
 // Expand only from a verified broad interior. The closest changed
 // diamond still has an intact ring of level neighbours around it.
 function weight(a,b,z){
  for(let j=b-1;j<=b+1;j++)for(let i=a-1;i<=a+1;i++)if(core(i,j,z))return 1;
  return 0;
 }
 for(const p of jobs){
  if(p.job.role!=='level-top')continue;
  const [a,b,z]=p.job.anchorABZ;
  const corners=[weight(a,b,z),weight(a+1,b,z),weight(a,b+1,z),weight(a+1,b+1,z)];
  if(corners.some(Boolean))p.deck={a,b,z,corners,sheet:deckSheet(z),seed};
 }
}
function driftSample(x,y,i,j,seed){
 let h=seed^Math.imul(i,0x9e3779b1)^Math.imul(j,0x85ebca77);
 h=Math.imul(h^(h>>>16),0x7feb352d);
 h=Math.imul(h^(h>>>15),0x846ca68b);h^=h>>>16;
 return 3*(((y+96+((h>>>16)%96))%96)*192+(x+192+((h&65535)%192))%192);
}
function easeSnow(t){return t*t*(3-2*t)}
function snowMix(t){return easeSnow(Math.max(0,Math.min(1,(t-.22)/.56)))}
// Only the weights follow a skew lattice. Every colour sample is an integer
// translation at 1:1, without filtering, rotation, mirroring or scaling.
function deckColour({a,b,z,corners,sheet,seed},x,y,out){
 const u=(x+.5-32)/64,v=(y+.5+z-16)/32;
 const da=v+u-a+.5,db=v-u-b+.5;
 const rim=easeSnow((corners[0]*(1-da)+corners[1]*da)*(1-db)+(corners[2]*(1-da)+corners[3]*da)*db);
 const s=(x-y*.59)/107,t=(y+x*.43)/69,i=Math.floor(s),j=Math.floor(t);
 const f=snowMix(s-i),g=snowMix(t-j);
 const p=driftSample(x,y,i,j,seed),q=driftSample(x,y,i+1,j,seed),
       r=driftSample(x,y,i,j+1,seed),k=driftSample(x,y,i+1,j+1,seed);
 const A=(1-f)*(1-g),B=f*(1-g),C=(1-f)*g,D=f*g;
 // Normalize contrast where independent patches meet, using this deck's
 // measured mean. Cap the gain for correlated ridges.
 const gain=Math.min(1.57,1/Math.sqrt(A*A+B*B+C*C+D*D)),{data,mean}=sheet;
 for(let n=0;n<3;n++){
  const mixed=A*data[p+n]+B*data[q+n]+C*data[r+n]+D*data[k+n];
  const value=Math.min(255,Math.max(0,mean[n]+gain*(mixed-mean[n])));
  out[n]+=rim*(value-out[n]);
 }
}

const corniceFiles=[{"path":"materials/color.png","bytes":34421,"sha256":"9c56cf804478ee06e382ce4c0c27d5e1a0b7af67f34e1d4be0f48575b2fc3e13","route":"/icefield-brush/cornice/materials/color.png","size":[96,186],"rgbaSha256":"166552740f05c11599b17bdf01eb33d8c59cb71f705d2e35e170a2e76128d186","role":"color"},{"path":"materials/part.png","bytes":12174,"sha256":"11a790cbb2953c23a46639101dab236c4b21fc176f31c1be2dc0d116d724641b","route":"/icefield-brush/cornice/materials/part.png","size":[96,186],"rgbaSha256":"8d85dd3f755ba3d0ae1b847c2e32228b40060885d0090c6213e2a80dd929542e","role":"part"},{"path":"materials/registration.json","bytes":3767,"sha256":"c76108fb9c85188be01e96dbc354ab016b0dba2aabb74ac3f14b27f5d7ab3c61","route":"/icefield-brush/cornice/materials/registration.json","role":"registration"}],corniceId="h64-q3-n3-p10-split-cornice-v1";
// The signed manifest is embedded by pack.mjs. Fetch lossless originals only.
async function loadCornice(){
 const digest=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),v=>v.toString(16).padStart(2,'0')).join('');
 const items=await Promise.all(corniceFiles.map(async f=>{
  const r=await globalThis.fetch(f.route,{redirect:'error'});
  if(!r.ok)throw Error('断檐资源无法读取 '+f.role);
  const bytes=await r.arrayBuffer();
  if(bytes.byteLength!==f.bytes||await digest(bytes)!==f.sha256)throw Error('断檐文件签名错误 '+f.role);
  if(f.role==='registration')return ['reg',JSON.parse(new TextDecoder().decode(bytes))];
  const p=await decodeApprovedPng(bytes);
  if(p.width!==f.size[0]||p.height!==f.size[1]||await digest(p.data)!==f.rgbaSha256)throw Error('断檐直通像素不匹配');
  return [f.role==='color'?'ink':'roles',p];
 }));
 const result=Object.fromEntries(items);
 if(!result.ink||!result.roles||result.reg?.id!==corniceId)throw Error('断檐组登记不完整');
 return result;
}
function selectCornice(map,raw,ramps){
 const selected=new Map(),last=new Map(),{reg,ink,roles}=art.cornice;
 const [w,h]=reg.size,[first,second]=reg.windows;
 const straight=p=>p?.mask===reg.mask&&p.role===reg.role&&p.anchorABZ[2]===64;
 const requireMatch=ok=>{if(!ok)throw Error('断檐组合与原生接口矛盾')};
 const ordinary=(a,b,z)=>{
  const t=map.tiles[indexAt(map,a,b)];
  return t?.type==='dirt'&&tileHeight(t)===z&&!t.grade&&!t.isRamp&&!t.rampDirection&&!t.rampSegment&&!t.surface;
 };
 for(let n=1;n+2<raw.length;n++){
  if(raw[n].key!==first.originalKey||raw[n+1].key!==second.originalKey)continue;
  const chain=raw.slice(n-1,n+3);
  if(!chain.every(straight))continue;
  const [i,j]=raw[n].vertices[0];
  if(chain[0].vertices.at(-1)[0]!==i-1||chain[0].vertices.at(-1)[1]!==j||
     chain[3].vertices[0][0]!==i+3||chain[3].vertices[0][1]!==j)continue;
  if(i<=last.get(j)||!reg.highABFromFirstVertex.every(([a,b])=>ordinary(i+a,j+b,64))||
      !reg.lowABFromFirstVertex.every(([a,b])=>ordinary(i+a,j+b,0)))continue;
  const x=32+32*(i-j)+reg.offset[0],y=16*(i+j)-64+reg.offset[1];
  if(ramps.some(({box:[l,t,r,d]})=>l<x+w&&r>x&&t<y+h&&d>y))continue;
  for(let s=0;s<3;s++){
   const left=chain[s].ports[1],right=chain[s+1].ports[0],u=i+[0,1,3][s];
   requireMatch(left.ray==='DR'&&right.ray==='UL'&&[left,right].every(p=>
    p.ab2[0]===2*u-2&&p.ab2[1]===2*j-1&&p.face===reg.face&&p.style===[1,1,0][s]&&p.z[0]===64&&p.z[1]===0));
  }
  for(const [win,v] of reg.windows.entries()){
   const job=raw[n+win],a=i+v.vertexStart;
   requireMatch(job.vertices.length===v.span&&job.vertices.every(([u,b],k)=>u===a+k&&b===j)&&
    job.anchorABZ[0]===a-.5&&job.anchorABZ[1]===j-.5);
   const [sx,sy,dw,dh]=v.rect;
   const [px,py,pw,ph]=art.selector.locateJob(job,art.library).worldXYWH;
   requireMatch(px===x+sx&&py===y+sy&&pw===dw&&ph===dh);
   selected.set(job,{sx,sy,ink,roles,cornice:{id:reg.id,i,j,x,y,w,h,win}});
  }
  last.set(j,i+3);
 }
 return selected;
}

function model(map){
 const previous=scenes.get(map);
 if(previous?.version===map.terrainVersion&&previous?.theme===map.terrainTheme)return previous;
 if(!art||!groundRenderer)throw Error('冰原私有渲染还未准备完成。');
 const byHeight={32:[],64:[]};
 for(const [i,tile] of map.tiles.entries()){
  const height=tileHeight(tile);
  if(height)byHeight[height]?.push(tileAB(map,i));
 }
 const mixed=joins(byHeight);
 const ramps=rampModel(map);
 const raw=mixed?[]:heights.flatMap(height=>art.selector.selectCliffs(byHeight[height],height,map.terrainTheme.seed))

 const windows=selectCornice(map,raw,ramps);
 const frost=new Map()
 for(let n=1;n+1<raw.length;n++){
  const job=raw[n],height=job.anchorABZ[2],reg=book.modules['wall-'+height]
  if(!reg||job.key!==reg.donor||job.role!=='straight'||job.mask!==3||job.vertices.length!==3)continue
  const [i,j]=job.vertices[0],a=raw[n-1],b=raw[n+1]
  if(![a,job,b].every(v=>v.mask===3&&v.role==='straight'&&!windows.has(v)&&v.anchorABZ[2]===height))continue
  if(!job.vertices.every(([x,y],k)=>x===i+k&&y===j)||a.vertices.at(-1)[0]!==i-1||a.vertices.at(-1)[1]!==j||b.vertices[0][0]!==i+3||b.vertices[0][1]!==j)continue
  if(![a.ports[1],job.ports[0],job.ports[1],b.ports[0]].every((p,k)=>p.style===1&&p.ray===(k%2?'UL':'DR')&&p.face==='SW'&&p.ab2[0]===2*i+(k<2?-2:4)&&p.ab2[1]===2*j-1&&p.z[0]===height&&p.z[1]===0))continue
  const x=32+32*(i-j)+reg.offset[0],y=16*(i+j)-height+reg.offset[1]
  if(ramps.some(({box:[l,t,r,d]})=>l<x+reg.rect[2]&&r>x&&t<y+reg.rect[3]&&d>y))continue
  let safe=true
  for(let u=i-2;u<=i+3;u++)for(let v=j-1;v<=j;v++){
   const k=indexAt(map,u,v),q=map.tiles[k]
   if(q?.type!=='dirt'||tileHeight(q)!==(v===j?0:height)||q.grade||q.isRamp||q.rampDirection||q.surface||q.object||q.obstacle||propsV3.reserved(map,k)||map.terrainTheme.abyssCells?.includes(k))safe=false
  }
  if(safe)frost.set(job,{i,j,id:reg.id})
 }
 const jobs=mixed?jointCliffs(map,byHeight):raw.sort(art.selector.compareJobTies).map(job=>{
  const original=node(job,map),sample=windows.get(job);
  return sample?{...original,...sample}:frost.has(job)?{...original,frost:frost.get(job)}:original;
 });
 const groups=Array.from(windows.values(),s=>s.cornice).filter(g=>g.win===0);
 interiorSnow(map,jobs);
 const ids=new Set(map.terrainTheme.abyssCells??[]);
 const abyss=makeModel(map);
 const lake=shoreModel(!ids.size?map:{...map,tiles:map.tiles.map((t,i)=>ids.has(i)?{...t,type:'dirt'}:t)});
 const flat={width:map.width,height:map.height};
 const scene={mixed,version:map.terrainVersion,theme:map.terrainTheme,jobs,flat,lake,abyss,ramps,groups,upper:surfaceLayers(map),ground:groundModel(map)};
 scenes.set(map,scene);
 return scene;
}
function intersects(j,[x,y]){
 return j.x<x+WIDTH&&j.x+j.w>x&&j.y<y+HEIGHT&&j.y+j.h>y;
}
function plan(map,origin){
 const scene=model(map), jobs=scene.jobs.filter(job=>intersects(job,origin));
 const ramps=relevantRamps(scene,origin);
 const ice=shorePlan(scene.lake,origin);
 const cells=visualPlan(map,scene.abyss,origin);
 const surfaceKey=groundKey(scene.ground,origin);
 return {origin,scene,jobs,ramps,ice,cells,surfaceKey,signature:JSON.stringify([map.width,map.height,map.terrainTheme.snowPhase,
  scene.groups.filter(g=>intersects(g,origin)),
  jobs.some(p=>p.deck)?[map.terrainTheme.seed,jobs.map(p=>p.deck?.corners.join("")??"")]:null,
  jobs.map(p=>scene.mixed?[p.job.key,p.job.order,p.job.course,p.job.page,p.job.rect,p.x,p.y,p.owner]:[p.job.key,p.x,p.y,p.owner,p.frost?.id]),ramps.map(p=>[p.key,p.shift]),...(ice.signature?[ice.signature]:[]),...(cells?.key?[cells.key]:[]),...upperKey(scene.upper,origin),...propsV3.signature(map,origin),...(surfaceKey?[surfaceKey]:[])])};
}
function rint(n){
 const floor=Math.floor(n);
 return n-floor===.5 ? floor+(floor&1) : Math.round(n);
}
// Artwork can extend beyond the raised tile. Find the part of this screen
// ray that actually meets a raised AB column before allowing it to clip a unit.
function cliffAt(map,x,y,limit){
 const a0=(x+.5-32)/64+(y+.5-16)/32;
 const b0=(y+.5-16)/32-(x+.5-32)/64;
 let owner=-1,z=0;
 for(let a=Math.floor(a0+.5);a<=Math.floor(a0+limit/32+.5);a++){
  for(let b=Math.floor(b0+.5);b<=Math.floor(b0+limit/32+.5);b++){
   const index=indexAt(map,a,b),height=tileHeight(map.tiles[index]);
   if(!height)continue;
   const enter=Math.max(0,32*(a-.5-a0),32*(b-.5-b0));
   const exit=Math.min(limit,height,32*(a+.5-a0),32*(b+.5-b0));
   if(exit>enter&&exit>z){owner=index;z=exit;}
  }
 }
 return {owner,z};
}
function paint(map,job){return propsV3.overlay(map,job.origin,basePaint(map,job))}
function basePaint(map,{origin,scene,jobs,ramps,ice,cells,surfaceKey}){
 const frame=groundRenderer(scene.flat,origin), {result,mask}=frame;
 const [ox,oy]=origin, {data,parts,owners,depth}=result;
 const {exterior}=art.snow;
 paintSnow(result,origin,{phase:art.snow[scene.theme.snowPhase],exterior});
 if(surfaceKey)receiveGround(scene.ground,result,origin,art.groundAtlas,art.groundModule.paintGround);
 paintShore(map,frame,origin,ice.jobs);
 paintCells(map,frame,origin,cells);
 if(!jobs.length)return drawRamps(map,frame,origin,ramps);
 const fragments=new Array(PIXELS), touched=[];
 for(const node of jobs){
  const {x,y,w,h,sx,sy,ink,roles}=node, stride=ink.width, cuts=mouthCuts(node,ramps);
  for(let wy=Math.max(oy,y);wy<Math.min(oy+HEIGHT,y+h);wy++){
   const srcRow=(sy+wy-y)*stride;
   for(let wx=Math.max(ox,x);wx<Math.min(ox+WIDTH,x+w);wx++){
    const at=4*(srcRow+sx+wx-x);
    if(!ink.data[at+3])continue;
    const dest=(wy-oy)*WIDTH+wx-ox,[r,g,b]=roles.data.subarray(at,at+3);
    if(b!==255&&cuts.some(ramp=>crossesMouth(ramp,wx,wy)))continue;
    let stack=fragments[dest];
    if(!stack){stack=[];fragments[dest]=stack;touched.push(dest);}
    if(node.job.course==='shade'){
     if(!stack.shade||ink.data[at+3]>stack.shade.opacity)stack.shade={node,at,r,g,b,rank:514.5,opacity:ink.data[at+3]};
     continue;
    }
    stack.push({node,at,r,g,b,rank:art.selector.texelRank(r,g,b)});
   }
  }
 }
 for(const i of touched){
  const stack=fragments[i];
  if(!stack.length)continue;
  const y=oy+Math.floor(i/WIDTH),x=ox+i%WIDTH;
  const ray=scene.mixed?cliffAt(map,x,y,64):null;
  if(stack.shade&&ray?.z===32&&stack.some(q=>q.b===255&&q.r===64))stack.push(stack.shade);
  stack.sort((a,b)=>a.rank-b.rank);
  const winner=stack.at(-1)===stack.shade?stack.at(-2):stack.at(-1);
  let alpha=0,r=0,g=0,b=0,support;
  for(const texel of stack){
   const {node,at}=texel,p=node.ink.data,t=p[at+3]/255,under=1-t;
   r=p[at]*t+r*under;g=p[at+1]*t+g*under;b=p[at+2]*t+b*under;
   alpha=t+alpha*under;
   if(texel!==stack.shade&&texel.b===255&&(!support||texel.r>=support.r))support=texel;
  }
  const p=i*4, inkAlpha=rint(alpha*255), colors=[r,g,b];
  if(stack.length===1&&support?.node.deck&&support.g===2&&alpha===1)deckColour(support.node.deck,x,y,colors);
  for(let c=0;c<3;c++)data[p+c]=Math.round((rint(colors[c]/alpha)*inkAlpha+data[p+c]*(255-inkAlpha))/255);
  data[p+3]=255;

  if(support&&(ray?support.r===2*ray.z:support.r>=winner.r)){
   parts[i]=2;owners[i]=support.node.owner;depth[i]=y+.5+support.r;mask[p]=5;
  }else if(ray||winner.r>0){
   const physical=ray??cliffAt(map,x,y,winner.r/2);
   if(physical.owner>=0){
    parts[i]=3;owners[i]=physical.owner;depth[i]=y+.5+2*physical.z;mask[p]=winner.g<=3?2:1;
   }
  }
  const windowArt=winner.node.frost
  if(windowArt&&winner.g===4&&winner.node.ink.data[winner.at+3]>196&&winner.b!==255&&!support){
   const {id,i:u,j:v}=windowArt,source=artPoint(book.modules[id],u,v,x,y)
   if(source>=0)overlayRGB(data,p,source)
  }
  // Visual depth only. A branch has separate masks above and below its landing.
  // Keep the actual physical receiver, picking, mouth cuts and shading untouched.
  if(winner.b!==255&&winner.g>=1&&winner.g<=4&&winner.node.ink.data[winner.at+3]>=128){
   const job=winner.node.job,base=(depth[i]-y-.5)/2;
   const upper=winner.r>64;
   if((parts[i]===1&&base===0)||(scene.mixed&&parts[i]===2&&base===32&&upper)){
    let quadrant=job.mask;
    if(job.q&&!upper)quadrant=job.q.reduce((m,h,n)=>h>0?m|(1<<n):m,0);
    if(quadrant===2||quadrant===4||quadrant===6||quadrant===8||quadrant===12||quadrant===14){
     let rise=winner.r/2;
     if(quadrant===2||quadrant===8){
      const [a,b]=job.anchorABZ,dx=x+.5-(32+32*(a-b));
      rise=Math.min(rise,16+16*(a+b)+(quadrant===2?dx:-dx)/2-y-.5);
     }
     if(rise>base+.25)(result.iceRim??=new Uint8Array(PIXELS))[i]=Math.round(4*rise)-1;
    }
   }
  }
 }
 paintUpper(scene.upper,result,origin,art.groundAtlas,art.groundModule.paintGround);return drawRamps(map,frame,origin,ramps);
}
export function draw(map,origin){return paint(map,plan(map,origin));}
export function chunks(map,origins){
 return {chunks:new Map(origins.map(origin=>[origin.join(','),plan(map,origin)])),render:job=>paint(map,job)};
}

export function contactInputs(map){return {ground:groundModel(map),atlas:art.groundAtlas,phase:art.snow[map.terrainTheme.snowPhase],exterior:art.snow.exterior}}


function artPoint(reg,i,j,x,y){
 const [sx,sy,w,h]=reg.rect,u=x-(32+32*(i-j)+reg.offset[0]),v=y-(16*(i+j)-reg.height+reg.offset[1])
 if(u<0||u>=w||v<0||v>=h)return -1
 const p=4*((sy+v)*artSheet.width+sx+u)
 return artSheet.data[p+3]?p:-1
}
function overlayRGB(data,p,src){
 const a=artSheet.data[src+3]
 for(let n=0;n<3;n++)data[p+n]=Math.round((artSheet.data[src+n]*a+data[p+n]*(255-a))/255)
}

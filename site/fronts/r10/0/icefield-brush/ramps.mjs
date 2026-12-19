import {terrainFetch as fetch,decodeLossless,mode,transfer} from '/codex-rts-play/fronts/r10/0/lossless/transport.mjs';
import {decodeApprovedPng} from '/codex-rts-play/fronts/r10/0/frontier-relief/straight-png.mjs';
import {drawNativeGeometry} from '/codex-rts-play/fronts/r10/0/sand-shared/sand-terrain.mjs';
import {gradeError,tileHeight,runs,directionFor,directions,indexAt,rampError,stampCell,tileAB} from './topology.mjs';

const root='/icefield-brush/w3/';
const width=640,height=480;
let art;
const widePins={"/icefield-brush/w5/materials/color-0.png":{"route":"/icefield-brush/w5/materials/color-0.png","sha256":"c4626a31929d51fce99f5354a21016a1f5fc96916998dca494dc3ac50216f95d","bytes":491808},"/icefield-brush/w5/materials/order-0.png":{"route":"/icefield-brush/w5/materials/order-0.png","sha256":"8aafb572e8603d395a7b9e339050a3e66b3c8232e091ef7cb1edaffba095d3d0","bytes":137714},"/icefield-brush/w5/materials/kit.json":{"route":"/icefield-brush/w5/materials/kit.json","sha256":"740cc5128935faaa4ac79c10e6f371aa704471b1da99f7b1e6dccee8af336ccc","bytes":8993}};
const compositePins={"/icefield-brush/composite/materials/color-0.png":{"route":"/icefield-brush/composite/materials/color-0.png","sha256":"0978a981d4b906d4fb44e908f200df28fff10aad329bda79c779d8b2b1498789","bytes":1832921},"/icefield-brush/composite/materials/order-0.png":{"route":"/icefield-brush/composite/materials/order-0.png","sha256":"6e46816a45cc116400a6856ba5af2bf6cbc6c2d01517ac3ed6b6f597e3514637","bytes":388518},"/icefield-brush/composite/materials/kit.json":{"route":"/icefield-brush/composite/materials/kit.json","sha256":"65450cb8104765ba3a323b527f67ea03b21a2525a658f359a4eb96f1a7503a39","bytes":72607}};
const upperRoot='/icefield-brush/upper/materials/';
const upperRefs={"/icefield-brush/upper/materials/color.png":{"route":"/icefield-brush/upper/materials/color.png","sha256":"e7c4b4f46cf84500e7002bcc1edf5340212b6e4a858430662421de404d38ae79","bytes":1467223},"/icefield-brush/upper/materials/order.png":{"route":"/icefield-brush/upper/materials/order.png","sha256":"7f18aa774071c4b364516e22f195bd48355d83effab49550a2e753f99021955d","bytes":350499},"/icefield-brush/upper/materials/kit.json":{"route":"/icefield-brush/upper/materials/kit.json","sha256":"6facfe539595cec335c2bcdae65f451582760366d642b2bc05b21bd7d4bc31f4","bytes":10463},"/icefield-brush/upper/materials/select.mjs":{"route":"/icefield-brush/upper/materials/select.mjs","sha256":"53aea71817e026d3c3cfb60538a1d9634157aa5d5e5821801477c0dd059139db","bytes":3184}};
let upperModule;
async function loadUpper(){
 const read=async name=>{
  const key=upperRoot+name,check=upperRefs[key],response=await globalThis.fetch(key);
  if(!check||!response.ok)throw Error('冰原层间坡图件不可用');
  const buf=await response.arrayBuffer();
  if(buf.byteLength!==check.bytes||Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',buf)),v=>v.toString(16).padStart(2,'0')).join('')!==check.sha256)throw Error('冰原层间坡图件校验失败');
  return buf;
 };
 const [kit,color,order,selector]=await Promise.all([read('kit.json').then(b=>JSON.parse(new TextDecoder().decode(b))),read('color.png').then(b=>decodeApprovedPng(b)),read('order.png').then(b=>decodeApprovedPng(b)),import((s=>s.startsWith('/')?"/codex-rts-play/fronts/r10/0"+s:s)(upperRoot+'select.mjs'))]);
 for(const image of [color,order])if(image.width!==1792||image.height!==1449)throw Error('层间坡页尺寸不符');
 upperModule=selector;
 return {kit,color,order};
}
function floorAt(map,a,b){
 const i=indexAt(map,a,b);
 return i<0?null:tileHeight(map.tiles[i]);
}
function elevated(map,stamp){
 return floorAt(map,...stampCell(stamp,-1,0))===32;
}
function upperRun(map,stamp,pair){
 const run=upperModule?.selectUpper(stamp,pair,(a,b)=>floorAt(map,a,b),art.upper.kit);
 if(!run)throw Error('层间坡口未能匹配两层支撑');
 return {...run,upper:true,key:'upper-'+run.key,shift:[stamp.a,stamp.b]};
}
function receiveUpper(map,origin,r,result,mask,base,mix){
 const [ox,oy]=origin,{color,order}=art.upper,{parts,owners,depth}=result;
 const counts={key:r.key,translation:r.shift,crest:r.crest,toe:r.toe,covered:{},bed:0,nativeGrade:0,nativeSide:0};
 for(const p of r.band){
  let painted=0;
  for(let y=Math.max(oy,p.y);y<Math.min(oy+height,p.y+p.h);y++){
   for(let x=Math.max(ox,p.x);x<Math.min(ox+width,p.x+p.w);x++){
    const s=4*((p.sy+y-p.y)*color.width+p.sx+x-p.x),a=color.data[s+3];
    if(!a)continue;
    const i=(y-oy)*width+x-ox,part=base.parts[i],z=(base.depth[i]-y-.5)/2;
    const pt=upperModule.upperCoord(r,x,y);
    const opacity=upperModule.upperAlpha(pt.type,order.data[s+1],a,order.data[s],part,z);
    if(!opacity)continue;
    mix(i,color.data,s,opacity);painted++;
    if(pt.type===1||pt.type===2&&!(part===2&&z===64)){
     owners[i]=indexAt(map,...stampCell(r.stamp,Math.floor(pt.u),Math.floor(pt.j)));
     depth[i]=y+.5+2*pt.z;
     parts[i]=pt.type===1?2:3;mask[4*i]=pt.type===1?5:1;
     if(pt.type===1){counts.bed++;counts.nativeGrade++}else counts.nativeSide++;
    }
   }
  }
  counts.covered[p.role]=(counts.covered[p.role]||0)+painted;
 }
 return counts;
}

async function rampArt(base,pins){
 async function bytes(name){
  const ref=pins[base+name];
  if(!ref)throw Error('冰原坡图件不在清单内');
  const r=await globalThis.fetch(base+name);
  if(!r.ok)throw Error('无法读取冰原坡图件');
  const a=await r.arrayBuffer();
  if(a.byteLength!==ref.bytes||Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',a)),v=>v.toString(16).padStart(2,'0')).join('')!==ref.sha256)throw Error('冰原坡图件校验失败');
  return a;
 }
 const kit=JSON.parse(new TextDecoder().decode(await bytes('kit.json')));
 const pages=await Promise.all(kit.atlasPages.map(async page=>{
  const image=async name=>{
   const img=await decodeApprovedPng(await bytes(name));
   if(img.width!==page.size[0]||img.height!==page.size[1])throw Error('冰原坡图集尺寸不符');
   return img
  }
  const [color,order]=await Promise.all([image(page.color),image(page.order)]);
  return {color,order};
 }));
 return {kit,pages};
}
function five(stamp,h,rows,dir){
 const key=h+'-'+dir,p=art.wide?.kit.profiles[key];
 if(!p||p.direction!==stamp.direction||p.width!==stamp.lanes||p.height!==h)throw Error('此方向缺少已签五格坡');
 const crest=atHeight(stamp,rows-.5,-.5,h),toe=atHeight(stamp,-.5,-.5,0);
 for(const [k,q] of Object.entries({crest,toe,crestW:atHeight(stamp,rows-.5,4.5,h),toeW:atHeight(stamp,-.5,4.5,0)})){
  if([q[0]-stamp.a,q[1]-stamp.b,q[2]].some((v,i)=>v!==p.ports[k][i]))throw Error('五格坡端口与土地不匹配');
 }
 const [a,b]=crest;
 const band=p.layers.map(item=>{
  const [page,sx,sy,w,h]=item.atlas;
  const x=32+32*(a-b)+item.offset[0],y=16+16*(a+b)-crest[2]+item.offset[1];
  return {...item,x,y,w,h,sx,sy,img:(item.source==='w5'?art.wide:art).pages[page]};
 });
 return {key:'wide-'+key,crest,toe,shift:[stamp.a,stamp.b],band};
}
function joined(stamp,h,rows,dir,pair){
 const key=h+'-'+dir+'-'+pair.join(''),p=art.composite?.kit.profiles[key];
 if(!p||p.direction!==stamp.direction||p.width!==stamp.lanes||p.height!==h)throw Error('此方向缺少已签组合坡');
 const crest=atHeight(stamp,rows-.5,-.5,h),toe=atHeight(stamp,-.5,-.5,0);
 for(const [k,q] of Object.entries({crest,toe,crestW:atHeight(stamp,rows-.5,stamp.lanes-.5,h),toeW:atHeight(stamp,-.5,stamp.lanes-.5,0)})){
  if([q[0]-stamp.a,q[1]-stamp.b,q[2]].some((v,i)=>v!==p.ports[k][i]))throw Error('组合坡端口与土地不匹配');
 }
 const [a,b]=crest;
 const band=p.layers.map(item=>{
  const [page,sx,sy,w,h]=item.atlas;
  const x=32+32*(a-b)+item.offset[0],y=16+16*(a+b)-crest[2]+item.offset[1];
  return {...item,x,y,w,h,sx,sy,img:(item.source==='composite'?art.composite:item.source==='w5'?art.wide:art).pages[page]};
 });
 return {key:'composite-'+key,crest,toe,shift:[stamp.a,stamp.b],band};
}
function vacant(map,stamp,occupied){
 const error=rampError(map,stamp,null,true);
 if(error||stamp.lanes<5&&!elevated(map,stamp))return error;
 for(let u=-1;u<=stamp.rise/16+1;u++)for(let j=-1;j<=stamp.lanes;j++){
  const i=indexAt(map,...stampCell(stamp,u,j));
  if(occupied.has(i%map.width+','+Math.floor(i/map.width)))return '坡口、后排或护肩有单位、建筑或资源占用。';
 }
 return '';
}

async function take(url){
 const response=await fetch(root+url);
 if(!response.ok)throw Error('无法读取冰原坡道已签素材。');
 return response;
}
export async function loadRamps(){
 const [kit,selector]=await Promise.all([take('materials/kit.json').then(r=>r.json()),import((s=>s.startsWith('/')?"/codex-rts-play/fronts/r10/0"+s:s)(root+'materials/select.mjs'))]);
 const pages=await Promise.all(kit.atlasPages.map(async page=>{
  const read=async route=>{
   const img=await decodeApprovedPng(await (await take(route)).arrayBuffer());
   if(img.width!==page.size[0]||img.height!==page.size[1])throw Error('冰原坡道图集尺寸不符。');
   return img;
  };
  const [color,order]=await Promise.all([read(page.color),read(page.order)]);
  return {color,order};
 }));
 const [wide,composite,upper]=location.pathname==='/icefield-brush/play/'?[null,null]:await Promise.all([rampArt('/icefield-brush/w5/materials/',widePins),rampArt('/icefield-brush/composite/materials/',compositePins),loadUpper()]);
 art={kit,selector,pages,wide,composite,upper};
}
const atHeight=(stamp,u,j,z)=>[...stampCell(stamp,u,j),z];
function artwork(stamp,pair,map){
 if(elevated(map,stamp))return upperRun(map,stamp,pair);
 const {kit,selector,pages}=art,{rise:h}=stamp,rows=h/16;
 const dir=Object.keys(directions).find(k=>directions[k].engine===stamp.direction);
 if(stamp.lanes>5)return joined(stamp,h,rows,dir,pair);
 if(stamp.lanes===5)return five(stamp,h,rows,dir);
 const row=kit.ramps.find(part=>part.height===h&&part.highSide===dir&&part.width===3);
 if(!row)throw Error('缺少所选冰原坡道图件。');
 const crest=atHeight(stamp,rows-.5,-.5,h), toe=atHeight(stamp,-.5,-.5,0);
 const shift=crest.slice(0,2).map((v,i)=>v-row.crest[i]);
 const picked=selector.chooseW3(kit,{height:h,lowHeight:0,dir,width:3,hostOriginAB:shift,
  socketId:row.stripToRemove,crest,toe,crestW:atHeight(stamp,rows-.5,2.5,h),
  toeW:atHeight(stamp,-.5,2.5,0)});
 if(!picked)throw Error('崖口四个原生接点无法配准已签坡面。');
 function node(item) {
  const [page,sx,sy,w,h]=kit.sprites[item.sprite].atlas,[x,y]=item.worldXY;
  return {...item,x,y,w,h,sx,sy,img:pages[page]};
 }
 return {key:row.key,crest,toe,shift,band:[...picked.baseline,...picked.bank.map(item=>({...item,role:'bank'+item.sideJ}))].map(node)};
}
export function rampModel(map){
 return runs(map.terrainTheme).map(({stamp,pair})=>{
  const r=artwork(stamp,pair,map),bed=new Set();
  for(let u=0;u<stamp.rise/16;u++)for(let j=0;j<stamp.lanes;j++)bed.add(indexAt(map,...stampCell(stamp,u,j)));
  const {up,across}=directionFor(stamp),u=up[0]+up[1],j=across[0]+across[1];
  const box=[Math.min(...r.band.map(p=>p.x)),Math.min(...r.band.map(p=>p.y)),Math.max(...r.band.map(p=>p.x+p.w)),Math.max(...r.band.map(p=>p.y+p.h))];
  return {...r,box,stamp,bed,up,across,u,j};
 });
}
// This fragment is inserted into the pinned icefield ramp module. It only
// describes the stamp already selected by the shared native placement solver.
function describeRampAssist(map, result, occupied, direction) {
  const { stamp, low, snapOffset } = result;
  const rows = stamp.rise / 16;
  const shoulders = [[], []];
  const missing = [];

  for (let row = -1; row <= rows + 1; row++) {
    shoulders[0].push(indexAt(map, ...stampCell(stamp, row, -1)));
    shoulders[1].push(indexAt(map, ...stampCell(stamp, row, stamp.lanes)));
  }
  if (result.error) {
    rampError(map, stamp, null, true, missing);
    const wideSupport = stamp.lanes >= 5 || elevated(map, stamp);
    for (let row = -1; row <= (wideSupport ? rows + 1 : rows); row++) {
      for (let lane = wideSupport ? -1 : 0; lane <= (wideSupport ? stamp.lanes : stamp.lanes - 1); lane++) {
        const index = indexAt(map, ...stampCell(stamp, row, lane));
        const key = index % map.width + ',' + Math.floor(index / map.width);
        if (index >= 0 && occupied.has(key)) missing.push({
          index, row, lane, kind: 'occupied', message: '有单位、建筑或资源占用。',
        });
      }
    }
  }
  return {
    mode: direction === 'auto' ? 'auto' : 'manual',
    anchor: indexAt(map, stamp.a, stamp.b),
    low,
    high: low + stamp.rise,
    snapOffset: snapOffset ?? [0, 0],
    shoulders: shoulders.map(side => side.filter(index => index >= 0)),
    missing,
  };
}


export function previewRamp(map,point,selection,occupied,planNative){
 const direction=selection.direction??'auto';
 const pair=selection.icePair?selection.icePair.split('+').map(Number):[selection.lanes??3];
 const centered=selection.centered===true;const result=planNative(map,point,{direction,rise:selection.rise,lanes:pair.reduce((a,b)=>a+b,0)},occupied,centered?'centered':'edge',stamp=>centered?recess(map,{...stamp,anchor:'cliff-edge-v1'},occupied).error:vacant(map,stamp,occupied));
 if(centered){
  result.stamp={...result.stamp,anchor:'cliff-edge-v1',iceInset:true}
  if(!result.error){const cut=recess(map,result.stamp,occupied);result.error=cut.error;result.cut=cut.changes}
 }
 const assist=describeRampAssist(map,result,occupied,direction);
 if(result.error)return {...result,assist};
 artwork(result.stamp,pair,map);
 let j=0;
 const stamps=pair.map(lanes=>{
  const [a,b]=stampCell(result.stamp,0,j);j+=lanes;
  return {...result.stamp,a,b,lanes};
 });
 return {...result,stamps,composition:pair.join("+"),assist};
}
export function relevantRamps(scene,[x,y]){
 return scene.ramps.filter(({box:[a,b,c,d]})=>a<x+width&&x<c&&b<y+height&&y<d);
}
// Convert the projected pixel to the true vertical plane of the shared
// crest. The opening affects only wall/lip texels on that cut.
export function mouthCuts(node,ramps){
 return ramps.filter(({stamp,up,across,upper})=>!upper&&node.height===stamp.rise&&node.job.vertices?.some(([a,b])=>{
  const x=a-.5-stamp.a,y=b-.5-stamp.b;
  const u=x*up[0]+y*up[1],j=x*across[0]+y*across[1];
  return u===stamp.rise/16-.5&&j>=-1.5&&j<=stamp.lanes+.5;
 }));
}
export function crossesMouth(r,x,y){
 const a=(x+.5-32)/64+(y+.5-16)/32,b=(y+.5-16)/32-(x+.5-32)/64;
 const {stamp,up,across,u,j}=r;
 const du=(a-stamp.a)*up[0]+(b-stamp.b)*up[1];
 const z=32*(stamp.rise/16-.5-du)/u;
 if(z<0||z>stamp.rise+.01)return false;
 const lane=(a-stamp.a)*across[0]+(b-stamp.b)*across[1]+z/32*j;
 return lane>=-.5&&lane<stamp.lanes-.5;
}
const projectedCell=(map,x,y,z)=>indexAt(map,
 Math.floor((x+.5-32)/64+(y+.5+z-16)/32+.5),
 Math.floor((y+.5+z-16)/32-(x+.5-32)/64+.5));
// G9 describes colour on a local slope shoulder, with half-unit optical height.
// At the junction with the same native wall, blend through the small
// difference between the two sampled planes. Keep the original depth owner.
function shoulderWall(map,r,bank,owner){
 if(owner<0)return false;
 const [a,b]=tileAB(map,owner),x=a-r.stamp.a,y=b-r.stamp.b;
 const u=x*r.up[0]+y*r.up[1],j=x*r.across[0]+y*r.across[1];
 return u>=0&&u<=r.stamp.rise/16+1&&(bank==='bank0'?(j===-1||j===0):(j===r.stamp.lanes-1||j===r.stamp.lanes));
}
export function drawRamps(map,frame,origin,ramps){
 if(!ramps.length)return frame;
 const [ox,oy]=origin,{result,mask}=frame,{data,depth,parts,owners}=result;
 const geometry=ramps.some(r=>!r.upper)?drawNativeGeometry(map,origin).result:null;
 const base=ramps.some(r=>r.upper)?{parts:parts.slice(),depth:depth.slice()}:null;
 const audit=[];
 function mix(i,src,p,alpha){
  const k=4*i;
  for(let c=0;c<3;c++)data[k+c]=Math.round((src[p+c]*alpha+data[k+c]*(255-alpha))/255);
  data[k+3]=255;
 }
 for(const r of ramps){
  if(r.upper){audit.push(receiveUpper(map,origin,r,result,mask,base,mix));continue;}
  const counts={key:r.key,translation:r.shift,crest:r.crest,toe:r.toe,covered:{},bed:0,nativeGrade:0,nativeSide:0};
  const signedBed=new Uint8Array(width*height);
  for(const p of r.band){
   const {color,order}=p.img;
   const isBank=p.role.startsWith('bank'), isBed=p.role==='bed';
   let painted=0;
   for(let y=Math.max(oy,p.y);y<Math.min(oy+height,p.y+p.h);y++){
    for(let x=Math.max(ox,p.x);x<Math.min(ox+width,p.x+p.w);x++){
     const src=4*((p.sy+y-p.y)*color.width+p.sx+x-p.x),i=(y-oy)*width+x-ox;
     const alpha=color.data[src+3];
     if(!alpha)continue;
     const z=order.data[src]/2,g=order.data[src+1];
     const gradeOwner=r.bed.has(geometry.owners[i]);
     const nativeBed=geometry.parts[i]===2&&gradeOwner, nativeSide=geometry.parts[i]===3&&gradeOwner;
     let coverage=alpha,sameWallOverlap=false;
     if(isBed){
      if(!nativeBed||parts[i]===3&&depth[i]>geometry.depth[i]+1.1)continue;
      signedBed[i]=alpha;
     }else{
      if(nativeBed||signedBed[i]||parts[i]===0||parts[i]===7)continue;
      if(g===1&&p.role==='toe'&&parts[i]!==1)continue;
      if(parts[i]===2&&g!==2)continue;
      if(parts[i]===3&&depth[i]>y+.5+2*z+1&&!(isBank&&g>=3&&g<=5)){
       if(!isBank||g!==9||geometry.parts[i]!==3||owners[i]!==geometry.owners[i]||
          !shoulderWall(map,r,p.role,owners[i]))continue;
       const gap=(depth[i]-y-.5)/2-z;
       coverage=Math.round(alpha*Math.max(0,Math.min(1,2-gap)));
       if(!coverage)continue;
       sameWallOverlap=true;
      }
      if(g===2){
       const receiver=projectedCell(map,x,y,r.stamp.rise);
       if(parts[i]!==2||(map.tiles[receiver]?.elevation??0)*8!==r.stamp.rise)continue;
      }
      if((g===6||g===13)&&parts[i]!==1)continue;
     }
     mix(i,color.data,src,coverage);painted++;
     if(sameWallOverlap)continue;
     if(g===9&&nativeSide&&alpha>=128&&geometry.depth[i]>=depth[i]){
      parts[i]=3;owners[i]=geometry.owners[i];depth[i]=geometry.depth[i];mask[4*i]=1;counts.nativeSide++;
     }else if(!isBed&&!isBank&&g>=3&&g<=5&&alpha>=128&&z>0&&y+.5+z*2>=depth[i]){
      const receiver=projectedCell(map,x,y,z);
      if(receiver>=0){parts[i]=3;owners[i]=receiver;depth[i]=y+.5+2*z;mask[4*i]=g===3?2:1;}
     }
    }
   }
   counts.covered[p.role]=(counts.covered[p.role]??0)+painted;
  }
  for(let i=0;i<parts.length;i++){
   if(geometry.parts[i]!==2||!r.bed.has(geometry.owners[i]))continue;
   counts.nativeGrade++;
   if(parts[i]===3&&depth[i]>geometry.depth[i]+1.1)continue;
   parts[i]=2;owners[i]=geometry.owners[i];depth[i]=geometry.depth[i];mask[4*i]=5;
   if(signedBed[i])counts.bed++;
  }
  audit.push(counts);
 }
 return {...frame,rampAudit:audit};
}

export function rampPacket(){return {kit:art.kit,pages:art.pages,wide:art.wide,composite:art.composite,upper:art.upper}}
export async function adoptRamps(value){if(value.upper)upperModule=await import((s=>s.startsWith('/')?"/codex-rts-play/fronts/r10/0"+s:s)(upperRoot+'select.mjs'));art={...value,selector:await import((s=>s.startsWith('/')?"/codex-rts-play/fronts/r10/0"+s:s)(root+'materials/select.mjs'))}}

// Place an approved edge kit with its midpoint at the old crest. Recess the
// upper half of the bed and both shoulders. Preserve exact removal geometry.
function recess(map,s,occupied){
 const changes=new Map(),rows=s.rise/16
 const low=tileHeight(map.tiles[indexAt(map,...stampCell(s,-1,0))])
 if(low!==0||![3,5].includes(s.lanes))return {error:'居中坡限低地直崖三格或五格，请切回崖口坡。'}
 for(let r=rows/2;r<rows;r++)for(let j=-1;j<=s.lanes;j++){
  const id=indexAt(map,...stampCell(s,r,j)),t=map.tiles[id]
  if(!t||t.type!=='dirt'||tileHeight(t)!==s.rise||t.isRamp||t.grade||occupied.has(id%map.width+','+Math.floor(id/map.width)))return {error:'居中坡需连续空闲的高台和两侧护肩。'}
  const {elevation,...rest}=t
  changes.set(id,rest)
 }
 const error=gradeError(map,changes)||rampError(map,s,changes,true)
 return {changes,error}
}

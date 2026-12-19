// Icefield editor and runtime. No dependency on hero scenes or other palettes.
import {indexAt,tileAB,project,tileHeight,stampCell,enabled} from './topology.mjs'
const base='/ice-props-1159i-v3/', integrity={"catalog.json":{"bytes":12329,"sha256":"da952acbda2db8dbf7a65c0aa0f7744c762700a2e55a18cc385d56a5c9376f6b"},"low.webp":{"bytes":24334,"sha256":"c2e12b1538168cef576e0170155878d4d301b7170f17aad1d59d8a1f5078ff8c"},"frost.webp":{"bytes":15098,"sha256":"3e4ae905ae7fa0fad5b1645c2e0d36a76adf11e07be10951048b310ed0865300"},"stone.webp":{"bytes":19690,"sha256":"b12697616fb2a6d9d285b1379aee410b7f5622c61255bd8b360d0b18643a5ed8"},"forest.webp":{"bytes":25454,"sha256":"39aace127a51dab48eeee1e9767ec46690e9b64a622189c61702641236bbf27d"},"bare.webp":{"bytes":10288,"sha256":"4c4d695bd2206560073dbfcd43b77d20e8aab67cc4ea52c874d98f26b5e16d27"},"yard.webp":{"bytes":13876,"sha256":"e18a7d934a5a989bad9366f30e51386cae8313daa3e3dfd01992a09261652089"},"rail.webp":{"bytes":8714,"sha256":"bb0fa3f3e615129dc2433c55f5130ed5fadb2a6d6a1016e03229167f0e610d2d"},"sample.webp":{"bytes":9422,"sha256":"09106794faf84bb0847c10f20f6c2f739618d84012ce7120d8c215bfb8a9816c"},"haul.webp":{"bytes":19304,"sha256":"86c6cef7dadde04686d2683b4128bae2be6fe1c8a2a14912e999b662ba323386"},"wreck.webp":{"bytes":9452,"sha256":"00d665ee05c1058469cca0ad36f0833a453c0d67c6eb303986e75d051dadb9b0"},"mark.webp":{"bytes":24808,"sha256":"693b824345cb14dd526e0292b85feb727f684e6c85d47bf9ee9b99b84a226382"}};
let catalog,single;
const pages=new Map(),requests=new Map(),canvases=new Map(),memo=new WeakMap();
async function bytes(file){
 const expected=integrity[file]; if(!expected)throw Error('点缀未登记');
 const r=await fetch(base+file);if(!r.ok)throw Error('点缀资源未就绪');
 const data=await r.arrayBuffer();
 if(data.byteLength!==expected.bytes||Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data)),v=>v.toString(16).padStart(2,'0')).join('')!==expected.sha256)throw Error('点缀校验失败');
 return data
}
export async function metadata(){
 if(!single)single=bytes('catalog.json').then(d=>catalog=JSON.parse(new TextDecoder().decode(d))).catch(e=>{single=null;throw e});
 return single
}
async function unpack(i){
 const {file,w,h}=catalog.pages[i],raw=await bytes(file);
 let data;
 if(typeof ImageDecoder!=='undefined'&&/Chrome\//.test(navigator.userAgent)){
  const {decodeLossless}=await import('/codex-rts-play/fronts/r10/0/lossless/transport.mjs');
  const result=await decodeLossless(raw);if(w!==result.width||h!==result.height)throw Error('点缀尺寸异常');data=result.data;
 }else{
  const img=new Image(),url=URL.createObjectURL(new Blob([raw],{type:'image/webp'}));
  try{img.src=url;await img.decode();if(w!==img.naturalWidth||h!==img.naturalHeight)throw Error('点缀尺寸异常');
   const cn=document.createElement('canvas');cn.width=w;cn.height=h;const ctx=cn.getContext('2d');ctx.drawImage(img,0,0);data=ctx.getImageData(0,0,w,h).data
  }finally{URL.revokeObjectURL(url)}
 }
 pages.set(i,{data,w,h})
}
function load(i){
 if(!requests.has(i))requests.set(i,unpack(i).catch(e=>{requests.delete(i);throw e}));
 return requests.get(i)
}
const code=p=>p.kind+'-'+p.variant;
function style(p){
 const row=catalog?.styles[code(p)];
 if(!row||p.facing!==(row.axis||'fixed'))throw Error('无效冰原款式或方向');
 return row
}
export async function prepare(theme){
 if(!theme||!Object.hasOwn(theme,'iceProps'))return;
 if(theme.skin!=='icefield-free-brush-private-v1')throw Error('点缀仅用于冰原');
 const props=verify(theme);
 if(!props.length)return;
 await metadata();
 const ids=new Set(props.flatMap(p=>Object.values(style(p).layers).map(d=>d[0])));
 await Promise.all([...ids].map(load))
}
function verify(theme){
 const list=theme.iceProps,ids=new Set();
 if(!Array.isArray(list)||list.length>1048576)throw Error('点缀记录无效');
 for(const p of list){
 if(!p||Object.keys(p).some(k=>!['id','cell','z','kind','variant','facing'].includes(k))||!Number.isSafeInteger(p.id)||p.id<=0||ids.has(p.id)||!Number.isSafeInteger(p.cell)||p.cell<0||![0,32,64].includes(p.z)||!Number.isInteger(p.variant)||typeof p.kind!=='string'||!/^([NI][0-8]|D[0-2])$/.test(p.kind))throw Error('点缀编号、款式或格锚无效');
 ids.add(p.id)
 }
 return list
}
export function extra(theme){
 if(!Object.hasOwn(theme,'iceProps'))return {};
 const list=verify(theme);
 return list.length?{iceProps:list.map(p=>{style(p);return {...p}})}:{}
}
function describe(map,p){
 const f=style(p),[a,b]=tileAB(map,p.cell),[da,db]=f.originAB,[x,y]=project([a+da,b+db]);
 const solid=f.order==='solid',tiles=(solid?f.block:[[0,0]]).map(([u,v])=>indexAt(map,a+u,b+v));
 return {...p,x,y,solid,tiles,f}
}
function model(map){
 const list=map.terrainTheme.iceProps;
 let state=memo.get(map);
 if(!state||list!==state.list||state.version!==map.terrainVersion){
  const rows=(list??[]).map(p=>describe(map,p)),all=new Map(),blocked=new Set();
  for(let row of rows)for(let i of row.tiles){all.set(i,row);if(row.solid)blocked.add(i)}
  memo.set(map,state={list,rows,all,blocked,version:map.terrainVersion,images:new Map(),chunks:new Map(),maxZ:map.tiles.reduce((z,t)=>Math.max(z,tileHeight(t)),0)})
 }
 return state
}
const present=map=>!!map?.terrainTheme?.iceProps?.length;
export function objects(map){return present(map)?model(map).rows:[]}
export function reserved(map,i){return present(map)&&model(map).all.has(i)}
export function blocked(map,i){return present(map)&&model(map).blocked.has(i)}
const coord=(map,i)=>i%map.width+','+Math.floor(i/map.width);
function bad(map,row){
 if(!row.tiles.length||!map.tiles[row.cell])return '点缀超出地图';
 for(const i of row.tiles){
  const t=map.tiles[i];
  if(!t||t.type!=='dirt'||t.grade||t.isRamp||tileHeight(t)!==row.z)return '请在同高的干燥平面放置，避开冰湖、深渊与坡道';
 }
 for(let r of map.terrainTheme.ramps)for(let l=-1;l<=r.stamp.rise/16+1;l++)for(let j=-1;j<=r.stamp.lanes;j++)if(row.tiles.includes(indexAt(map,...stampCell(r.stamp,l,j))))return '请留出坡口与护肩';
}
export function validate(map){
 if(!present(map))return;
 const seen=new Set();
 for(const row of objects(map)){
  const error=bad(map,row);if(error)throw Error(error);
  for(const i of row.tiles){if(seen.has(i))throw Error('点缀格重叠');seen.add(i)}
 }
}
export function changing(map,changes){
 if(present(map))for(let [i,t] of changes)if(reserved(map,i)&&(t.type!=='dirt'||t.grade||tileHeight(t)!==tileHeight(map.tiles[i])))return '请先移除该格点缀';
 return ''
}
export function apply(theme,props){
 const {iceProps,...rest}=theme;return props.length?{...rest,iceProps:props}:rest
}
export function plan(map,tool,cell,occupied,live){
 const list=map.terrainTheme.iceProps??[],existing=model(map).all.get(cell);
 if(['ice-move','ice-turn','ice-next'].includes(tool))return revise(map,tool,cell,occupied,live,list,existing);if(tool==='ice-remove')return existing?{props:list.filter(r=>r.id!==existing.id),cells:existing.tiles}:{error:'点选物件脚格以移除'};
 const [kind,n]=tool.slice(4).split('-'),variant=Number(n),f=catalog?.styles[kind+'-'+variant];
 if(!f||!Object.values(f.layers).every(d=>pages.has(d[0])))return {error:'请先选择点缀款式'};
 const id=list.reduce((id,r)=>Math.max(id,r.id+1),1),p={id,kind,variant,facing:f.axis||'fixed',cell,z:tileHeight(map.tiles[cell])},row=describe(map,p);
 let error=bad(map,row);
 if(!error&&row.tiles.some(i=>reserved(map,i)||occupied.has(coord(map,i))))error='占地冲突，请移除旧件或另选位置';
 if(!error&&row.solid)error=protectedCells(map,row,live);
 return {cells:row.tiles.filter(i=>i>=0),preview:row,error,...!error?{props:[...list,p]}:{}}
}
function protectedCells(map,row,world){
 const hs=world?.buildings??[],rs=world?.resourceNodes??[];
 for(let i of row.tiles){
  const [a,b]=tileAB(map,i),[x,y]=project([a,b]);
  for(let h of hs){
   const dx=x-h.x,dy=y-h.y;
   if(Math.abs(dx)<=104&&Math.abs(dy)<=82||dx>0&&dx<180&&Math.abs(dy)<56)return '请保留建筑入口、附件和起降净空';
   if(h.type!=='base')continue;
   for(let r of rs){
    const vx=r.x-h.x,vy=r.y-h.y,L=vx*vx+vy*vy,k=(dx*vx+dy*vy)/L;
    if(k>0&&k<1&&L<420*420&&Math.hypot(dx-vx*k,dy-vy*k)<30)return '请保留矿气采集通道'
   }
  }
 }
 return ''
}
export function point(map,x,y){
 if(!present(map))return false;
 return blocked(map,indexAt(map,Math.round((x-32)/64+(y-16)/32),Math.round((y-16)/32-(x-32)/64)))
}
export function segment(map,a,b){
 if(!present(map))return false;
 const x=(a.x-32)/64+(a.y-16)/32,y=(a.y-16)/32-(a.x-32)/64,dx=(b.x-a.x)/64+(b.y-a.y)/32,dy=(b.y-a.y)/32-(b.x-a.x)/64;
 const stop=1+Math.ceil(Math.abs(dx)+Math.abs(dy))+2;
 let i=Math.round(x),j=Math.round(y);
 for(let k=0;k<stop;k++){
  if(blocked(map,indexAt(map,i,j)))return true;
  const u=dx?(i+Math.sign(dx)*.5-x)/dx:Infinity,v=dy?(j+Math.sign(dy)*.5-y)/dy:Infinity;
  if(Math.min(u,v)>1)break;
  if(u<=v)i+=Math.sign(dx);if(v<=u)j+=Math.sign(dy)
 }
 return false
}
export function deliver(map,sent,send){
 if(!present(map))return;
 const ids=new Set(map.terrainTheme.iceProps.flatMap(p=>Object.values(style(p).layers).map(l=>l[0]))),delta=[];
 for(const i of ids)if(!sent.has('p'+i)){delta.push([i,pages.get(i)]);sent.add('p'+i)}
 if(delta.length){send({iceObjects:{catalog:sent.has('props')?null:catalog,delta}});sent.add('props')}
}
export function adopt(packet){catalog??=packet.catalog;for(let [i,d] of packet.delta)pages.set(i,d)}

const legacy=new Set("I3-1 I7-1 I2-1 I0-1 I8-1 N3-2 N7-2 N6-1 N5-2 D2-1".split(" "));
function parts(map,[ox,oy]){
 const list=[];
 for(let r of objects(map))for(let [role,l] of Object.entries(r.f.layers)){
  const shadow=role==='shadow';if(!shadow&&r.solid)continue;
  const [i,sx,sy,w,h,ax,ay]=l,x=r.x-ax-ox,y=r.y-r.z-ay-oy;
  if(x>=640||x+w<=0||y>=480||y+h<=0)continue;
  const id=code(r),rank=id==='N5-2'?(shadow?.35:.5):shadow?(r.solid||id==='I0-1'?1:-.1):0;
  list.push({r,shadow,rank,x,y,w,h,sx,sy,i,id,old:legacy.has(id)})
 }
 return list.sort((a,b)=>a.rank-b.rank||(a.r.y-a.r.z)-(b.r.y-b.r.z)||a.r.id-b.r.id)
}
export function signature(map,origin){
 return parts(map,origin).map(({r,id,x,y,shadow})=>[r.id,id,x,y,r.z,+shadow])
}
export function overlay(map,origin,frame){
 if(!present(map))return frame;
 const {parts:roles,data,depth,owners}=frame.result,ls=parts(map,origin),hits=new Map();
 for(const l of ls){
  const {r,x,y,w,h,sx,sy,i,shadow}=l,image=pages.get(i);
  for(let v=Math.max(0,y);v<Math.min(480,y+h);v++)for(let u=Math.max(0,x);u<Math.min(640,x+w);u++){
   const k=v*640+u,b=((v-y+sy)*image.w+u-x+sx)*4,a=image.data[b+3];
   if(!a||owners[k]<0||!data[4*k+3]||roles[k]!==1&&roles[k]!==2||depth[k]!==origin[1]+v+.5+2*r.z)continue;
   const tile=map.tiles[owners[k]];
   if(tile?.type!=='dirt'||tile.grade||tileHeight(tile)!==r.z)continue;
   let list=hits.get(k);if(!list)hits.set(k,list=[]);
   list.push({l,b,a,px:image.data})
  }
 }
 for(const [k,list] of hits){
  let win,exclusive=false;
  for(const h of list)if(h.l.shadow){
   if(!h.l.old)exclusive=true;
   if(!win||win.a<h.a||win.a===h.a&&(+win.l.old<+h.l.old||win.l.old===h.l.old&&h.l.r.id<win.l.r.id))win=h
  }
  for(const h of list)if(!h.l.shadow||!exclusive||win===h)for(let c=0;c<3;c++)data[4*k+c]=Math.round((data[4*k+c]*(255-h.a)+h.px[h.b+c]*h.a)/255)
 }
 return frame
}
function surface(id){
 if(!canvases.has(id)){
  const [i,x,y,w,h]=catalog.styles[id].layers.color,page=pages.get(i),cn=document.createElement('canvas');
  cn.width=w;cn.height=h;cn.getContext('2d').putImageData(new ImageData(page.data,page.w,page.h),-x,-y,x,y,w,h);
  canvases.set(id,cn)
 }
 return canvases.get(id)
}
export function preview(ctx,r){
 const im=surface(code(r)),l=r.f.layers.color;
 ctx.save();ctx.globalAlpha=.68;ctx.drawImage(im,r.x-l[5],r.y-r.z-l[6]);ctx.restore()
}
function clipped(map,r,terrain){
 const cache=model(map);
 if(cache.images.has(r.id))return cache.images.get(r.id);
 const im=surface(code(r)),l=r.f.layers.color,[,, ,w,h,ax,ay]=l;
 if(cache.maxZ<=r.z)return im;
 const base=r.x-ax,top=r.y-r.z-ay;
 let out=im,pixels;
 // Test the original terrain winner at each covered pixel. A shadow never wins depth.
 for(let i=0;i<w;i++){
  const wx=base+i,foot=Math.max(...r.tiles.map(t=>{const [x,y]=project(tileAB(map,t));return y+Math.max(0,16-Math.abs(x-wx-.5)/2)}));
  for(let j=0;j<h;j++){
   const wy=top+j,o=[Math.floor(wx/640)*640,Math.floor(wy/480)*480],key=o.join(',');
   if(!cache.chunks.has(key))cache.chunks.set(key,terrain(map,o).result);
   const surface=cache.chunks.get(key),t=(wy-o[1])*640+wx-o[0];
   if(surface.parts[t]>=2&&surface.depth[t]>wy+.5+2*r.z+.8&&surface.depth[t]>2*foot-wy-.5+.8){
    pixels??=im.getContext('2d').getImageData(0,0,w,h);pixels.data[4*(j*w+i)+3]=0
   }
  }
 }
 if(pixels){out=document.createElement('canvas');out.width=w;out.height=h;out.getContext('2d').putImageData(pixels,0,0)}
 if(!cache.release){cache.release=true;queueMicrotask(()=>{cache.chunks.clear();cache.release=false})}cache.images.set(r.id,out);return out
}
export function bodies(queue,ctx,map,camera,width,height,visible,sort,entry,terrain){
 for(let row of objects(map)){
  if(!row.solid)continue;
  const [,,,w,h,ax,ay]=row.f.layers.color,x=Math.round(row.x-ax-camera.cameraX),y=Math.round(row.y-row.z-ay-camera.cameraY);
  if(x>=width||x+w<=0||y>=height||y+h<=0||!visible(row.x,row.y))continue;
  const sortKey=sort({id:'ice-object:'+row.id,footprintTiles:row.tiles.map(i=>({tileX:i%map.width,tileY:Math.floor(i/map.width)})),fallbackX:row.x,fallbackY:row.y-row.z,mapData:map,occlusionMode:'structure'});
  queue.push(entry({sortKey,renderLegacy:()=>ctx.drawImage(clipped(map,row,terrain),x,y)}))
 }
}
export const label=tool=>tool==='ice-move'?'移动点缀':tool==='ice-turn'?'点缀转向':tool==='ice-next'?'切换款式':tool==='ice-remove'?'移除点缀':catalog?.styles[tool.slice(4)]?.name||'点缀';
export async function gallery(kind){
 const lib=await metadata(),rows=Object.entries(lib.styles).filter(([id])=>id[0]===kind);

 return rows.map(([id,f])=>({id,name:f.name,axis:f.axis||({'I6-1':'A','I6-2':'B','I6-3':'A→B','I6-4':'A 端'})[id]||'',solid:f.order==='solid'}))
}

const icons=new Map();
export async function icon(id){
 const d=catalog.styles[id]
 await Promise.all(Object.values(d.layers).map(l=>load(l[0])))
 if(!icons.has(id))icons.set(id,surface(id).toDataURL())
 return icons.get(id)
}

// An edit is one existing object transaction, even if its footprint changes.
const moving=new WeakMap()
export function clearMove(map){moving.delete(map)}
export function pickMove(map,cell){
 const row=model(map).all.get(cell)
 if(!row)return '请选择点缀的占地格'
 moving.set(map,{id:row.id,version:map.terrainVersion,list:map.terrainTheme.iceProps})
 return '已选 '+row.f.name+'，点选新位置。再次点击原格取消'
}
function revise(map,tool,cell,occupied,live,list,existing){
 const move=tool==='ice-move',selected=moving.get(map)
 if(move&&(!selected||selected.list!==list||selected.version!==map.terrainVersion))
  return {cells:existing?.tiles??[cell],pick:true,error:existing?'选择 '+existing.f.name:'请先选择要移动的点缀'}
 const old=move?list.find(v=>v.id===selected.id):list.find(v=>v.id===existing?.id)
 if(!old)return {error:'请选择点缀的占地格'}
 if(move&&existing?.id===old.id)return {cells:existing.tiles,cancel:true}
 const change={...old}
 if(move)Object.assign(change,{cell,z:tileHeight(map.tiles[cell])})
 else {
  const all=Object.keys(catalog.styles).filter(k=>k.startsWith(old.kind+'-')).sort()
  const at=all.indexOf(code(old))
  const next=all.slice(at+1).concat(all.slice(0,at)).find(k=>tool==='ice-next'||catalog.styles[k].axis&&catalog.styles[k].axis!==old.facing)
  if(!next)return {error:tool==='ice-next'?'此类只有一款':'该款无另一方向，请使用换款'}
  change.variant=Number(next.split('-')[1]);change.facing=catalog.styles[next].axis||'fixed'
 }
 const row=describe(map,change)
 let error=bad(map,row)
 if(!error&&row.tiles.some(i=>{const item=model(map).all.get(i);return item&&item.id!==old.id||occupied.has(coord(map,i))&&item?.id!==old.id}))error='新位置被占用'
 if(!error&&row.solid)error=protectedCells(map,row,live)
 if(!error&&row.solid&&live.units?.some(u=>row.tiles.some(i=>{const [x,y]=project(tileAB(map,i));return Math.abs(u.x-x)/32+Math.abs(u.y-y)/16<=1})))error='请避开单位'
 return {cells:row.tiles.filter(i=>i>=0),preview:row,error,...!error?{props:list.map(v=>v.id===old.id?change:v)}:{}}
}
export async function loadEdits(){
 const lib=await metadata()
 await Promise.all([...new Set(Object.values(lib.styles).flatMap(f=>Object.values(f.layers).map(v=>v[0])))].map(load))
}

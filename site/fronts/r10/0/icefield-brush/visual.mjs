import {terrainFetch as fetch,decodeLossless,mode,transfer} from '/codex-rts-play/fronts/r10/0/lossless/transport.mjs';
// The native atlas is 3072x2226. Decode only these pinned 8-bit straight
// RGBA leaves, never canvas pixels (premultiplication damages role/alpha).
import {tileAB} from './topology.mjs';
const directory='/icefield-brush/abyss-v3-r2/';
const W=640,H=480,atlasWidth=3072,atlasHeight=2226;
let art,ready;
async function exact(name){
 const r=await fetch(directory+name);
 if(!r.ok)throw Error('深渊原生图层未能读取。');
 return r;
}
export function loadCells(){
 if(!ready)ready=(async()=>{
  const [{select},reg,body,parts]=await Promise.all([
   import((s=>s.startsWith('/')?"/codex-rts-play/fronts/r10/0"+s:s)(directory+'source/select.mjs')),exact('registration.json').then(r=>r.json()),
   exact('materials/color.png').then(r=>r.arrayBuffer()),exact('materials/part.png').then(r=>r.arrayBuffer())]);
  if(reg.sheet[0]!==atlasWidth||reg.sheet[1]!==atlasHeight)throw Error('深渊图集登记不符。');
  const data=await decodeSheet(body);
  const raw=await decodeSheet(parts);
  const priority=new Uint8Array(atlasWidth*atlasHeight);
  for(let i=0,p=0;i<priority.length;i++,p+=4){
   if(data[p+3]!==raw[p+3]||data[p+3]&&(raw[p]<1||raw[p]>3))throw Error('深渊可见度或部位图不符。');
   priority[i]=raw[p+1];
  }
  art={reg,select,data,priority};
 })().catch(err=>{ready=null;throw err;});
 return ready;
}
function resolve(cells,seed){
 if(!cells.length)return {ok:true,jobs:[]};
 if(!art)throw Error('冰深渊原生接头尚未就绪。');
 return art.select(cells,art.reg,seed);
}
export function admissible(cells,seed){
 const out=resolve(cells,seed);
 return out.ok?'':out.reason;
}
export function makeModel(map){
 const ids=new Set(map.terrainTheme.abyssCells??[]),out=resolve(Array.from(ids,i=>tileAB(map,i)),map.terrainTheme.seed);
 if(!out.ok)throw Error(out.reason);
 const jobs=out.jobs.map(({x,y,id})=>{
  const [sx,sy,w,h]=art.reg.pieces[id].rect;
  return {x,y,id,sx,sy,w,h};
 });
 return {ids,jobs};
}
export function visualPlan(map,{ids,jobs},[ox,oy]){
 // Only spatially filter jobs after the entire native cell set was joined.
 const hits=jobs.filter(({x,y,w,h})=>x<ox+W&&x+w>ox&&y<oy+H&&y+h>oy);
 if(!hits.length)return null;
 const protectedIds=[];
 for(let i=0;i<map.tiles.length;i++){
  const t=map.tiles[i];
  if(t.type==='dirt'&&!t.grade&&!t.elevation&&!t.isRamp||ids.has(i))continue;
  const [a,b]=tileAB(map,i),x=32*(a-b),y=16*(a+b);
  if(x+64>ox&&x<ox+W&&y+32>oy&&y<oy+H)protectedIds.push(i);
 }
 return {ids,hits,key:['abyss-v3-r2',hits.map(j=>[j.id,j.x,j.y]),protectedIds]};
}
export function paintCells(map,frame,[ox,oy],plan){
 if(!plan)return;
 const {data,owners,parts,depth}=frame.result;
 const {data:color,priority}=art;
 const winner=new Uint32Array(W*H);
 let low=W*H,high=-1;
 for(const {x,y,sx,sy,w,h} of plan.hits){
  const right=Math.min(x+w,ox+W),bottom=Math.min(y+h,oy+H),start=Math.max(x,ox);
  for(let wy=Math.max(y,oy);wy<bottom;wy++){
   let from=(sy+wy-y)*atlasWidth+sx+start-x,i=(wy-oy)*W+start-ox;
   for(let wx=start;wx<right;wx++,i++,from++){
    const alpha=color[4*from+3];if(!alpha)continue;
    const old=winner[i]-1;
    if(old>=0){
     // Every G byte participates. Ties keep the earliest registered job.
     if(alpha*256+priority[from]<=color[4*old+3]*256+priority[old])continue;
    }
    winner[i]=from+1;
    if(i<low)low=i;
    if(i>high)high=i;
   }
  }
 }
 for(let i=low;i<=high;i++){
  const source=winner[i]-1;
  if(source<0||parts[i]!==1||depth[i]!==oy+Math.floor(i/W)+.5)continue;
  const owner=owners[i],tile=map.tiles[owner];
  if(!tile||tile.elevation||tile.grade||tile.isRamp||tile.surface||tile.soil||
     (tile.type!=='dirt'&&!plan.ids.has(owner)))continue;
  const dst=4*i,p=4*source,a=color[p+3];
  for(let c=0;c<3;c++)data[dst+c]=Math.round((color[p+c]*a+data[dst+c]*(255-a))/255);
 }
}

async function decodeSheet(buffer){
 if(new Uint8Array(buffer)[0]===82){
  const image=await decodeLossless(buffer);
  if(image.width!==atlasWidth||image.height!==atlasHeight)throw Error("Abyss dimensions");
  return new Uint8Array(image.data.buffer);
 }
 const input=new Uint8Array(buffer),view=new DataView(buffer);
 if(input.length<33||input.slice(0,8).join()!=='137,80,78,71,13,10,26,10')
  throw Error('Invalid native cliff PNG signature');
 const w=view.getUint32(16),h=view.getUint32(20),channels=input[25]===6?4:input[25]===2?3:input[25]===0?1:0;
 if(!channels||input[24]!==8||input[26]||input[27]||input[28]||w!==atlasWidth||h!==atlasHeight||channels!==4)
  throw Error('Unexpected approved PNG format');
 const chunks=[];
 for(let i=8;i+12<=input.length;){
  const n=view.getUint32(i),kind=String.fromCharCode(...input.subarray(i+4,i+8));
  if(i+12+n>input.length)throw Error('Truncated approved PNG');
  if(kind==='IDAT')chunks.push(input.subarray(i+8,i+8+n));
  if(kind==='IEND')break;
  i+=n+12;
 }
 const stream=new Blob(chunks).stream().pipeThrough(new DecompressionStream('deflate'));
 const bytes=new Uint8Array(await new Response(stream).arrayBuffer());
 const stride=w*channels;
 if(bytes.length!==h*(stride+1))throw Error('Incorrect approved PNG rows');
 const decoded=new Uint8Array(stride*h);
 function paeth(a,b,c){
  const p=a+b-c,d1=Math.abs(p-a),d2=Math.abs(p-b),d3=Math.abs(p-c);
  return d1<=d2&&d1<=d3?a:d2<=d3?b:c;
 }
 for(let y=0,read=0;y<h;y++){
  const filter=bytes[read++];
  if(filter>4)throw Error('Unknown approved PNG filter');
  for(let x=0;x<stride;x++){
   const i=y*stride+x,a=x>=channels?decoded[i-channels]:0,b=y?decoded[i-stride]:0,c=y&&x>=channels?decoded[i-stride-channels]:0;
   const base=filter===0?0:filter===1?a:filter===2?b:filter===3?(a+b)>>1:paeth(a,b,c);
   decoded[i]=bytes[read++]+base;
  }
 }
 return decoded;
}

export function cellPacket(){const {select,...raw}=art;return raw}
export async function adoptCells(raw){art={...raw,select:(await import((s=>s.startsWith('/')?"/codex-rts-play/fronts/r10/0"+s:s)(directory+'source/select.mjs'))).select}}

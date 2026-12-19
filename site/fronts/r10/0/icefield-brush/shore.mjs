import {book,artSheet} from '/codex-rts-play/fronts/r10/0/icefield-brush/seasonal.mjs'
import {terrainFetch as fetch,decodeLossless,mode,transfer} from '/codex-rts-play/fronts/r10/0/lossless/transport.mjs';
// The build appends the exact ART selector (selectLakeJobs) and asset dimensions.
import {decodeApprovedPng} from '/codex-rts-play/fronts/r10/0/frontier-relief/straight-png.mjs';
import {tileAB,tileHeight} from './topology.mjs';

const WIDTH=640, HEIGHT=480, ROOT='/icefield-brush/shore/';
const worldMod=(n,m)=>((n%m)+m)%m;
const shadowColor=[17,35,50];
const roundEven=n=>{
 const low=Math.floor(n);
 return n-low===.5?low+(low&1):Math.round(n);
};
const div255=n=>((n>>8)+n)>>8;
let assets,load;

export function loadShore() {
 if(!load)load=(async()=>{
  const values=await Promise.all(shoreAssetPins.map(async ({name,size})=>{
   const response=await fetch(ROOT+name);
   if(!response.ok)throw Error('冰湖原生素材无法读取。');
   if(!size)return response.json();
   const image=await decodeApprovedPng(await response.arrayBuffer());
   if(image.width!==size[0]||image.height!==size[1])throw Error('冰湖素材尺寸错误。');
   return image;
  }));
  const [color,part,face,depth,ice,turn,role,library]=values;
  if(library.sprites.length!==216||ice.width!==768||ice.height!==416)throw Error('冰湖图集登记不符。');
  assets={color,part,face,depth,ice,turn,role,sprites:new Map(library.sprites.map(sprite=>[sprite.id,sprite]))};
 })().catch(error=>{load=null;throw error;});
 return load;
}

function addBounds(chunks,value,x,y,w,h){
 for(let cy=Math.floor(y/HEIGHT)*HEIGHT;cy<y+h;cy+=HEIGHT)for(let cx=Math.floor(x/WIDTH)*WIDTH;cx<x+w;cx+=WIDTH){
  const key=cx+','+cy;
  if(!chunks.has(key))chunks.set(key,[]);
  chunks.get(key).push(value);
 }
}
export function shoreModel(map) {
 const cells=new Set(), coords=[], chunks=new Map(), protectedChunks=new Map();
 for(const [i,tile] of map.tiles.entries()){
  if(tile.type==='rock'){cells.add(i);coords.push(tileAB(map,i));}
 }
 if(coords.length){
  if(!assets)throw Error('冰湖原生渲染未准备完成。');
  const native=selectLakeJobs(coords,map.terrainTheme.seed),byVertex=new Map(native.map(q=>[q.ij.join(),q])),reg=book.modules.shore
  for(const q of native){
   if(q.mask!==12||q.floe)continue
   const [i,j]=q.ij,line=[-1,0,1,2,3].map(d=>byVertex.get([i+d,j].join()))
   if(!line.every(p=>p?.mask===12&&p.role==='straight')||!reg.allowed.some(ids=>ids.every((s,k)=>line[k+1].id===s&&!line[k+1].floe)))continue
   const floe={i,j,ids:line.slice(1,4).map(p=>p.id)}
   for(const p of line.slice(1,4))p.floe=floe
  }
  for(const job of native){
   const sprite=job.mask===15?null:assets.sprites.get(job.id);
   if(!sprite&&job.mask!==15)throw Error('冰湖缺少已登记的岸线连接片。');
   const [x,y]=job.xy;
   addBounds(chunks,{...job,sprite},x,y,64,sprite?54:32);
  }
  for(const [i,tile] of map.tiles.entries()){
   if(!tileHeight(tile)&&!tile.grade&&!tile.isRamp)continue;
   const [a,b]=tileAB(map,i);
   addBounds(protectedChunks,i,32*(a-b),16*(a+b),64,32);
  }
 }
 return {cells,chunks,protectedChunks};
}
function lookupBounds(chunks,[x,y]){
 if(x%WIDTH===0&&y%HEIGHT===0)return chunks.get(x+','+y)??[];
 const set=new Set();
 for(let cy=Math.floor(y/HEIGHT)*HEIGHT;cy<y+HEIGHT;cy+=HEIGHT)
  for(let cx=Math.floor(x/WIDTH)*WIDTH;cx<x+WIDTH;cx+=WIDTH)
   for(const value of chunks.get(cx+','+cy)??[])set.add(value);
 return [...set];
}
export function shorePlan({chunks,protectedChunks},origin) {
 const [ox,oy]=origin;
 const jobs=lookupBounds(chunks,origin).filter(({sprite,xy:[x,y]})=>
  x<ox+WIDTH&&ox<x+64&&y<oy+HEIGHT&&oy<y+(sprite?54:32)).sort((a,b)=>a.ij[0]-b.ij[0]||a.ij[1]-b.ij[1]);
 return {jobs,signature:jobs.length?[jobs.map(j=>[j.id,j.ij,j.floe?.i]),lookupBounds(protectedChunks,origin).sort((a,b)=>a-b)]:null};
}

function visit(job,origin,height,apply) {
 const [ox,oy]=origin,[x,y]=job.xy;
 for(let wy=Math.max(oy,y);wy<Math.min(oy+HEIGHT,y+height);wy++){
  const base=(wy-oy)*WIDTH-ox;
  for(let wx=Math.max(ox,x);wx<Math.min(ox+WIDTH,x+64);wx++)apply(base+wx,wx-x,wy-y,wx,wy);
 }
}
function over(out,p,r,g,b,alpha){
 if(!alpha)return;
 if(alpha===255){out[p]=r;out[p+1]=g;out[p+2]=b;out[p+3]=255;return;}
 const blend=out[p+3]*(255-alpha),a255=alpha*255+blend;
 const primary=Math.floor(alpha*255*255*128/a255),secondary=255*128-primary;
 out[p]=div255(r*primary+out[p]*secondary+16384)>>7;
 out[p+1]=div255(g*primary+out[p+1]*secondary+16384)>>7;
 out[p+2]=div255(b*primary+out[p+2]*secondary+16384)>>7;
 out[p+3]=div255(a255+128);
}
const nativeDiamond=(x,y)=>Math.abs((x+.5-32)/64+(y+.5-16)/32)<.5&&
 Math.abs((y+.5-16)/32-(x+.5-32)/64)<.5;

export function paintShore(map,frame,origin,jobs) {
 if(!jobs.length)return;
 const {data,parts,depth,owners}=frame.result;
 const {color,part,face,depth:faceDepth,ice,turn,role}=assets;
 const layer=new Uint8Array(WIDTH*HEIGHT*4), optical=new Uint8Array(layer.length);
 const covered=[], priority=new Uint8Array(WIDTH*HEIGHT).fill(255), picked=new Int32Array(WIDTH*HEIGHT);
 const turns=new Set()
 const audit={masks:{},variants:{},nativeReceivers:0,protectedRejected:0,face:0,turn:0};
 for(const job of jobs){
  const {sprite,mask,id}=job;
  audit.masks[mask]=(audit.masks[mask]??0)+1;
  audit.variants[id]=(audit.variants[id]??0)+1;
  visit(job,origin,32,(i,x,y,wx,wy)=>{
   const p=i*4;
   const s=sprite?((sprite.rect[1]+y)*color.width+sprite.rect[0]+x)*4:-1;
   if(sprite?part.data[s+3]!==255:!nativeDiamond(x,y))return;
   const tile=map.tiles[owners[i]];
   if(parts[i]!==1||depth[i]!==wy+.5||!tile||tileHeight(tile)||tile.grade||tile.isRamp||
      tile.type!=='dirt'&&tile.type!=='rock'){audit.protectedRejected++;return;}
   const pixel=(worldMod(wy,ice.height)*ice.width+worldMod(wx,ice.width))*4;
   covered.push(i);
   optical[p]=sprite?part.data[s]:255;
   optical[p+1]=sprite?part.data[s+1]:0;
   optical[p+2]=sprite?part.data[s+2]:20;
   optical[p+3]=255;
   if(!sprite){
    layer.set(ice.data.subarray(pixel,pixel+4),p);
    return;
   }
   const edge=color.data[s+3]/255,wet=optical[p]/255*(1-edge),alpha=edge+wet;
   if(!alpha)return;
   const shadow=optical[p+1]/255;
   for(let c=0;c<3;c++){
    const water=ice.data[pixel+c]*(1-shadow)+shadowColor[c]*shadow;
    layer[p+c]=roundEven((water*wet+color.data[s+c]*edge)/alpha);
   }
   layer[p+3]=roundEven(alpha*255);
  });
 }
 for(const job of jobs){
  if(!job.sprite)continue;
  visit(job,origin,54,(i,x,y)=>{
   if(!optical[i*4])return;
   const [ax,ay]=job.sprite.faceRect, s=((ay+y)*face.width+ax+x)*4;
   const value=faceDepth.data[s];
   if(value>=priority[i]||!roundEven(face.data[s+3]*optical[i*4]/255))return;
   priority[i]=value; picked[i]=s;
  });
 }
 for(const i of covered){
  if(priority[i]===255)continue;
  const p=i*4,s=picked[i],a=roundEven(face.data[s+3]*optical[p]/255);
  over(layer,p,face.data[s],face.data[s+1],face.data[s+2],a);
  if(a>127)optical[p+2]=96+priority[i];
  audit.face++;
 }
 for(const job of jobs){
  if(!job.sprite?.sourceCorner)continue;
  visit(job,origin,32,(i,x,y)=>{
   const p=i*4;
   if(!optical[p+3])return;
   const [ax,ay]=job.sprite.rect, s=((ay+y)*turn.width+ax+x)*4, a=turn.data[s+3];
   if(!a)return;
   over(layer,p,turn.data[s],turn.data[s+1],turn.data[s+2],a);
   if(a>127)optical[p+2]=32*role.data[s]+optical[p+2]%32;
   turns.add(i);audit.turn++;
  });
 }
 for(const win of new Set(jobs.map(q=>q.floe).filter(Boolean))){
  const reg=book.modules.shore,x0=32+32*(win.i-win.j)+reg.offset[0],y0=16*(win.i+win.j)+reg.offset[1]
  for(let y=y0;y<y0+reg.rect[3];y++)for(let x=x0;x<x0+reg.rect[2];x++){
   const u=x-origin[0],v=y-origin[1]
   if(u<0||v<0||u>=WIDTH||v>=HEIGHT)continue
   const i=v*WIDTH+u,p=i*4
   if(optical[p]!==255||priority[i]!==255||turns.has(i)||layer[p+3]!==255)continue
   const src=artPoint(reg,win.i,win.j,x,y)
   if(src>=0)overlayRGB(layer,p,src)
  }
 }
 for(const i of covered){
  const p=i*4,a=layer[p+3];
  if(!a)continue;
  over(data,p,layer[p],layer[p+1],layer[p+2],a);
  audit.nativeReceivers++;
 }
 frame.lakeAudit=audit;
 return {rgba:layer,parts:optical};
}

const shoreAssetPins=[{"name":"color.png","size":[768,576]},{"name":"parts.png","size":[768,576]},{"name":"face.png","size":[768,972]},{"name":"face-depth.png","size":[768,972]},{"name":"ice.png","size":[768,416]},{"name":"turn.png","size":[768,576]},{"name":"turn-role.png","size":[768,576]},{"name":"library.json"}];
// World-space selector for the approved Z0 frozen lake.
// BLAKE2s-32 compression is shared with the approved icefield cliff selector.
const iv = [0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
const permutations = [
  '0123456789abcdef','ea489fd61c02b753','b8c052fdae367194','7931dcbe265a40f8',
  '905724afe1bc683d','2c6a0b834d75fe19','c51fed4a0763928b','db7ec13950f4862a',
  '6fe9b308c2d714a5','a2847615fb9e3cd0',
].map(row => [...row].map(hex => parseInt(hex, 16)));
const rotateRight = (n, k) => (n >>> k) | (n << (32-k));
const mod = (n, period) => ((n % period) + period) % period;

// The reviewed Python selector used a four-byte BLAKE2s digest of a short ASCII tuple.
function shoreHash(seed, i, j) {
  const fmt = value => typeof value === 'string' ? "'" + value + "'" : String(value);
  const input = '(' + [seed,'shore',i,j].map(fmt).join(', ') + ')';
  const words = new Uint32Array(16);
  if (input.length > 64) throw new RangeError('registry input exceeds one BLAKE2s block');
  for (let i=0;i<input.length;i++) words[i>>2] |= input.charCodeAt(i) << (8*(i%4));
  const initial = [...iv];
  initial[0] ^= 0x01010004;
  const v = [...initial,...iv];
  v[12] ^= input.length;
  v[14] ^= 0xffffffff;
  function mix(a,b,c,d,x,y) {
    v[a] = (v[a]+v[b]+x) >>> 0;
    v[d] = rotateRight(v[d]^v[a],16);
    v[c] = (v[c]+v[d]) >>> 0;
    v[b] = rotateRight(v[b]^v[c],12);
    v[a] = (v[a]+v[b]+y) >>> 0;
    v[d] = rotateRight(v[d]^v[a],8);
    v[c] = (v[c]+v[d]) >>> 0;
    v[b] = rotateRight(v[b]^v[c],7);
  }
  for (const s of permutations) {
    mix(0,4,8,12, words[s[0]],words[s[1]]); mix(1,5,9,13, words[s[2]],words[s[3]]);
    mix(2,6,10,14,words[s[4]],words[s[5]]); mix(3,7,11,15,words[s[6]],words[s[7]]);
    mix(0,5,10,15,words[s[8]],words[s[9]]); mix(1,6,11,12,words[s[10]],words[s[11]]);
    mix(2,7,8,13,words[s[12]],words[s[13]]); mix(3,4,9,14,words[s[14]],words[s[15]]);
  }
  const h = initial[0]^v[0]^v[8];
  return ((h<<24)|((h&0xff00)<<8)|((h>>>8)&0xff00)|(h>>>24)) >>> 0;
}


const quadrants = [[-1,-1],[0,-1],[0,0],[-1,0]];
const neighbors = [[-1,0],[1,0],[0,-1],[0,1]];
const key = (a,b) => a + ',' + b;

export function selectLakeJobs(cells, seed) {
  if (!Number.isInteger(seed) || seed < 0 || seed > 0xffffffff) throw new RangeError('uint32 world seed');
  const wet = new Set();
  const vertices = new Map();
  for (const [a,b] of cells) {
    if (!Number.isSafeInteger(a) || !Number.isSafeInteger(b)) throw new RangeError('integer native AB');
    wet.add(key(a,b));
    for (const [da,db] of quadrants) {
      const i = a-da, j = b-db;
      vertices.set(key(i,j),[i,j]);
    }
  }
  const ordered = [...vertices.values()].sort(([a,b],[c,d]) => a-c || b-d);
  return ordered.map(([i,j]) => {
    const quarters = quadrants.map(([da,db]) => [i+da,j+db]);
    const mask = quarters.reduce((m,[a,b],bit) => wet.has(key(a,b)) ? m | (1 << bit) : m, 0);
    const count = quarters.filter(([a,b]) => wet.has(key(a,b))).length;
    let role = ['','convex','straight','concave','floor'][count];
    if (mask === 5 || mask === 10) role = 'two-convex';
    const x = 32 + 32*(i-j), y = 16*(i+j);
    let id = 'ice';
    if (mask !== 15) {
      const phase = mod(x/32 + seed%4, 4);
      id = 'q'+mask+'-p'+phase+'-v'+(shoreHash(seed,i,j)%3);
      if (count === 1) {
        const [a,b] = quarters.find(([u,v]) => wet.has(key(u,v)));
        if (neighbors.every(([da,db]) => !wet.has(key(a+da,b+db)))) id += '-shallow';
      }
    }
    return {id,mask,role,ij:[i,j],ABZ:[i-.5,j-.5,0],xy:[x-32,y-16]};
  });
}


export function shorePacket(){return assets}
export function adoptShore(value){assets=value}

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

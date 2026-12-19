// Immutable native V14.88 phase, rock type remains a gameplay property of MapTile.
const dirs=[[1,0],[0,1],[-1,0],[0,-1]],add=([a,b],[x,y],s=1)=>[a+x*s,b+y*s],off=([a,b])=>[32*(a-b),16*(a+b)],xy=p=>add([32,16],off(p));
const randXY=(s,a,b,k)=>{let t=(s^Math.imul(a,8191)^Math.imul(-35443,b)^Math.imul(k,131177))>>>0;t=Math.imul(t^(t>>>16),0x7feb352d);t=Math.imul(t^(t>>>15),0x846ca68b);return (t^t>>>16)>>>0};
const rand=(s,[a,b],k)=>randXY(s,a,b,k);
function layout(cells){return {cells}}
function plan(type,seed,P){let scene=layout(type),{cells}=scene,all=new Set(cells.map(String)),has=q=>all.has(String(q)),used=new Set,ops=[],own={},R=(p,k)=>rand(seed,p,k),degree=p=>dirs.filter(e=>has(add(p,e))).length;
function emit(id,ab,shift=[0,0],tag=''){let proto=P[id],limits=[];for(let g of proto.cells){let p=add(ab,g);for(let [i,d] of dirs.entries())if(!has(add(p,d))&&has(add(p,d,2)))limits.push([i%2,i<2?1:-1,32*g[i%2]])}
function fits(it,u){return limits.every(([axis,s,v])=>s*(it.support[axis][s>0?1:0]+u[1]+(axis?-.5:.5)*u[0]-v)<=25.5)}
if(limits.length&&!fits(proto,shift)){
if(tag==='primary'){let pick;for(let v of [id,...Object.keys(P).filter(z=>P[z].span===proto.span&&P[z].axis===proto.axis&&P[z].role==='slab'&&z!==id)]){for(let t of [0,1,2,3,4,5,6,7,8,-1,-2])if(fits(P[v],[0,t])){pick=[v,[0,t]];break}if(pick)break}
if(pick){[id,shift]=pick}else if(proto.span>1){for(let g of proto.cells)emit('B1-2',add(ab,g),[0,0],'primary');return}else throw Error('missing clearance '+id)}else if(!['shared','fill'].includes(tag))return}
let at=add(xy(ab),shift);ops.push({id,ab,shift,at,tag})}
for(let p of cells){let n=degree(p);if(n)emit('bed'+(R(p,2)%4),p,[R(p,20)%5-2,0]);for(let [i,d] of dirs.entries()){
let q=add(p,d),e=dirs[(i+1)%4],v=add(p,e),M=off(d).map(t=>t/2),T=off(e).map(t=>t/2),j=R(p,40+i);
if(has(q)){if(i<2)emit('link'+(R(p,70+i)%4),p,M,'shared');if(has(v)&&!has(add(q,e)))emit('in'+i+'-'+j%3,p,add(M,T).map(t=>Math.round(.77*t)),'concave');if(i===0&&has(v)&&has(add(q,e)))emit('bed'+(R(p,120+i)%4),p,add(M,T),'fill');continue}
if(!has(v)&&n&&j%4!==2)emit('tip'+i+'-'+j%3,p,add(M,T).map(t=>Math.round(.76*t)),'convex');
if(n&&j%9<=3&&!has(add(p,d,2))){let s=(R(p,311+i)%109-54)/64;let q=add(M,T,s).map(t=>Math.round(t*(.94+(j%7)*.032)));emit('talus'+(j%4),p,q,'apron');if(j%2===0)emit('chip'+(R(p,273+i)%16),p,add(q,M,.58).map(Math.round),'outlier')}
if(j%10<7){let f=(j%71-35)/55;let disp=add(M,T,f).map(t=>Math.round(t*(.81+(j>>7&7)*.035)));emit('chip'+(R(p,60+i)%16),p,disp,'flank');if(j%7<2)emit('chip'+(R(p,100+i)%12+4),p,add(disp,[j%9-4,3]),'cluster')}
}}
const region=([a,b])=>Math.floor(a/8)*16384+Math.floor(b/8),blocks=new Map();for(const p of cells){let k=region(p);if(!blocks.has(k))blocks.set(k,[]);blocks.get(k).push(p)}for(const cells of blocks.values()){let peaks=[];own={};let order=cells.slice().sort((p,q)=>R(p,13)-R(q,13));for(let p of order){if(peaks.length>=Math.min(1,Math.round(cells.length/22))||degree(p)<3||dirs.some(d=>!has(add(p,d))&&has(add(p,d,2)))||peaks.some(v=>Math.hypot(p[0]-v[0],p[1]-v[1])<3))continue;peaks.push(p);used.add(String(p));own[p]='C1-0';emit('C1-0',p,[0,0],'primary')}
for(let p of order){if(used.has(String(p)))continue;let opts=[];for(let i=0;i<2;i++)for(let n=2;n<=4;n++)for(let t=0;t<n;t++){let a=add(p,dirs[i],-t),g=Array.from({length:n},(_,k)=>add(a,dirs[i],k));if(g.every(v=>region(v)===region(p)&&has(v)&&!used.has(String(v))))opts.push({a,n,i,g,sort:R(a,90+i+n*5)%100+(n===3?32:n===4?22:0)})}
opts.sort((p,q)=>q.sort-p.sort);let {a,n,i,g}=opts.length&&R(p,15)%8!==0?opts[0]:{a:p,n:1,i:-1,g:[p]};let choices=n===1?['B1-0','B1-1','B1-2','B1-3','B1-4']:Object.keys(P).filter(x=>x.startsWith('B'+n+'-'+i+'-'));let prev=new Set(g.flatMap(q=>dirs.map(d=>own[add(q,d)])));let fresh=choices.filter(id=>!prev.has(id));if(fresh.length)choices=fresh;let id=choices[R(a,80)%choices.length];if(n===1&&R(a,81)%6===0&&!peaks.length&&!prev.has('C1-0')){id='C1-0';peaks.push(a)}if(n===1&&degree(a)&&R(a,82)%16===0&&id!=='C1-0')id='A1-0';for(let q of g){own[q]=id;used.add(String(q))}let shift=[R(a,83)%5-2,R(a,84)%3-1];emit(id,a,shift,'primary')}
}ops.sort((a,b)=>P[a.id].z-P[b.id].z||a.at[1]-b.at[1]||a.at[0]-b.at[0]);return {...scene,seed,ops}}


const mod=(a,n)=>((a%n)+n)%n;
const blend=(a,b,t)=>Math.round(a+(b-a)*t);
// A page reuses the same low-frequency lattice vertices for adjacent pixels.
function pageOctave(seed,x0,y0,width,height,sx,sy,salt){
 const minX=Math.floor(x0/sx),minY=Math.floor(y0/sy);
 const columns=Math.floor((x0+width-1)/sx)+2-minX;
 const rows=Math.floor((y0+height-1)/sy)+2-minY;
 const lattice=new Float64Array(columns*rows);
 for(let j=0;j<rows;j++)for(let i=0;i<columns;i++){
  lattice[j*columns+i]=randXY(seed,minX+i,minY+j,salt)/2147483648-1;
 }
 const col=new Int32Array(width),row=new Int32Array(height);
 const uf=new Float64Array(width),vf=new Float64Array(height);
 for(let i=0;i<width;i++){
  const x=(x0+i)/sx, ix=Math.floor(x);
  col[i]=ix-minX;uf[i]=x-ix;
 }
 for(let j=0;j<height;j++){
  const y=(y0+j)/sy,iy=Math.floor(y);
  row[j]=(iy-minY)*columns;vf[j]=y-iy;
 }
 return (i,j)=>{
  const at=row[j]+col[i],u=uf[i],v=vf[j];
  return (1-v)*(lattice[at]*(1-u)+lattice[at+1]*u)+v*(lattice[at+columns]*(1-u)+lattice[at+columns+1]*u);
 };
}
function pageNoise(seed,x0,y0,width,height,salt){
 const coarse=pageOctave(seed,x0,y0,width,height,47,31,salt);
 const middle=pageOctave(seed,x0,y0,width,height,13,8,salt+5);
 const fine=pageOctave(seed,x0,y0,width,height,4,3,salt+7);
 return (i,j,x,y)=>coarse(i,j)*8+middle(i,j)*4+fine(i,j)*2+(randXY(seed,x,y,salt+19)/2147483648-1)*1.4;
}
function score(n,l,r,s,u,lw,rw,sw,uw){
 return (n===l?lw:0)+(n===r?rw:0)+(n===s?sw:0)+(n===u?uw:0);
}
function vote(x,y,at,base,noiseX,noiseY,i,j){
 const X=x+noiseX(i,j,x,y),Y=y+.74*noiseY(i,j,x,y);
 const A=Math.fround((X-216)/64+(Y-124)/32),B=Math.fround(-(X-216)/64+(Y-124)/32),a=Math.floor(A),b=Math.floor(B);
 const f=A-a,t=B-b,l=at(a,b)??base,r=at(a+1,b)??base,s=at(a,b+1)??base,u=at(a+1,b+1)??base;
 if(l===r&&l===s&&l===u)return l;
 const lw=(1-f)*(1-t),rw=f*(1-t),sw=t*(1-f),uw=f*t;
 let id=l,best=score(l,l,r,s,u,lw,rw,sw,uw);
 if(r!==l){const v=score(r,l,r,s,u,lw,rw,sw,uw);if(v>best){id=r;best=v}}
 if(s!==l&&s!==r){const v=score(s,l,r,s,u,lw,rw,sw,uw);if(v>best){id=s;best=v}}
 if(u!==l&&u!==r&&u!==s&&score(u,l,r,s,u,lw,rw,sw,uw)>best)id=u;
 return id;
}
const cache=new Map();
const tileKey=(a,b)=>a*16384+b;
const PW=128,PH=96,H=30,W=PW+2*H,L=PH+2*H,N=W*L;
export function fiveGround(map,old,pictures,metadata,seed){
 const [ochre,brown,dry,grass,detail,rock]=pictures;
 const raw=pictures.slice(0,4).map(im=>new Uint32Array(im.data.buffer));
 const offsets=raw.map((_,i)=>[(seed===48271?654:302)+i*109,(seed===48271?472:301)+i*96]);
 const pixels=(id,x,y)=>{
  const [dx,dy]=offsets[id],v=y+108+dy,u=x+184+dx+192*Math.floor(v/416);
  return raw[id][mod(u,576)+576*mod(v,416)];
 };
 // Every map tile has A = col + ceil(row / 2), B = floor(row / 2) - col.
 // Compact native coordinate tables also hold lazy decisions for eligible home cells.
 const columns=map.width+Math.ceil((map.height-1)/2);
 const rows=map.width+Math.floor((map.height-1)/2);
 const minB=1-map.width;
 const count=columns*rows;
 const zones=Array.from({length:3},()=>new Int8Array(count).fill(-1));
 const extras=[[],[],[]],ops=[[],[],[]],material=new Int8Array(map.tiles.length).fill(-1);
 const lookups=zones.map(zone=>(a,b)=>{
  const row=b-minB;
  if(a>=0&&a<columns&&row>=0&&row<rows){
   const value=zone[a+row*columns];if(value!==-1)return value;
  }
 });
 const lookupIndex=(a,b)=>a+(b-minB)*columns;
 const pageKeys=[new Map(),new Map(),new Map()],bound=[[],[],[]],rockSites=[[],[],[]];
 for(let i=0;i<map.tiles.length;i++){
  const t=map.tiles[i],e=t.elevation??0;
  if(t.isRamp||t.grade||t.rampDirection||t.rampSegment||e!==0&&e!==8&&e!==4)continue;
  const z=e===4?2:+(e===8),y=Math.floor(i/map.width),a=i%map.width+Math.ceil(y/2),b=y-a;
  const v=t.type==='rock'?4:t.type==='grass'?3:t.soil??0;
  material[i]=v;zones[z][lookupIndex(a,b)]=v;
  if(v)extras[z].push([a,b,v]);if(v===4)rockSites[z].push([a,b]);
 }
 for(let z=0;z<3;z++){
  const P=metadata.rock,sites=rockSites[z];
  if(sites.length)ops[z]=plan(sites,seed,P).ops;
  const mark=(x,y,dx,dy)=>{
   for(let j=Math.floor((y-dy)/PH);j<=Math.floor((y+dy)/PH);j++)for(let i=Math.floor((x-dx)/PW);i<=Math.floor((x+dx)/PW);i++)pageKeys[z].set(tileKey(i,j),true)
  };
  for(let [a,b,v] of extras[z]){const [x,y]=xy([a,b]);mark(x,y,v===4?168:88,v===4?105:56)}
  for(const op of ops[z])mark(...op.at,160,96);
 }
 const memo=[new Map(),new Map(),new Map()];
 const uniform=zones.map(()=>new Int8Array(count).fill(-2));
 const rockBase=zones.map(()=>new Int8Array(count).fill(-1));
 function rockGround(z,a,b,k,at){
  const cached=rockBase[z][k];if(cached!==-1)return cached;
  let value=1;
  outer:for(let i=1;i<=5;i++)for(const [da,db] of dirs){
   const material=at(a+i*da,b+i*db);
   if(material!=null&&material!==4){value=material;break outer}
  }
  rockBase[z][k]=value;
  return value;
 }
 function uniformGround(z,a,b,k,home,at){
  const cached=uniform[z][k];if(cached!==-2)return cached;
  // The maximum warp stays within these five rows and columns of a rounded home.
  let value=Math.abs(a)+Math.abs(b)>4096?-1:home;
  for(let dy=-2;value!==-1&&dy<=2;dy++)for(let dx=-2;dx<=2;dx++){
   if((at(a+dx,b+dy)??home)!==home){value=-1;break}
  }
  if(value===4)value=rockGround(z,a,b,k,at);
  uniform[z][k]=value;
  return value;
 }
 const signature=(x,y,z,w,h)=>{
  const list=[];
  for(const [a,b,v] of extras[z]){const X=32+32*(a-b),Y=16+16*(a+b);if(X>=x-260&&X<=x+w+260&&Y>=y-150&&Y<=y+h+150)list.push([a,b,v])}
  if(!list.length)return '';
  const support=[];
  for(let row=Math.max(0,Math.floor((y-160)/16));row<map.height&&row*16<=y+h+160;row++)for(let col=Math.max(0,Math.floor((x-300)/64));col<map.width&&col*64<=x+w+300;col++){
    const i=col+row*map.width,t=map.tiles[i];if(material[i]<0||(t.elevation??0)!==(z===2?4:z*8))support.push(i)
  }
  return JSON.stringify([map.width,map.height,seed,z,list,support,ops[z].filter(q=>q.at[0]>=x-200&&q.at[0]<x+w+200&&q.at[1]>=y-120&&q.at[1]<y+h+120).map(q=>[q.id,q.at])])
 };
 function getPage(px,py,z){
  const k=tileKey(px,py);let result=memo[z].get(k);if(result)return result;
  const x0=px*PW,y0=py*PH;
  const ref=seed+'|'+z+'|'+k+'/'+signature(x0,y0,z,PW,PH);
  if(cache.has(ref)){result=cache.get(ref);memo[z].set(k,result);return result}
  const at=lookups[z];
  const ids=new Uint8Array(N),buf=new Uint32Array(N),x1=x0-H,y1=y0-H;
  const eligible=new Uint8Array(N);
  let noiseX,noiseY;
  for(let j=0,p=0;j<L;j++)for(let i=0;i<W;i++,p++){
   const x=x1+i,y=y1+j,a=Math.round((x-32)/64+(y-16)/32),b=Math.round(-(x-32)/64+(y-16)/32);
   const home=at(a,b);if(home===undefined)continue;
   const k=lookupIndex(a,b);
   let v=uniformGround(z,a,b,k,home,at);
   if(v===-1){
    noiseX??=pageNoise(seed,x1+184,y1+108,W,L,0);
    noiseY??=pageNoise(seed,x1+184,y1+108,W,L,30);
    v=vote(x+184,y+108,at,home,noiseX,noiseY,i,j);
    if(v===4)v=rockGround(z,a,b,k,at);
   }
   eligible[p]=1;ids[p]=v;buf[p]=pixels(v,x,y);
  }
  const rgb=new Uint8ClampedArray(buf.buffer),first=rgb.slice(),leaves=[];
  for(let y=1;y<L-1;y++)for(let x=1;x<W-1;x++){
   const j=x+y*W;if(!eligible[j])continue;
   const k=ids[j],left=j-1,right=j+1,up=j-W,down=j+W;
   const l=eligible[left]!==0&&ids[left]!==k,r=eligible[right]!==0&&ids[right]!==k;
   const u=eligible[up]!==0&&ids[up]!==k,d=eligible[down]!==0&&ids[down]!==k;
   if(!(l||r||u||d))continue;
   const firstNeighbor=l?left:r?right:u?up:down;
   const X=x1+x+184,Y=y1+y+108;
   if(k===3&&randXY(seed,X,Y,52)%11===0)leaves.push([x,y,randXY(seed,X,Y,44)%16]);
   if(k!==3&&!(l&&ids[left]===3||r&&ids[right]===3||u&&ids[up]===3||d&&ids[down]===3)&&randXY(seed,X,Y,322)%61===0){
    const b=firstNeighbor-j;leaves.push([x+(b===1?-4:b===-1?4:0),y+(b===W?-3:b===-W?3:0),16+k*6+randXY(seed,X,Y-(z===2?32:z*64),44)%6])
   }
   const weight=Math.min(.35,(+l + +r + +u + +d)*.1),shade=u?-9:d?7:0;
   for(let t=0;t<3;t++)rgb[4*j+t]=blend(first[4*j+t],first[4*firstNeighbor+t],weight)+shade
  }
  const shade=new Uint8Array(N),ink=new Uint8Array(N);
  function put(im,[u,v,w,h],X,Y,mode){
   for(let y=Math.max(0,-Y);y<Math.min(h,L-Y);y++)for(let x=Math.max(0,-X);x<Math.min(w,W-X);x++){
    const i=x+X+(y+Y)*W,p=4*((v+y)*im.width+u+x),m=im.data[p+3];if(!m||!eligible[i])continue;
    if(!mode){shade[i]=Math.max(shade[i],m);continue}
    if(mode===1)ink[i]=m+Math.round((255-m)*ink[i]/255);
    for(let k=0;k<3;k++)rgb[4*i+k]=blend(rgb[4*i+k],im.data[p+k],m/255)
   }
  }
  const stamp=(x,y,n)=>{const r=metadata.detail[n].rect;put(detail,r,x-(r[2]>>1),y-(r[3]>>1),2)};
  for(let l of leaves)stamp(...l);
  for(let pass of [0,1]){
   for(let q of ops[z]){
    const t=metadata.rock[q.id],r=pass?t.inkRect:t.shadeRect,offset=pass?t.offset:t.shadowOffset;
    const x=q.at[0]-x1+offset[0],y=q.at[1]-y1+offset[1];
    if(x<W&&y<L&&x+r[2]>0&&y+r[3]>0)put(rock,r,x,y,pass)
   }
   if(!pass)for(let i=0;i<N;i++)if(shade[i])for(let k=0;k<3;k++)rgb[4*i+k]=blend(rgb[4*i+k],0,shade[i]/255)
  }
  if(ops[z].length)for(let y=0;y<L-3;y++)for(let x=0;x<W;x++){
   const j=y*W+x;if(ink[j]<135||ink[j+2*W]>40||ink[j+3*W]>40||!eligible[j+3*W])continue;
   const t=ids[j+3*W],ticket=rand(seed,[x+x1+184,y+y1+108],79);
   if(ticket%(t===3?9:28)===0)stamp(x,y+(t===3?5:6),t===3?ticket%16:16+t*6+(ticket>>12&255)%6)
  }
  result=new Uint32Array(PW*PH);for(let j=0;j<PH;j++)result.set(buf.subarray((j+H)*W+H,(j+H)*W+H+PW),j*PW);
  if(typeof window!=="undefined"){
   const receiverMaterials=new Int8Array(PW*PH).fill(-1);
   for(let y=0;y<PH;y++)for(let x=0;x<PW;x++){
    const i=(y+H)*W+H+x;if(eligible[i])receiverMaterials[y*PW+x]=ink[i]>=135?4:ids[i];
   }
   result.receiverMaterials=receiverMaterials;
  }
  memo[z].set(k,result);cache.set(ref,result);if(cache.size>128)cache.delete(cache.keys().next().value);return result;
 }
 function sample(x,y,z,home){
  if(extras[z].length){const px=Math.floor(x/PW),py=Math.floor(y/PH);
   if(pageKeys[z].has(tileKey(px,py))){let n=getPage(px,py,z)[x-px*PW+(y-py*PH)*PW];if(n)return n}
  }
  const id=material[home];return pixels(id===4?1:id<0?0:id,x,y)
 }
 const read=(id,[x,y])=>{if(material[id]<0)return old(id,[x,y]);let v=sample(Math.floor(x),Math.floor(y),map.tiles[id].elevation===4?2:+(map.tiles[id].elevation===8),id);return [v&255,(v>>8)&255,(v>>16)&255]};
 read.contactMaterial=(x,y,elevation,owner)=>{
  const z=elevation===32?2:Number(elevation===64),id=material[owner];
  if(id<0)return undefined;
  const px=Math.floor(x/PW),py=Math.floor(y/PH);
  if(extras[z].length&&pageKeys[z].has(tileKey(px,py))){
   const t=getPage(px,py,z).receiverMaterials?.[x-px*PW+(y-py*PH)*PW];
   if(t>=0)return t;
  }
  return id===4?undefined:id;
 };
 read.sample=sample;read.signature=signature;read.dependency=(id,v)=>material[id]<0?old.dependency(id,v):material[id];
 read.flat=(c,origin,t)=>{
  const x=t.x-origin[0],y=t.y-origin[1],d=c.words??=new Uint32Array(c.data.buffer);
  for(let row=Math.max(0,y-16);row<Math.min(480,y+16);row++){
   const half=32-Math.abs(row+.5-y)*2,depth=origin[1]+row+.5;

   const yy=origin[1]+row,end=Math.min(640,x+half),mat=material[t.id],id=mat===4?1:mat<0?0:mat;
   const [dx,dy]=offsets[id],v=yy+108+dy,base=576*mod(v,416),du=184+dx+192*Math.floor(v/416),texture=raw[id];
   let col=Math.max(0,x-half),i=row*640+col;
   while(col<end){
    const xx=origin[0]+col,px=Math.floor(xx/PW),py=Math.floor(yy/PH),right=Math.min(end,(px+1)*PW-origin[0]);
    const page=extras[0].length&&pageKeys[0].has(tileKey(px,py))?getPage(px,py,0):null;
    let ptr=xx-px*PW+(yy-py*PH)*PW,u=mod(xx+du,576);
    for(;col<right;col++,i++,ptr++,u=u===575?0:u+1){
     if(c.depth[i]>depth||c.depth[i]===depth&&c.rank[i])continue;
     d[i]=(page&&page[ptr])||texture[base+u];c.data[i*4+3]=255;c.depth[i]=depth;c.parts[i]=1;c.owners[i]=t.id;c.mask[i*4]=9;c.rank[i]=0;
     if(c.source){c.source[i]=0;c.texel[i]=-1}
    }
   }
  }
 };
 return read;
}


import {prepareG3,paintG3,planRoads,paintRoads} from '/codex-rts-play/fronts/r10/3/frontier-g3/b90dbf795ca57b83c474.mjs';
import {localOps} from '/codex-rts-play/fronts/r10/3/frontier-standard/frontier-standard-art.mjs';
import {reliefSlots} from '/codex-rts-play/fronts/r10/3/frontier-relief/art.mjs';
import {foldSites,drawReliefLip,paintReliefMarks} from '/codex-rts-play/fronts/r10/3/frontier-relief/canvas.mjs';
// R15.68 projection of physical edit-map cells. Artwork never supplies
// traversal, grade heights, or candidate boundaries.
const W=640,H=480,LEVEL=64;
const labels=['northEast','southEast','southWest','northWest'];
const edgeSteps=[[0,-1],[1,0],[0,1],[-1,0]];
const axes=[[1,0],[0,1],[-1,0],[0,-1]];
const corners=[[-1,-1],[1,-1],[1,1],[-1,1]];
const diamondZ=[1,2,3,0]; // Stored grades are W, N, E, S.
const point=(a,b)=>[32+32*(a-b),16+16*(a+b)];
const ab=(x,y)=>[((x-32)/32+(y-16)/16)/2,((y-16)/16-(x-32)/32)/2];
const key=v=>v.join(',');
const flat64=cell=>cell?.h.every(z=>z===LEVEL);
const flat0=cell=>cell?.h.every(z=>z===0);
const bounds=(left,top,right,bottom)=>[left,top,right,bottom];
const intersects=([a,b,c,d],[x,y])=>a<x+W&&b<y+H&&c>x&&d>y;
const lerp=(a,b,t)=>a+(b-a)*t;
const mod=(v,n)=>(v%n+n)%n;
const outline=(vertices)=>bounds(Math.min(...vertices.map(v=>v[0])),Math.min(...vertices.map(v=>v[1]-v[2])),Math.max(...vertices.map(v=>v[0])),Math.max(...vertices.map(v=>v[1]-v[2])));
const largeBounds=boxes=>boxes.reduce((a,b)=>a?[Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[2],b[2]),Math.max(a[3],b[3])]:b,null);
const surfaces={dirt:[126,109,87],grass:[107,114,72],rock:[115,110,104]};
const structuralSide=[[108,106,106],[103,103,106],[88,89,96],[96,97,101]];

function hexHash(s){
 let h=0x811c9dc5;
 for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),0x01000193);
 h=Math.imul(h^(h>>>16),0x7feb352d);h=Math.imul(h^(h>>>15),0x846ca68b);
 return (h^(h>>>16))>>>0;
}
function routeAt(cells,map,a,b){
 const y=a+b,x=a-Math.ceil(y/2);
 return x>=0&&x<map.width&&y>=0&&y<map.height?cells[y*map.width+x]:undefined;
}
function formRing(edges){
 const starts=new Map(),next=new Map(),visited=new Set(),paths=[];
 for(const e of edges){
  const k=key(e.from),row=starts.get(k)??[];
  row.push(e);starts.set(k,row);
 }
 for(const e of edges){
  const out=starts.get(key(e.to))??[];
  const q=out.length===1?out[0]:out.find(o=>o.high===e.high);
  if(!q)throw Error('Unpaired physical cliff sector');
  next.set(e,q);
 }
 if(new Set(next.values()).size!==edges.length)throw Error('Overlapping cliff sectors');
 for(const start of edges){
  if(visited.has(start))continue;
  const path=[];let e=start;
  do{
   if(visited.has(e))throw Error('Open physical cliff sector');
   visited.add(e);path.push(e);e=next.get(e);
  }while(e!==start);
  paths.push(path);
 }
 return paths;
}
function indexCell(cells,map,choices,x,y){
 const [a,b]=ab(x,y);let chosen=-1,cost=Infinity;
 for(const id of choices){
  if(id<0)continue;
  const c=cells[id],d=(c.a-a)**2+(c.b-b)**2;
  if(d<cost||d===cost&&id<chosen){cost=d;chosen=id;}
 }
 return chosen;
}
function plateauOwner(cells,map,ids,x,y){
 const [u,v]=ab(x,y),a=Math.floor(u+.5),b=Math.floor(v+.5),home=routeAt(cells,map,a,b)?.id;
 if(ids.has(home))return home;
 let winner=-1,cost=Infinity;
 for(let da=-1;da<=1;da++)for(let db=-1;db<=1;db++){
  const id=routeAt(cells,map,a+da,b+db)?.id;
  if(!ids.has(id))continue;
  const d=(da+a-u)**2+(db+b-v)**2;
  if(d<cost||d===cost&&id<winner){winner=id;cost=d;}
 }
 return winner;
}
function localSlot(bank,inHeading,outHeading,vertex,canMesh=true){
 const family=labels[inHeading]+'-'+labels[outHeading],choices=bank.families[family];
 if(!choices?.length)throw Error('No approved 64 px optical cliff family '+family);
 const run=bank.runs[family];
 const i=run?mod(Math.floor(run.axis==='a'?vertex[0]:-vertex[1])+run.phaseOffset,run.slots.length):
  hexHash(bank.seed+'/brush/'+family+'/'+key(vertex.map(n=>n*2)))%choices.length;
 const chosen=(run?.slots??choices)[i];
 return {family,piece:!canMesh&&chosen.fullMesh?chosen.partial:chosen};
}
function fillTriangle(c,origin,v,owner,part,layer,color,groundPainter,rescue){
 const screen=v.map(([x,y,z])=>[x-origin[0],y-z-origin[1],y+z]);
 const [a,b,d]=screen,det=(b[1]-d[1])*(a[0]-d[0])+(d[0]-b[0])*(a[1]-d[1]);
 if(Math.abs(det)<1e-9)return;
 const left=Math.max(0,Math.floor(Math.min(a[0],b[0],d[0]))),right=Math.min(W,Math.ceil(Math.max(a[0],b[0],d[0])));
 const top=Math.max(0,Math.floor(Math.min(a[1],b[1],d[1]))),bottom=Math.min(H,Math.ceil(Math.max(a[1],b[1],d[1])));
 for(let row=top;row<bottom;row++){
  const scan=rescue?.holes[row],count=scan?.length??right-left;
  for(let n=0;n<count;n++){
  const col=scan?scan[n]:left+n;
  if(col<left)continue;
  if(col>=right)break;
  const dx=col+.5-d[0],dy=row+.5-d[1];
  const f=((b[1]-d[1])*dx+(d[0]-b[0])*dy)/det,g=((d[1]-a[1])*dx+(a[0]-d[0])*dy)/det,k=1-f-g;
  if(Math.min(f,g,k)<-1e-8)continue;
  const at=row*W+col,z=Math.fround(f*a[2]+g*b[2]+k*d[2]);
  const wx=origin[0]+col+.5,sy=origin[1]+row+.5;
  if(rescue){
   if(z<c.depth[at])continue;
   const sample=rescue.donors?faceSample(rescue.donors,wx,sy,z):standardDeck(rescue.deck,wx,sy);
   if(sample)put(c,at,z,owner,part,layer,sample.data,4*sample.texel,255,sample.index);
   continue;
  }
  let rgb;
  if(z>=c.depth[at]&&groundPainter)rgb=groundPainter(owner,[wx,(sy+z)/2]);
  put(c,at,z,owner,part,layer,rgb??color,0,255);
  }
 }
}
// Optical cutouts can meet over a narrow ray with no opaque winner.
// Use the true signed wall plane only there. The color comes from its own
// pair of placed V14.65 pieces, at the closest native working-face pixel.
function faceSample(donors,x,y,d){
 let result=null,best=Infinity;
 for(const {piece,vertex} of donors){
  const [wx,wy]=point(...vertex),[ox,oy]=piece.offset,{width,height,data}=piece.image;
  const sx=x-wx-ox-.5,sy=y-wy-oy-.5,rx=Math.round(sx),ry=Math.round(sy);
  for(let j=Math.max(0,ry-18);j<Math.min(height,ry+19);j++){
   const rowCost=(j-sy)**2;
   for(let i=Math.max(0,rx-28);i<Math.min(width,rx+29);i++){
    const p=j*width+i,tag=piece.tags[p];
    if(tag!==2||data[p*4+3]<128)continue;
    const sd=wy+piece.depth[p]/(piece.fullMesh?1:64),cost=rowCost+(i-sx)**2+.25*(d-sd)**2;
    if(cost>=best)continue;
    best=cost;result={data,texel:p,index:piece.index};
   }
  }
 }
 return result;
}
function coverOpticalGaps(c,origin,caps,deck){
 const support=caps.flatMap(cap=>cap.support.filter(row=>intersects(row.bbox,origin)));
 if(!support.length)return;
 const holes=Array.from({length:H},()=>[]);
 for(let row=0;row<H;row++)for(let col=0;col<W;col++)
  if(!c.parts[row*W+col])holes[row].push(col);
 for(const {v,owner,donors} of support){
  fillTriangle(c,origin,v,owner,donors?3:2,donors?17:1,null,null,{holes,donors,deck});
 }
}
function put(c,i,d,owner,part,layer,rgba,p,alpha,index=0,tag=0,mount=null,ownLip=false){
 if(owner<0||alpha===0||!ownLip&&(d<c.depth[i]-.0001||d===c.depth[i]&&tag<c.rank[i]))return;
 const k=i*4,rate=alpha/255;
 for(let j=0;j<3;j++)c.data[k+j]+=rate*(rgba[p+j]-c.data[k+j]);
 c.data[k+3]=255;
 if(alpha>=128){
  c.depth[i]=d;c.parts[i]=part;c.owners[i]=owner;c.mask[k]=layer;c.rank[i]=tag;
  if(mount)c.mounts.set(i,mount);
  else if(c.mounts?.size)c.mounts.delete(i);
 }
 if(c.source){c.source[i]=index;c.texel[i]=index?p/4:-1;}
}
function visibleCap(model,c,origin,cells,map,bank,ground,folds){
 const {ids,segments,bbox}=model;
 const [ox,oy]=origin;
 for(let row=Math.max(0,Math.floor(bbox[1]-oy));row<Math.min(H,Math.ceil(bbox[3]-oy));row++){
  const sy=row+oy+.5,cross=[];
  for(const [a,b] of segments)if((a[1]>sy)!==(b[1]>sy))cross.push(a[0]+(sy-a[1])*(b[0]-a[0])/(b[1]-a[1]));
  cross.sort((a,b)=>a-b);
  const d=sy+128;
  for(let j=0;j+1<cross.length;j+=2){
   const low=Math.max(0,Math.ceil(cross[j]-ox-.5)),high=Math.min(W,Math.ceil(cross[j+1]-ox-.5));
   for(let col=low;col<high;col++){
    const i=row*W+col,wx=col+ox+.5;const owner=plateauOwner(cells,map,ids,wx,sy+64);
    if(owner<0||d<c.depth[i]||folds?.has(i))continue;
    if(cells[owner].type==='dirt'){
     const sample=standardDeck(bank.standard.deck,wx,sy);
     put(c,i,d,owner,2,1,sample.data,sample.texel*4,255,sample.index);
    }else{
     put(c,i,d,owner,2,1,ground(owner,[wx,sy+64])??surfaces[cells[owner].type]??surfaces.dirt,0,255);
    }
   }
  }
 }
}
function standardDeck(deck,x,y){
 const {image}=deck;
 const u=mod(Math.floor(x),image.width),v=mod(Math.floor(y+64),image.height);
 return {data:image.data,texel:v*image.width+u,index:deck.index};
}
function eachNative(decal,vertex,origin,visit){
 const [x,y]=point(...vertex),[dx,dy]=decal.offset,[ox,oy]=origin;
 const left=x+dx,top=y+dy,{width,height,data}=decal.image;
 for(let j=Math.max(oy,top);j<Math.min(oy+H,top+height);j++)for(let i=Math.max(left,ox);i<Math.min(ox+W,left+width);i++){
  const texel=(j-top)*width+i-left,rgba=4*texel;
  if(data[rgba+3])visit((j-oy)*W+i-ox,i+.5,j+.5,data,rgba,texel);
 }
}
function drawTopSupport(row,c,origin,cells,map,cap,bank){
 if(!row.piece.topSupport)return;
 eachNative(row.piece.topSupport,row.vertex,origin,(i,x,y)=>{
  const [u,v]=ab(x,y+64),top=routeAt(cells,map,Math.floor(u+.5),Math.floor(v+.5));
  if(!top||!cap.ids.has(top.id)||top.type!=='dirt'||top.grade||!flat64(top))return;
  const sample=standardDeck(bank.standard.deck,x,y);
  put(c,i,y+128,top.id,2,1,sample.data,4*sample.texel,255,sample.index,1);
 });
}
function layRimAndContact(row,c,origin,cap){
 // The unchanged toe contact stays on true z0, including next to a new lip.
 for(const mode of ['contact','rim']){
  const mark=row.piece.relief?(mode==='contact'?row.baseContact:null):row.piece[mode];
  if(!mark)continue;
  const z=mode==='rim'?64:0,part=mode==='rim'?2:1;
  eachNative(mark,row.vertex,origin,(i,x,y,data,p,texel)=>{
   const owner=c.owners[i];
   if(c.parts[i]!==part||Math.abs(c.depth[i]-y-2*z)>.004||
      (part===1?!row.low.includes(owner)||owner<0:!cap.ids.has(owner)))return;
   const alpha=data[p+3]/255;
   for(let k=0;k<3;k++)c.data[4*i+k]+=alpha*(data[p+k]-c.data[4*i+k]);
   if(c.source){c.source[i]=mark.index;c.texel[i]=texel;}
  });
 }
}
function drawOptic(row,c,origin,cells,map){
 const {piece,vertex,halves,high,low}=row,[a,b]=vertex,[wx,wy]=point(a,b);
 const left=wx+piece.offset[0],top=wy+piece.offset[1],{image,depth,tags}=piece;
 const [ox,oy]=origin;
 for(let y=Math.max(top,oy);y<Math.min(top+image.height,oy+H);y++)
  for(let x=Math.max(left,ox);x<Math.min(left+image.width,ox+W);x++){
   const n=(y-top)*image.width+x-left,tag=tags[n];if(!tag)continue;
   const sy=y+.5,d=wy+(piece.fullMesh?depth[n]:depth[n]/64),z=(d-sy)/2;
   if(halves){
    const [u,v]=ab(x+.5,sy+z),[da,db]=axes[halves.heading];
    if((halves.incoming?-1:1)*((u-a)*da+(v-b)*db)<-1e-8)continue;
   }
   const toe=tag===3||piece.kinds?.[n]===4;
   const own=indexCell(cells,map,toe?low:high,x+.5,sy+z);
   const part=toe?1:tag===2?3:z>=63.98?2:4;
   // Tag 3 uses the low receiver's ownership even when the optical foot
   // protrudes above the ground plane. Preserve that pick/depth semantics.
   put(c,(y-oy)*W+x-ox,d,own,part,17,image.data,n*4,image.data[n*4+3],piece.index,tag,piece.relief?row:null);
  }
}
let previousWidth,priorCells=[];export function createProjection(map,bank,ground){
 if(previousWidth!==map.width){priorCells=[];previousWidth=map.width}
 const cells=map.tiles.map((t,id)=>{
 const old=priorCells[id];if(old&&!t.grade&&!t.isRamp&&!old.grade&&old.type===t.type&&old.h[0]===(t.elevation??0)*8)return old;
  const row=Math.floor(id/map.width),a=id%map.width+Math.ceil(row/2),b=row-a,[x,y]=point(a,b);
  const h=diamondZ.map(i=>t.grade?.[i]??(t.elevation??0)*8);
  const vertices=corners.map(([da,db],i)=>[...point(a+da/2,b+db/2),h[i]]);
  return {a,b,id,x,y,h,vertices,type:t.type,grade:!!t.grade||!!t.isRamp};
 });
 priorCells=cells;const adjacent=(c,j)=>routeAt(cells,map,c.a+edgeSteps[j][0],c.b+edgeSteps[j][1]);
 const compatible=(cell,other)=>flat64(cell)&&!cell.grade&&(!other||flat0(other)&&!other.grade);
 const fixed=[],plates=[],diagnostic={authoredEdges:0,structuralEdges:0,gradeTop:0,edgeTypes:{},authoredPhases:{}};
 const g3=prepareG3(cells,map,(a,b)=>routeAt(cells,map,a,b),bank.sourceIds.slice(),ground);
 const mixedIds=new Set();
 const height=(a,b)=>{const t=routeAt(cells,map,a,b);return t?.grade?-1:t?.h[0]??0};
 for(const first of cells){
  if(first.grade||first.h[0]!==32||mixedIds.has(first.id))continue;
  const group=[first],levels=new Map([[32,[]],[64,[]]]);mixedIds.add(first.id);
  for(const cell of group){
   // Opposing levels can meet at one vertex without sharing a passable edge.
   // They share the optical sort only. formRing still traces each grade separately.
   for(const [u,v]of corners){
    const q=routeAt(cells,map,cell.a+u,cell.b+v);
    if(q&&!q.grade&&q.h[0]===96-cell.h[0]&&!mixedIds.has(q.id)){mixedIds.add(q.id);group.push(q)}
   }
   for(let j=0;j<4;j++){
   const other=adjacent(cell,j),floor=other?.grade?-1:other?.h[0]??0;
   if((floor===32||floor===64)&&!mixedIds.has(other.id)){mixedIds.add(other.id);group.push(other)}
   if(floor===cell.h[0])continue;
   const f=corners[j],t=corners[(j+1)%4];
   levels.get(cell.h[0]).push({from:[2*cell.a+f[0],2*cell.b+f[1]],to:[2*cell.a+t[0],2*cell.b+t[1]],heading:j,high:cell.id,floor});
  }
  }
  g3.addMixed(group.map(c=>c).sort((a,b)=>a.id-b.id),Array.from(levels,([z,edges])=>[z,formRing(edges)]),height);
 }
 const visited=new Set();
 function triangle(v,id,part,layer,rgb,withGround=false){
  const token=[v,id,part,layer,rgb,withGround?ground.dependency(id,v):null];
  fixed.push({v,id,part,layer,rgb,withGround,bbox:outline(v),token});
 }
 for(const c of cells){
  if(flat0(c)&&!c.grade&&!map.tiles[c.id].isRamp){fixed.push({flat:c,bbox:[c.x-32,c.y-16,c.x+32,c.y+16],token:[c.id,0]});continue} else if(!mixedIds.has(c.id)&&(!flat64(c)||c.grade)){
   if(c.grade)diagnostic.gradeTop++;
   const part=flat0(c)&&!c.grade?1:2;
   const color=surfaces[c.type]??surfaces.dirt;
   for(const order of [[0,1,2],[0,2,3]])triangle(order.map(i=>c.vertices[i]),c.id,part,c.grade?5:part===1?9:1,color,!c.grade);
  }
  for(let j=0;j<4;j++){
   const t=adjacent(c,j),k=(j+1)%4,l=t?.h[(j+3)%4]??0,r=t?.h[(j+2)%4]??0;
   if(c.h[j]<=l&&c.h[k]<=r)continue;
   if(mixedIds.has(c.id)&&!t?.grade){diagnostic.authoredEdges++;continue}if(compatible(c,t)){diagnostic.authoredEdges++;continue;}
   diagnostic.structuralEdges++;
   const type=t?.grade||c.grade?'slope shoulder':t?'height transition':'map boundary';
   diagnostic.edgeTypes[type]=(diagnostic.edgeTypes[type]??0)+1;
   const [x1,y1]=c.vertices[j],[x2,y2]=c.vertices[k],dh1=c.h[j]-l,dh2=c.h[k]-r;
   const join=dh1/(dh1-dh2),from=dh1>0?0:join,to=dh2>0?1:join;
   const p=(u,z1,z2)=>[lerp(x1,x2,u),lerp(y1,y2,u),lerp(z1,z2,u)];
   const v=[p(from,c.h[j],c.h[k]),p(to,c.h[j],c.h[k]),p(to,l,r),p(from,l,r)];
   for(const order of [[0,1,2],[0,2,3]])triangle(order.map(i=>v[i]),c.id,3,t?.grade||c.grade?6:3,structuralSide[j]);
  }
  if(mixedIds.has(c.id)||!flat64(c)||c.grade||visited.has(c.id))continue;
  const group=[c],edges=[];visited.add(c.id);
  for(const cell of group)for(let j=0;j<4;j++){
   const other=adjacent(cell,j);
   if(flat64(other)&&!other.grade){
    if(!visited.has(other.id)){visited.add(other.id);group.push(other);}
    continue;
   }
   const f=corners[j],t=corners[(j+1)%4];
   edges.push({from:[2*cell.a+f[0],2*cell.b+f[1]],to:[2*cell.a+t[0],2*cell.b+t[1]],heading:j,
    high:cell.id,low:other?.id??-1,authored:compatible(cell,other)});
  }
  const ids=new Set(group.map(c=>c.id)),segments=[],parts=[],shapes=[],support=[];
  const supportCells=new Set(),supportEdges=new Map();
  const boxes=group.map(c=>bounds(c.x-32,c.y-80,c.x+32,c.y+16));
  const pilotRings=formRing(edges);
  if(edges.some(e=>e.authored)&&group.every(c=>['grass','dirt','rock'].includes(c.type))){
   if(g3.hasEnd(pilotRings)){
    for(const e of edges)e.floor=e.authored?0:-1;
    g3.addPlate(group,pilotRings,height)
   }else g3.addPlate(group,pilotRings);
   continue;
  }
  const sites=pilotRings.map(path=>path.map((exit,index)=>{
   const enter=path[(index+path.length-1)%path.length];
   const exposed=[enter,exit];
   const eligible=exposed.every(e=>e.authored&&e.low>=0&&cells[e.high].type==='dirt'&&cells[e.low].type==='dirt');
   return {index,enter,exit,vertex:exit.from.map(v=>v/2),family:labels[enter.heading]+'-'+labels[exit.heading],eligible};
  }));
  const relief=reliefSlots(sites,bank.relief);
  for(const ring of sites){
   const stroke=[];
   for(const site of ring){
    const {enter,exit,vertex}=site;
    const [a,b]=vertex,[x,y]=point(a,b),physical=[x,y-64];
    if(!enter.authored&&!exit.authored){stroke.push(physical);continue;}
    const half=enter.authored===exit.authored?null:{heading:enter.authored?enter.heading:exit.heading,incoming:enter.authored};
    const exposed=[enter,exit].filter(e=>e.authored);
    const standard=exposed.every(e=>cells[e.high].type==='dirt');
    const style=standard?bank.standard:bank;
    const readyCorner=!half&&enter.high===exit.high&&enter.authored&&exit.authored;
    const base=localSlot(style,half?.heading??enter.heading,half?.heading??exit.heading,vertex,readyCorner);
    const replacement=relief.get(site),piece=replacement??base.piece,family=base.family;
    const high=half?[half.incoming?enter.high:exit.high]:[enter.high,exit.high];
    const low=half?[half.incoming?enter.low:exit.low]:[enter.low,exit.low];
    const [dx,dy]=piece.offset;
    boxes.push(bounds(x+dx,y+dy,x+dx+piece.image.width,y+dy+piece.image.height));
    const placed={piece,vertex,halves:half,high,low,baseContact:replacement?base.piece.contact:null};
    parts.push(placed);
    if(standard)for(const edge of exposed){
     const donors=supportEdges.get(edge)??[];
     donors.push(placed);
     supportEdges.set(edge,donors);
     supportCells.add(edge.high);
    }
    const role=half?(half.incoming?'incoming-half':'outgoing-half'):['straight','convex','invalid','concave'][mod(exit.heading-enter.heading,4)];
    shapes.push({id:piece.id,vertex,family,role,standard,nativeMesh:piece.fullMesh===true,...(replacement&&{relief:true,crease:piece.crease?.id??null})});
    diagnostic.authoredPhases[piece.id]=(diagnostic.authoredPhases[piece.id]??0)+1;
    if(half&&!half.incoming)stroke.push(physical);
    for(const [u,v,z] of piece.crownABZ){
     if(half){
      const [da,db]=axes[half.heading];
      if((half.incoming?-1:1)*(u*da+v*db)<-1e-8)continue;
     }
     const [px,py]=point(a+u,b+v);stroke.push([px,py-z]);
    }
    if(half&&half.incoming)stroke.push(physical);
   }
   for(let i=0;i<stroke.length;i++){
    const a=stroke[i],b=stroke[(i+1)%stroke.length];
    if(a[0]!==b[0]||a[1]!==b[1])segments.push([a,b]);
   }
  }
  for(const owner of supportCells){
   const vertices=cells[owner].vertices;
   for(const indices of [[0,1,2],[0,2,3]]){
    const v=indices.map(i=>vertices[i]);support.push({v,owner,bbox:outline(v)});
   }
  }
  for(const [edge,donors] of supportEdges){
   const a=cells[edge.high].vertices[edge.heading],b=cells[edge.high].vertices[(edge.heading+1)%4];
   const lowA=[a[0],a[1],0],lowB=[b[0],b[1],0];
   for(const v of [[a,b,lowB],[a,lowB,lowA]])support.push({v,owner:edge.high,donors,bbox:outline(v)});
  }
  const bbox=largeBounds(boxes);
  const token=[segments,group.map(c=>[c.id,c.type,ground.dependency(c.id,c.vertices)]),
    parts.map(({piece,vertex,halves,high,low,baseContact})=>[piece.id,vertex,halves,high,low,baseContact?.index])];
  plates.push({ids,segments,parts,shapes,support,bbox,token,head:c.id,higherCount:group.length,pilotRings});
 }
 const pilot=bank.pilot.scene({cells,plates,lookup:(a,b)=>routeAt(cells,map,a,b)});
 const sourceIds=g3.names,roadPlans=planRoads(map,cells,sourceIds);
 const engines={palette:'frontier-v1482-g3',projector:'frontier-relief-edge-projection-v1',legacyCliffInvocations:0,...diagnostic};
 function plan(origin){
  const triangles=fixed.filter(o=>intersects(o.bbox,origin)),caps=plates.filter(o=>intersects(o.bbox,origin));
  const artwork=localOps(pilot,origin);
  const native=g3.plan(origin);
  const roads=roadPlans.filter(r=>intersects(r.box,origin));return {origin,triangles,caps,native,roads,pilot:artwork,signature:JSON.stringify([roads.map(r=>r.key),ground.signature(origin[0],origin[1],0,640,480),ground.signature(origin[0],origin[1]+64,1,640,480),native.map(p=>[p.token,Array.from(p.lattice.values()).filter(id=>{const c=cells[id];return c.type!=='dirt'&&intersects([c.x-64,c.y-97,c.x+64,c.y-31],origin)}).map(id=>[id,cells[id].type])]),triangles.map(t=>t.token),caps.map(t=>t.token),
   artwork.map(o=>[o.name,o.x,o.y,o.owner,o.owner<0?[...o.allowed]:null])])};
 }
 function render(chunk,inspect=false){
  const c={data:new Uint8ClampedArray(W*H*4),depth:new Float32Array(W*H).fill(-Infinity),owners:new Int32Array(W*H).fill(-1),
   parts:new Uint8Array(W*H),mask:new Uint8Array(W*H*4),rank:new Uint8Array(W*H)};
  if(inspect){c.source=new Uint16Array(W*H);c.texel=new Int32Array(W*H).fill(-1);}
  const {origin,triangles,caps}=chunk;
  for(const t of triangles)if(t.flat)ground.flat(c,origin,t.flat);else fillTriangle(c,origin,t.v,t.id,t.part,t.layer,t.rgb,t.withGround?ground:null);
  for(const cap of caps){
   const folds=cap.parts.some(row=>row.piece.relief)?foldSites(cap,origin):null;
   if(folds?.size)c.mounts??=new Map();
   visibleCap(cap,c,origin,cells,map,bank,ground,folds);
  }
  if(!c.mounts&&caps.some(cap=>cap.parts.some(row=>row.piece.relief)))c.mounts=new Map();
  for(const cap of caps)for(const row of cap.parts)drawTopSupport(row,c,origin,cells,map,cap,bank);
  for(const cap of caps)for(const row of cap.parts)drawOptic(row,c,origin,cells,map);
  const identify=(choices,x,y)=>indexCell(cells,map,choices,x,y);
  for(const cap of caps)for(const row of cap.parts)drawReliefLip(row,c,origin,identify,put);
  coverOpticalGaps(c,origin,caps,bank.standard.deck);
  for(const cap of caps)for(const row of cap.parts)layRimAndContact(row,c,origin,cap);
  for(const cap of caps)for(const row of cap.parts)paintReliefMarks(row,c,origin,(i,x,y)=>{
   const [a,b]=ab(x,y+64),home=routeAt(cells,map,Math.floor(a+.5),Math.floor(b+.5));
   return home&&home.type==='dirt'&&flat64(home)&&!home.grade&&cap.ids.has(home.id)&&cap.ids.has(c.owners[i])?home.id:-1;
  },put);
  const coverage=bank.pilot.paint(chunk,c,inspect);
  paintG3(chunk.native,c,origin,cells,ground);paintRoads(chunk.roads,c,origin,cells,ground);

  const extentX=64*map.width+32,extentY=16*map.height+16;
  if(origin[0]<64||origin[1]<32||origin[0]+W>extentX-64||origin[1]+H>extentY-32){
   const words=new Uint32Array(c.data.buffer);
   for(let row=Math.max(0,-128-origin[1]);row<Math.min(H,extentY+128-origin[1]);row++){
    const y=origin[1]+row;
    for(let col=Math.max(0,-128-origin[0]);col<Math.min(W,extentX+128-origin[0]);col++){
     const x=origin[0]+col;
     if(x>=64&&x<extentX-64&&y>=32&&y<extentY-32){col=extentX-65-origin[0];continue}
     const i=row*W+col;
     if(c.parts[i])continue;
     const u=(x+.5-32)/64,v=(y+.5-16)/32,A=Math.floor(v+u+.5),B=Math.floor(v-u+.5);
     if(routeAt(cells,map,A,B))continue;
     const ry=Math.max(0,Math.min(map.height-1,A+B));
     const rx=Math.max(0,Math.min(map.width-1,Math.floor((x+.5-(ry%2)*32)/64)));
     words[i]=ground.sample(x,y,0,ry*map.width+rx);c.data[i*4+3]=255;c.parts[i]=7;
    }
   }
  }
  const result={data:c.data,depth:c.depth,owners:c.owners,parts:c.parts,shade:c.shade};
  if(!inspect)return {result,g3Deck:c.g3Deck,mask:c.mask};
  const active=caps.map(p=>({branch:'brush-perimeter',head:p.head,cells:p.higherCount,rearChoices:p.shapes,deckPhase:bank.deck.phase}));
  return {result,g3Deck:c.g3Deck,mask:c.mask,prefabEvidence:{active:[...chunk.native.map(p=>p.active),...active,...chunk.roads.map(r=>r.info)],unsupported:[],sourceIds,provenance:c.source,texel:c.texel,engine:{...engines,pilot:{coverage,components:pilot.observations,topCache:pilot.counts}}}};
 }
 return {plan,render};
}


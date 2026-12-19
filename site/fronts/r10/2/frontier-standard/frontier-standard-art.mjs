const W=640,H=480;
const flat=(c,z)=>c&&!c.grade&&c.h.every(t=>t===z);
const offsets=[[1,0],[-1,0],[0,1],[0,-1]];
const mod=(a,n)=>(a%n+n)%n;
const diamond=(x,y)=>Math.abs(x)/32+Math.abs(y)/16;
function rank(seed,...keys){
 let h=2166136261;
 for(const ch of [seed,...keys].join('/'))h=Math.imul(h^ch.charCodeAt(0),16777619);
 h=Math.imul(h^(h>>>16),0x7feb352d);
 return Math.imul(h^(h>>>15),0x846ca68b)>>>0;
}
export function meshRaster(piece,mesh){
 const {width,height}=piece.image,[dx,dy]=piece.offset;
 const projected=mesh.relativeABZ.map(row=>row.map(([a,b,z])=>[32*(a-b),16*(a+b)-z,z]));
 const depth=new Float32Array(width*height).fill(-Infinity),tags=new Uint8Array(width*height);
 for(const {indices,artPart} of mesh.triangles){
  const [a,b,c]=indices.map(([s,v])=>projected[s][v]);
  const v1=[b[0]-a[0],b[1]-a[1]],v2=[c[0]-a[0],c[1]-a[1]];
  const det=v1[0]*v2[1]-v1[1]*v2[0];if(Math.abs(det)<1e-6)continue;
  const l=Math.max(0,Math.floor(Math.min(a[0],b[0],c[0])-dx)),r=Math.min(width,Math.ceil(Math.max(a[0],b[0],c[0])-dx));
  const t=Math.max(0,Math.floor(Math.min(a[1],b[1],c[1])-dy)),bnd=Math.min(height,Math.ceil(Math.max(a[1],b[1],c[1])-dy));
  for(let y=t;y<bnd;y++)for(let x=l;x<r;x++){
   const u=x+dx+.5-a[0],v=y+dy+.5-a[1],f=(u*v2[1]-v*v2[0])/det,g=(v*v1[0]-u*v1[1])/det;
   if(f< -1e-7||g< -1e-7||f+g>1+1e-7)continue;
   const at=y*width+x,z=a[2]+f*(b[2]-a[2])+g*(c[2]-a[2]);
   if(z>depth[at]){depth[at]=z;tags[at]=artPart;}
  }
 }
 const samples=new Float32Array(tags.length);
 for(let i=0;i<tags.length;i++)if(tags[i])samples[i]=dy+Math.floor(i/width)+.5+2*depth[i];
 return {tags,depth:samples};
}
export function createStandardScatter(bank,seed){
 const cached=new Map(),totals={prepared:0,reused:0};
 function composeTop(host,o){
  const key=[host.id,o.id,o.x,o.y].join('/');
  if(cached.has(key)){totals.reused++;return cached.get(key);}
  totals.prepared++;
  if(cached.size>=512)cached.delete(cached.keys().next().value);
  const {width,height,data}=o.image,base=new Uint8ClampedArray(data.length);
  const colors=bank.deck.image;
  let traced=0;
  for(let y=0;y<height;y++)for(let x=0;x<width;x++){
   const p=4*(y*width+x),alpha=data[p+3];if(!alpha)continue;
   const j=4*(mod(o.y+y+64,colors.height)*colors.width+mod(o.x+x,colors.width));
   for(let k=0;k<3;k++)base[p+k]=colors.data[j+k]+alpha/255*(data[p+k]-colors.data[j+k]);
   base[p+3]=255;traced++;
  }
  const out={...o,image:{width,height,data:base},traced};cached.set(key,out);return out;
 }
 function scene({cells,plates,lookup}){
  const ops=[],observations=[];
  for(const plate of plates){
   const group=[...plate.ids].map(i=>cells[i]);
   const relevant=group.filter(c=>c.type==='dirt'&&flat(c,64));
   if(!relevant.length)continue;
   const has=(a,b)=>plate.ids.has(lookup(a,b)?.id);
   const tops=[],feet=[];
   for(const c of relevant){
    const r=rank(seed,'top',c.a,c.b);
    const [dx,dy]=[[-6,0],[5,3],[1,-3]][r%3];
    const sprite=bank.scatter.top[(r>>>9)%bank.scatter.top.length];
    const x=c.x+dx-sprite.anchor[0],y=c.y-64+dy-sprite.anchor[1];
    if([[x,y],[x+sprite.image.width,y],[x,y+sprite.image.height],[x+sprite.image.width,y+sprite.image.height]]
       .some(([x,y])=>diamond(x-c.x,y-c.y+64)>.86))continue;
    tops.push({...sprite,name:sprite.id,kind:'top',x,y,owner:c.id,rank:r});
   }
   const seen=new Map();
   for(const ring of plate.pilotRings)for(const e of ring){
    const c=cells[e.low],h=cells[e.high];
    if(!e.authored||h.type!=='dirt'||![1,2].includes(e.heading)||!flat(c,0)||c.type!=='dirt')continue;
    // Avoid passages in a deep bay or between opposite higher banks.
    if(offsets.filter(([a,b])=>has(c.a+a,c.b+b)||has(c.a+2*a,c.b+2*b)).length!==1)continue;
    const claim=rank(seed,'toe',c.a,c.b,e.heading);
    if(seen.has(c.id)&&seen.get(c.id)<=claim)continue;
    const sprite=bank.scatter.toe[(claim>>>8)%bank.scatter.toe.length];
    const u=claim%3-1,v=(claim>>>4)%3-1;
    const x=c.x+u-sprite.anchor[0],y=c.y+v-sprite.anchor[1];
    const anchorBox=[[x,y],[x+sprite.image.width,y],[x,y+sprite.image.height],[x+sprite.image.width,y+sprite.image.height]];
    if(anchorBox.some(([x,y])=>diamond(x-c.x,y-c.y)>.91))continue;
    seen.set(c.id,claim);
    const next={...sprite,name:sprite.id,kind:'toe',x,y,owner:c.id,rank:claim};
    const old=feet.findIndex(k=>k.owner===c.id);
    if(old===-1)feet.push(next);
    else feet[old]=next;
   }
   const choose=(rows,step)=>{
    const selected=rows.filter(o=>o.rank%step===0);
    if(!selected.length&&rows.length)selected.push(rows.reduce((a,b)=>a.rank<b.rank?a:b));
    return selected;
   };
   const top=choose(tops,6),toe=choose(feet,4);
   for(const o of top)ops.push(composeTop(cells[o.owner],o));
   ops.push(...toe);
   if(relevant.length===group.length)
    observations.push({head:plate.head,cells:group.length,seed,top:top.map(({id,x,y,owner})=>({id,x,y,owner})),toe:toe.map(({id,x,y,owner})=>({id,x,y,owner}))});
  }
  const stats={...totals};
  return {ops,observations,counts:stats};
 }
 function paint(chunk,c,inspect){
  const coverage={},[ox,oy]=chunk.origin;
  for(const o of chunk.pilot){
   let accepted=0;
   const {data,width,height}=o.image;
   for(let y=Math.max(o.y,oy);y<Math.min(o.y+height,oy+H);y++)for(let x=Math.max(o.x,ox);x<Math.min(o.x+width,ox+W);x++){
    const local=(y-o.y)*width+x-o.x,a=data[4*local+3];
    if(!a)continue;
    const i=(y-oy)*W+x-ox,z=(c.depth[i]-y-.5)/2;
    if(c.owners[i]!==o.owner||c.parts[i]!== (o.kind==='top'?2:1)||Math.abs(z-(o.kind==='top'?64:0))>.002)continue;
    for(let k=0;k<3;k++)c.data[4*i+k]+=a/255*(data[4*local+k]-c.data[4*i+k]);
    if(inspect){c.source[i]=o.index;c.texel[i]=local;}
    accepted++;
   }
   if(inspect&&accepted)coverage[o.kind+':'+o.owner]={name:o.name,accepted,kind:o.kind,owner:o.owner};
  }
  return coverage;
 }
 return {scene,paint};
}
export function localOps(scene,[x,y]){
 return scene.ops.filter(o=>o.x<x+W&&o.y<y+H&&o.x+o.image.width>x&&o.y+o.image.height>y);
}

import {meshRaster} from '/codex-rts-play/fronts/r10/3/frontier-standard/frontier-standard-art.mjs';

export function buildRelief(spec,image,surface){
 const layer=(row,id)=>surface({id,color:row.color,offset:row.offset});
 function geometry(row,id,mesh,expectedTag){
  const out=layer(row,id),q=image(row.aux);
  const {width,height,data}=out.image;
  if(q.width!==width||q.height!==height)throw Error('Unpaired relief '+id);
  Object.assign(out,meshRaster(out,mesh));
  for(let i=0,k=0;i<out.tags.length;i++,k+=4){
   const a=data[k+3],tag=q.data[k+2],d=(q.data[k]*256+q.data[k+1]-32768)/64;
   if(Boolean(a)!==Boolean(tag)||tag&&(
    tag!==expectedTag||out.tags[i]!==tag||Math.abs(out.depth[i]-d)>.008
   ))throw Error('Relief mesh/Q6 mismatch '+id+' at '+i);
   if(!tag)out.tags[i]=0;
  }
  return out;
 }
 function crease(row,id,lip,receiver){
  const mark=layer(row,id),q=image(row.aux);
  const {width,height,data}=mark.image;
  if(q.width!==width||q.height!==height)throw Error('Unpaired crease '+id);
  for(let i=0,k=0;k<data.length;i++,k+=4){
   const a=data[k+3],tag=q.data[k+2],d=(q.data[k]*256+q.data[k+1]-32768)/64;
   if(Boolean(a)!==Boolean(tag)||a&&(tag!==receiver||
      Math.abs(d-(receiver===1?mark.offset[1]+Math.floor(i/width)+128.5:lip.depth[i]))>.008))
    throw Error('Crease receiver mismatch '+id+' at '+i);
  }
  return mark;
 }
 const pieces=new Map(spec.pieces.map(row=>{
  const wall=geometry(row,row.id,{...row.wallMesh,
   triangles:row.wallMesh.triangles.map(t=>({...t,artPart:2}))},2);
  const stations=image(row.opticalParts);
  if(stations.width!==wall.image.width||stations.height!==wall.image.height)throw Error('Unpaired rock stations '+row.id);
  const kinds=Uint8Array.from(wall.tags,(tag,i)=>{
   const v=stations.data[i*4];
   if(Boolean(v)!==Boolean(tag)||v>4)throw Error('Unexpected rock station '+row.id+' at '+i);
   return v;
  });
  const side=row.sideLip,triangles=side.quads.flatMap((_,i)=>[
   {indices:[[i,0],[i,1],[i,2]],artPart:4},{indices:[[i,0],[i,2],[i,3]],artPart:4}
  ]);
  const lip=geometry(side,row.id+'-lip',{relativeABZ:side.quads,triangles},4);
  const split=row.crease&&{id:row.crease.id,fold:row.crease.fold,
   top:crease(row.crease.top,row.id+'-crease-top',lip,1),side:crease(row.crease.side,row.id+'-crease-side',lip,4)};
  return [row.id,{...wall,fullMesh:true,crownABZ:row.crownABZ,family:row.family,portIn:row.portIn,portOut:row.portOut,
   relief:true,kinds,lip,rim:layer(row.rim,row.id+'-rim'),crease:split}];
 }));
 const straight=spec.placement.straight.pieces.map(id=>pieces.get(id));
 const corner=pieces.get(spec.placement.concave.pieces[0]);
 return {ports:spec.ports,straight,corner};
}

function portsMeet(a,left,b,right){
 return left.length===right.length&&left.every((p,i)=>
  Math.abs(a[0]+p[0]-b[0]-right[i][0])<1e-7&&
  Math.abs(a[1]+p[1]-b[1]-right[i][1])<1e-7&&
  Math.abs(p[2]-right[i][2])<1e-7);
}

export function reliefSlots(rings,bank){
 let best;
 const {straight,corner,ports}=bank;
 for(const sites of rings){
  const n=sites.length,at=i=>sites[(i+n)%n];
  const straightOK=i=>at(i).eligible&&at(i).family===straight[0].family;
  for(let i=0;i<n;i++){
   if(!straightOK(i)||straightOK(i-1))continue;
   let count=1;
   while(count<n&&straightOK(i+count))count++;
   const two=count===2&&at(i-1).family==='northEast-southEast'&&at(i+2).family==='southEast-southWest';
   if(count<4&&!two)continue;
   const begin=i+(count>4?1:0),group=new Map();
   for(let j=0;j<(two?2:4);j++)group.set(at(begin+j),straight[j]);
   if(!two)for(let j=4;j<n;j++){
    const site=at(begin+j);
    if(site.family===corner.family&&site.eligible){group.set(site,corner);break;}
   }
   const valid=[...group].every(([s,p])=>{
    const l=at(s.index-1),r=at(s.index+1);
    const left=group.get(l)??ports[l.family],right=group.get(r)??ports[r.family];
    return left&&right&&portsMeet(s.vertex,p.portIn,l.vertex,left.portOut)&&portsMeet(s.vertex,p.portOut,r.vertex,right.portIn);
   });
   const point=at(i).vertex,x=point[0]-point[1],y=point[0]+point[1];
   if(valid&&(!best||count>best.count||count===best.count&&(x>best.x||x===best.x&&y>best.y)))best={count,x,y,group};
  }
 }
 return best?.group??new Map();
}

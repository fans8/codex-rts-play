const W=640,H=480;
const point=([a,b])=>[32+32*(a-b),16+16*(a+b)];

function pixels(layer,vertex,origin,visit){
 const [wx,wy]=point(vertex),[ox,oy]=origin,[dx,dy]=layer.offset;
 const left=wx+dx,top=wy+dy,{width,height,data}=layer.image;
 for(let y=Math.max(top,oy);y<Math.min(top+height,oy+H);y++){
  for(let x=Math.max(left,ox);x<Math.min(left+width,ox+W);x++){
   const texel=(y-top)*width+x-left,p=4*texel,alpha=data[p+3];
   if(alpha)visit((y-oy)*W+x-ox,x+.5,y+.5,wy,data,p,texel,alpha);
  }
 }
}

export function foldSites(cap,origin){
 const result=new Set();
 for(const row of cap.parts){
  if(!row.piece.relief)continue;
  pixels(row.piece.lip,row.vertex,origin,i=>result.add(i));
 }
 return result;
}

export function drawReliefLip(row,c,origin,identify,put){
 const {piece,vertex}=row;
 if(!piece.relief)return;
 const lip=piece.lip;
 pixels(lip,vertex,origin,(i,x,y,wy,data,p,texel,alpha)=>{
  const d=wy+lip.depth[texel],z=(d-y)/2;
  if(!(z>0&&z<64))return;
  const owner=identify(row.high,x,y+z);
  // This lip closes only the upper face of the same piece. An unrelated
  // closer face still wins, even when it occupies the same screen ray.
  const aboveOwnWall=c.mounts.get(i)===row&&c.parts[i]===3&&(c.depth[i]-y)/2>56;
  put(c,i,d,owner,4,17,data,p,alpha,lip.index,4,row,aboveOwnWall);
 });
}
export function paintReliefMarks(row,c,origin,flatOwner,put){
 const {piece,vertex}=row;
 if(!piece.relief)return;
 const {crease}=piece;
 function blend(i,data,p,alpha,mark,texel){
  for(let k=0;k<3;k++)c.data[4*i+k]+=alpha/255*(data[p+k]-c.data[4*i+k]);
  if(c.source){c.source[i]=mark.index;c.texel[i]=texel;}
 }
 function top(mark){
  pixels(mark,vertex,origin,(i,x,y,wy,data,p,texel,alpha)=>{
   const owner=flatOwner(i,x,y),d=y+128;
   if(owner<0)return;
   if(c.parts[i]===2&&Math.abs(c.depth[i]-d)<.004){
    blend(i,data,p,alpha,mark,texel);
   }else if(alpha===255&&c.mounts.get(i)===row&&c.parts[i]===3&&c.depth[i]<d){
    // The authored rim can sit slightly above this piece's optical
    // crown line. Its exact mask and real flat Dirt own the ray here.
    put(c,i,d,owner,2,1,data,p,alpha,mark.index,1,row);
   }
  });
 }
 top(piece.rim);
 if(!crease)return;
 top(crease.top);
 pixels(crease.side,vertex,origin,(i,x,y,wy,data,p,texel,alpha)=>{
  if(c.mounts.get(i)===row&&c.parts[i]===4&&Math.abs(c.depth[i]-(wy+piece.lip.depth[texel]))<.004)
   blend(i,data,p,alpha,crease.side,texel);
 });
}

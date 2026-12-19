const mod=(i,n)=>((i%n)+n)%n;
const clamp=(i,from,to)=>Math.min(to,Math.max(from,i));
const [left,top]=[156,524];
const feather=24;

export function paintSnow(receiver,origin,{phase,exterior}) {
 const {data,parts,owners,depth}=receiver;
 for(let j=0,i=0;j<480;j++){
  const worldY=origin[1]+j, localY=worldY-top;
  const exteriorRow=mod(worldY,exterior.height)*exterior.width;
  for(let k=0;k<640;k++,i++){
   const p=i*4;
   if(parts[i]!==7&&(parts[i]!==1||owners[i]<0||depth[i]!==worldY+.5||!data[p+3]))continue;
   const worldX=origin[0]+k, localX=worldX-left;
   const e=(exteriorRow+mod(worldX,exterior.width))*4;
   const u=clamp(localX,0,phase.width-1),v=clamp(localY,0,phase.height-1);
   const dx=localX-u,dy=localY-v;
   const d2=dx*dx+dy*dy;
   if(d2>=feather*feather){
    for(let c=0;c<3;c++)data[p+c]=exterior.data[e+c];
    continue;
   }
   let col=u,row=v,weight=1;
   if(d2){
    col=clamp(u-dx+4*dy,0,phase.width-1);row=clamp(v-dy+dx,0,phase.height-1);
    const t=Math.sqrt(d2)/feather;
    weight=1-t*t*(3-2*t);
   }
   const q=(row*phase.width+col)*4;
   for(let c=0;c<3;c++){
    const under=exterior.data[e+c];
    data[p+c]=Math.round(under+(phase.data[q+c]-under)*weight);
   }
  }
 }
}

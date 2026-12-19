// The original flat prism at z=0. Pixel centres never lie on a diamond
// boundary: half-integer y and quarter-offset x do not tie. Keep the original
// 128 px apron and invalid depth; no new owner or terrain is created there.
const W=640,H=480,N=W*H;
export function snowReceiver({width,height},[ox,oy]){
 const data=new Uint8ClampedArray(N*4),owners=new Int32Array(N).fill(-1);
 const depth=new Float32Array(N).fill(-Infinity),parts=new Uint8Array(N),mask=new Uint8Array(N*4);
 const maxX=64*width+32+128,maxY=16*height+16+128;
 for(let j=Math.max(0,-128-oy);j<Math.min(H,maxY-oy);j++){
  const y=oy+j+.5,v=(y-16)/32;
  for(let x=Math.max(0,-128-ox),i=j*W+x;x<Math.min(W,maxX-ox);x++,i++){
   const u=(ox+x+.5-32)/64,a=Math.floor(v+u+.5),b=Math.floor(v-u+.5);
   const row=a+b,col=a-Math.ceil(row/2);
   data[4*i+3]=255;
   if(row<0||col<0||row>=height||col>=width){parts[i]=7;continue}
   parts[i]=1;owners[i]=row*width+col;depth[i]=y;mask[4*i]=9;
  }
 }
 return {result:{data,owners,depth,parts,shade:undefined},mask};
}

export async function decodeLossless(data,max=8000000){
 const codec=new ImageDecoder({type:"image/webp",data,colorSpaceConversion:"none",preferAnimation:false});
 let image;
 try{
  ({image}=await codec.decode({frameIndex:0}));
  const {codedWidth:width,codedHeight:height}=image;
  if(!width||!height||width*height>max)throw Error("Terrain texture dimensions");
  const out=new Uint8ClampedArray(width*height*4);
  await image.copyTo(out);if(image.format.startsWith("BG"))for(let i=0;i<out.length;i+=4){const r=out[i];out[i]=out[i+2];out[i+2]=r}
  return {width,height,data:out};
 }finally{image?.close();codec.close()}
}

export const mode=typeof ImageDecoder!=='undefined'&&/Chrome\//.test(navigator.userAgent)?'fast':'portable';
export function transfer(k){
 const next=mode==='fast'&&k.endsWith('.png')?k.slice(0,-3)+'webp':k;
 return '/lossless/'+mode+next;
}
export function terrainFetch(k,options){return globalThis.fetch(k.endsWith('.png')||k.endsWith('.webp')||k.endsWith('.bin')||k.endsWith('.json')&&(k.startsWith('/sand-shared/')||k.startsWith('/frontier-'))?transfer(k):k,options)}

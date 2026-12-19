import {decodeLossless} from '/codex-rts-play/fronts/r10/0/lossless/transport.mjs';
export async function decodeApprovedPng(buffer){if(new Uint8Array(buffer)[0]===82)return decodeLossless(buffer,4000000);
 const input=new Uint8Array(buffer),view=new DataView(buffer);
 if(input.length<33||input.slice(0,8).join()!=='137,80,78,71,13,10,26,10')
  throw Error('Invalid native cliff PNG signature');
 const w=view.getUint32(16),h=view.getUint32(20),channels=input[25]===6?4:input[25]===2?3:input[25]===0?1:0;
 if(!channels||input[24]!==8||input[26]||input[27]||input[28]||w<1||h<1||w*h>4000000)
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
 const decoded=new Uint8Array(stride*h),data=new Uint8ClampedArray(w*h*4);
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
 for(let i=0,p=0;p<data.length;i+=channels,p+=4){
  data[p]=decoded[i];data[p+1]=decoded[i+(channels===1?0:1)];data[p+2]=decoded[i+(channels===1?0:2)];data[p+3]=channels===4?decoded[i+3]:255;
 }
 return {width:w,height:h,data};
}


import {terrainFetch as fetch,decodeLossless,mode,transfer} from '/codex-rts-play/fronts/r10/0/lossless/transport.mjs';
import {decodeApprovedPng} from '/codex-rts-play/fronts/r10/0/frontier-relief/straight-png.mjs';
async function originalMedia(){const p=fetch('/frontier-standard/materials.json',{cache:'default'}),q=fetch('/frontier-relief/materials.json',{cache:'default'});const response=await fetch('/frontier-clean/materials.json',{cache:'default'});
if(!response.ok)throw Error('Missing R15.68 material authority');
const spec=await response.json();
if(spec.model!=='r1568-clean-edge-projection')throw Error('Unexpected material model');
const pilotResponse=await p;
if(!pilotResponse.ok)throw Error('Missing R15.69 layer authority');
const pilotSpec=await pilotResponse.json();
if(pilotSpec.kind!=='v1465-standard-cliff-world')throw Error('Wrong ordinary material authority');
const reliefResponse=await q;
if(!reliefResponse.ok)throw Error('Missing V14.66 relief authority');
const reliefSpec=await reliefResponse.json();
if(reliefSpec.kind!=='frontier-64-cliff-relief-crown-preservation-v1')throw Error('Wrong relief material authority');
const decoded=new Map();
const images=new Map(await Promise.all(Object.entries({...spec.records,...pilotSpec.records,...reliefSpec.records}).map(async ([id,ref])=>{
 const key=[ref.sha256,ref.bytes,...ref.dim,!!ref.native].join('/');
 if(!decoded.has(key))decoded.set(key,(async()=>{
 const [wire,length]=ref.wire; const r=await fetch(id,{cache:'default'});
 if(!r.ok||(r.headers.has('x-frontier-sha256')&&r.headers.get('x-frontier-sha256')!==wire))throw Error('Unqualified Frontier material '+id);
 const data=await r.arrayBuffer();
 const hex=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data)),x=>x.toString(16).padStart(2,'0')).join('');
 if(length!==data.byteLength||hex!==wire)throw Error('Frontier material integrity '+id);
 let image;
 if(ref.native)image=await decodeApprovedPng(data);
 else{
  const b=await createImageBitmap(new Blob([data],{type:transfer(id).endsWith('.webp')?'image/webp':'image/png'}),{colorSpaceConversion:'none'});
  const ctx=new OffscreenCanvas(b.width,b.height).getContext('2d',{willReadFrequently:true});
  ctx.drawImage(b,0,0);b.close();
  image=ctx.getImageData(0,0,ctx.canvas.width,ctx.canvas.height);
 }
 if(image.width!==ref.dim[0]||image.height!==ref.dim[1])throw Error('Frontier material dimensions '+id);
 return image;})());return [id,await decoded.get(key)];
})));
return {spec,pilotSpec,reliefSpec,images}}
export const pending=typeof window==='undefined'?null:originalMedia();
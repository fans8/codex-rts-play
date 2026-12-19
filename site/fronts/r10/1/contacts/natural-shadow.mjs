import {appearanceSeed,combine} from "/codex-rts-play/fronts/r10/1/cliff-seed/choice.mjs";
import {decodeApprovedPng as readStraight} from '/codex-rts-play/fronts/r10/1/frontier-relief/straight-png.mjs';
const pngVariants={"/frontier-g3/fb4ad3f1fc2499435b67.webp":{"route":"/frontier-g3/webkit-11e75f03ea0c182d3f17.png","bytes":1321878,"sha256":"11e75f03ea0c182d3f1769e019c2036c28783265bf7fbf05c01f83785679e05b","raw":"b39ef624c556c7bd70721a1e4a42ee22d82a946c7fc0bc9a1b2cb3a724587424","size":[2048,1024]},"/frontier-g3/865c10f99411a0046e5c.webp":{"route":"/frontier-g3/webkit-710bb2aec8ce12d98af6.png","bytes":116962,"sha256":"710bb2aec8ce12d98af681b7e82bab1f1c3579a9596c90c38489fa3d9e3559e5","raw":"bae42463fc84d685936fc153558190c41bfe99a0c6fa690a4f6d041cc6e7e724","size":[2048,1024]},"/frontier-g3/9c5adc6e7775fd519940.webp":{"route":"/frontier-g3/webkit-bc93fdbd589ed11cf1b0.png","bytes":4019,"sha256":"bc93fdbd589ed11cf1b0d9df4b539dbd5e69cfa258d85b2cd8addc289b9d5e3b","raw":"857627f9a7f891fd23e1eca8839f235d6430d29aebd85a4e48c882d0075936c4","size":[180,93]},"/frontier-g3/459bdd26a125b2874757.webp":{"route":"/frontier-g3/webkit-23fb4e39bbee24efda99.png","bytes":12630,"sha256":"23fb4e39bbee24efda99d65c01980cbaa2a247109f74ce1bba81ddc1ebed65fb","raw":"df2c974f94c34782bb86d3d77eacbb5aa6c0c7079e697a051309a24479a13a8d","size":[828,745]},"/frontier-g3/9b9ab6c5ef9d62a92ee2.webp":{"route":"/frontier-g3/webkit-17ce1b685831a22d9022.png","bytes":475778,"sha256":"17ce1b685831a22d90228c44c70e11350baf41b2e573e0aa4f96e7a96869c626","raw":"c13fb545874450e2a8e4bb3031cdf9503308d6f1d1fb9046b6eb34e2e9c7b610","size":[576,416]},"/frontier-g3/1b29209a3cde6616c4d3.webp":{"route":"/frontier-g3/webkit-9743c7e8c917cb955588.png","bytes":438458,"sha256":"9743c7e8c917cb9555887557d84169ce2f00e6b3d5d38f6af1093999b81361a5","raw":"52e45924818af7e5ab73dbe28255aaf3c733c1fde0f36f22394b51d86569d158","size":[576,416]},"/frontier-g3/d45d1215e6814b6904d4.webp":{"route":"/frontier-g3/webkit-3a2f0310196b0928c934.png","bytes":472580,"sha256":"3a2f0310196b0928c934ff699c4b38eb0d846ea9edd9fd2dd1c4b430c0190ece","raw":"fd817af63884bbd2697903b31e2a3b099cd6264563fecc2bba3ca82e0e5dd481","size":[576,416]},"/frontier-g3/5c9ef7827479c6b3ebc8.webp":{"route":"/frontier-g3/webkit-41fb78a548a4c8c5463e.png","bytes":505007,"sha256":"41fb78a548a4c8c5463e1dbace91cc63cb6c9750471e0577e36ae7ef5fcc05b4","raw":"6b971eccc8da6508fa91346ea1bb37e85a931f8de6971e4a15ac612af5c1e29d","size":[576,416]},"/frontier-g3/c83e3016dd0f6315277e.webp":{"route":"/frontier-g3/webkit-40525465bff496546010.png","bytes":50926,"sha256":"40525465bff496546010c7caecdb7a1bc44f1287a19e069d6758d65f62ab5652","raw":"7fc7e035127fb5ee5860b69c89804a4898fbbe708268c523fcb6682736d333a6","size":[256,72]},"/frontier-g3/d0f51ec1e69e35914149.webp":{"route":"/frontier-g3/webkit-ad24237ecdbbb8bebdc6.png","bytes":275716,"sha256":"ad24237ecdbbb8bebdc61941ffe3a992dabd0b147c756d580de5ecd86dc34e48","raw":"247707c00167d7ecb1833bd03b0194e088f31ef532954d9e73c4351e154c5a61","size":[1024,507]},"/frontier-g3/951f49d4bb91048f5735.webp":{"route":"/frontier-g3/webkit-7922fbf9482834599bc3.png","bytes":850804,"sha256":"7922fbf9482834599bc3c8dee3129fde24f3bad76e9a8a6d97292fc04e56dd87","raw":"2be197845d8acf5633c273c1a9cdc057a2e09d6eeecaa374f74456a22aff7283","size":[1024,1917]},"/frontier-g3/7a3f995a345cfaf6b1b8.webp":{"route":"/frontier-g3/webkit-1b7f958bd9c7a88d0528.png","bytes":130152,"sha256":"1b7f958bd9c7a88d0528c78d449dbe4373f91d9e386bb1a974999074b80e538a","raw":"5cb0701d5f4c6532e181738f62690b0ab01ce8cac5848de2d3e10ee9c00abc1e","size":[1024,1917]},"/frontier-g3/8e67dac14fe8f53d05b7.webp":{"route":"/frontier-g3/webkit-9d0495f4d8dcbb353f20.png","bytes":1000266,"sha256":"9d0495f4d8dcbb353f20d6c89fad80d8ccca8482801fb35a78e20ccde80f22a8","raw":"1a34319806f9cfc2bf750f238aa93996f96a67fd7e4ced3ca0fa435ee76f64c1","size":[1024,1657]},"/frontier-g3/f4da882a24adaf317680.webp":{"route":"/frontier-g3/webkit-ab9170443b30992e4bb2.png","bytes":83606,"sha256":"ab9170443b30992e4bb269bfb619ca780909a5813f40922702d6af19e81557fa","raw":"1db62d59b23b17356d9178593dc6b257d8840142b5daa450b020b6cf939c6aaa","size":[1024,1657]},"/frontier-g3/9a093c3d7bcb74259d70.webp":{"route":"/frontier-g3/webkit-bc8a9b391a196e74c0db.png","bytes":1160,"sha256":"bc8a9b391a196e74c0db61c9e6ce3e52f2a695080dc7e5487b3bf027f38c0e69","raw":"31f4b9631f5b184acf0b1b9d9c219ae6ba455d30bbf21b35e71bcdbf3201e9c8","size":[230,185]},"/frontier-g3/0961334f369215be1014.webp":{"route":"/frontier-g3/webkit-6d0e96ea2b883af4f8eb.png","bytes":1831,"sha256":"6d0e96ea2b883af4f8eb06a847c96ae3fe80cfa4b84191bb5c01b3e31343c722","raw":"f8a72db51591724d6ed30703296c5afe47d7a7faa86c5861c4e4484322095a3c","size":[230,185]},"/frontier-g3/3cc4a9dc17e5381fe3db.webp":{"route":"/frontier-g3/webkit-489aeeaed88850dc7902.png","bytes":6640,"sha256":"489aeeaed88850dc7902a0392a03e17d3683002a5ea797de72ba5ad0f4f04760","raw":"f3590b44a4ad69a03c0b0e4f50d05c9e96e6e4aa1649f69b0d0f0f5bef79c83d","size":[230,185]},"/frontier-g3/a197bda088e70047cf56.webp":{"route":"/frontier-g3/webkit-dedbec3bd3c9147d45ca.png","bytes":1094,"sha256":"dedbec3bd3c9147d45ca9156b6c6345b4189c9ae6eb9379c9f9c85cac4df4c4a","raw":"188f83e45535ece5df73a5b70f5cbfbc027d6553abf7134548eab17dc6bed104","size":[230,140]},"/frontier-g3/9c39c1f4a6f57970ac22.webp":{"route":"/frontier-g3/webkit-ea5ee8d7d4ab619f1870.png","bytes":2153,"sha256":"ea5ee8d7d4ab619f18709cfddbf99e6bed79dd0dc2738162395d8ff289ed7b1f","raw":"24350d9ac15d9f96543cae15552f0e7fe28d7832faf44dffedd0e1c1156d3618","size":[230,140]},"/frontier-g3/da12b398a94a89546ae7.webp":{"route":"/frontier-g3/webkit-a8177bcfd34a1b606459.png","bytes":4836,"sha256":"a8177bcfd34a1b606459f39b69783d9a70162ddd3a27a4943b8ba725d85b3b73","raw":"cd64c9a1c68e7853604e5b00f6dd0748dd33c409db6ca04abd6f896db81770f1","size":[230,140]}};
const straightPath=/AppleWebKit/.test(navigator.userAgent)&&!/(?:Chromium|Chrome|Edg)\//.test(navigator.userAgent);
async function decodeWebP(bytes){
 const im=await createImageBitmap(new Blob([bytes],{type:'image/webp'}),{colorSpaceConversion:'none',premultiplyAlpha:'none'});
 const {width,height}=im,gl=webgl??=new OffscreenCanvas(1,1).getContext('webgl2',{premultipliedAlpha:false});
 const tx=gl.createTexture(),fb=gl.createFramebuffer(),data=new Uint8ClampedArray(width*height*4);
 gl.bindTexture(gl.TEXTURE_2D,tx);gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);
 gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tx,0);
 gl.readPixels(0,0,width,height,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(data.buffer));
 gl.deleteFramebuffer(fb);gl.deleteTexture(tx);im.close();return {width,height,data};
}
let webgl;
const digest=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),x=>x.toString(16).padStart(2,'0')).join('');
async function image(pin){if(straightPath)pin=pngVariants[pin.route];
 const r=await fetch(pin.route);if(!r.ok)throw Error(pin.route);
 const bytes=await r.arrayBuffer();if(bytes.byteLength!==pin.bytes||await digest(bytes)!==pin.sha256)throw Error('G3 input '+pin.route);
 const img=await (straightPath?readStraight:decodeWebP)(bytes);if(await digest(img.data)!==pin.raw)throw Error('Unreliable straight RGBA '+pin.route);
 return img
}

const spec={"buildings":{"base":{"anchor":[95,104],"sourceRect":[0,0,190,150],"frame":[190,150],"route":"/codex-rts-play/assets/rts/base-comsat-lifecycle/art-11-55b-v1/1x/base-healthy-idle-body.webp","bodySha256":"fb566e6c4eb97bbf5ba4b8c2efc251fc432c431af219bca76ae27be983d8c4dc","offsetFromGround":[-109,-116],"size":[230,185],"flagExcluded":0,"body":"unchanged healthy idle complete grounded only. Retain baked shading and original flag shadow once.","contact":{"route":"/frontier-g3/9a093c3d7bcb74259d70.webp","bytes":486,"sha256":"9a093c3d7bcb74259d70d96f9715e23d9059cf251e1453bdc4ebeb3066552306","raw":"31f4b9631f5b184acf0b1b9d9c219ae6ba455d30bbf21b35e71bcdbf3201e9c8"},"cast":{"route":"/frontier-g3/0961334f369215be1014.webp","bytes":964,"sha256":"0961334f369215be1014d61777726dd862689afa30f1a278b06288254e9b8902","raw":"f8a72db51591724d6ed30703296c5afe47d7a7faa86c5861c4e4484322095a3c"},"surface":{"route":"/frontier-g3/3cc4a9dc17e5381fe3db.webp","bytes":3496,"sha256":"3cc4a9dc17e5381fe3dbe80282c349033c13d2c35ecb3efd0603a1dde9ce8bb7","raw":"f3590b44a4ad69a03c0b0e4f50d05c9e96e6e4aa1649f69b0d0f0f5bef79c83d"}},"barracks":{"anchor":[128,122],"sourceRect":[68,41,152,123],"frame":[256,196],"route":"/codex-rts-play/code-12-50m-barracks-hud-v1/barracks/healthy-idle-body-1x.webp","bodySha256":"8077c55ce726026405e3b40767fbfb677e7a95a5e5e2b5e12396baf9f18f81d7","offsetFromGround":[-113,-56],"size":[230,140],"flagExcluded":93,"body":"unchanged healthy idle complete grounded only. Retain baked shading and original flag shadow once.","contact":{"route":"/frontier-g3/a197bda088e70047cf56.webp","bytes":526,"sha256":"a197bda088e70047cf564842b7a3e0ff8a8b736ed89bb88f3c0c9bc3f4e9427f","raw":"188f83e45535ece5df73a5b70f5cbfbc027d6553abf7134548eab17dc6bed104"},"cast":{"route":"/frontier-g3/9c39c1f4a6f57970ac22.webp","bytes":1178,"sha256":"9c39c1f4a6f57970ac2241d3360ba72080cc10a2057dec038c9e32330ca2c4f8","raw":"24350d9ac15d9f96543cae15552f0e7fe28d7832faf44dffedd0e1c1156d3618"},"surface":{"route":"/frontier-g3/da12b398a94a89546ae7.webp","bytes":2492,"sha256":"da12b398a94a89546ae749a8a2650f770f81eb3ce5937f7d8be4f9595bde3659","raw":"cd64c9a1c68e7853604e5b00f6dd0748dd33c409db6ca04abd6f896db81770f1"}}}};
if(typeof window!=='undefined'){
// The G3 contact image is anchored to the registered building's ground contact.
// Use simulation progress so paused builders and replay have the same shadow.
const shadowSteps=48;
const constructionStep=progress=>Math.round(Math.max(0,Math.min(1,progress))*shadowSteps);

function constructionWeights(step){
 const progress=step/shadowSteps;
 const curve=value=>value*value*(3-2*value);
 const castStart=Math.max(0,(progress-.10)/.90);
 return {
  contact:.70+.30*curve(progress),
  cast:curve(castStart),
  surface:.26+.74*curve(progress),
 };
}

 const list=spec.buildings;
 await Promise.all(Object.values(list).flatMap(b=>['contact','cast','surface'].map(async k=>{b[k]=(await image(b[k])).data})));
 webgl?.getExtension('WEBGL_lose_context')?.loseContext();webgl=null;
 const cached=new WeakMap();
 const diagnostic=window.frontierG3Readback={builds:0,frames:0,active:[]};
 window.drawFrontierG3=(ctx,world,buildings,chunks,editor)=>{
  const map=world.mapData,{cameraX,cameraY}=world.camera;
  const jobs=[];
  for(const b of buildings){
   const t=list[b.type];
   if(!t||b.hp<=0||b.flight&&b.flight.phase!=='grounded')continue;
   const progress=b.construction?.progress;
   if(progress===undefined&&b.hp<(b.type==='base'?1500:1000)*.67)continue;
   const step=Number.isFinite(progress)?constructionStep(progress):shadowSteps;
   const a=Math.floor((b.x-32)/64+(b.y-16)/32+.5),v=Math.floor((b.y-16)/32-(b.x-32)/64+.5);
   const tile=map.tiles[(a+v)*map.width+a-Math.ceil((a+v)/2)];if(!tile||tile.grade||tile.isRamp)continue;
   const z=(tile.elevation??0)*8;
   jobs.push([b.type,Math.round(b.x)+t.offsetFromGround[0],Math.round(b.y)-z+t.offsetFromGround[1],z,step]);
  }
  diagnostic.active=jobs.map(j=>j.slice(0,4));
  diagnostic.construction=jobs.filter(j=>j[4]<shadowSteps).map(([type,x,y,z,step])=>({type,x,y,z,step}));
  diagnostic.frames++;if(!jobs.length)return;
  for(const chunk of chunks){
   const [x,y]=chunk.origin,o=chunk.raster;
   const visible=jobs.filter(([id,u,v])=>u<x+640&&v<y+480&&u+list[id].size[0]>x&&v+list[id].size[1]>y);
   if(!visible.length)continue;
   const key=JSON.stringify([editor,visible]);
   let overlay=cached.get(o);
   if(overlay?.key!==key){
    const left=Math.max(x,Math.min(...visible.map(j=>j[1]))),top=Math.max(y,Math.min(...visible.map(j=>j[2])));
    const width=Math.min(x+640,Math.max(...visible.map(([id,u])=>u+list[id].size[0])))-left;
    const height=Math.min(y+480,Math.max(...visible.map(([id,u,v])=>v+list[id].size[1])))-top;
    const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;
    const data=new Uint8ClampedArray(width*height*4),strength=new Float32Array(width*height);
    for(const [id,u,v,z,step] of visible){
     const {size:[w,h],surface,contact,cast}=list[id];
     const {contact:contactWeight,cast:castWeight,surface:surfaceWeight}=constructionWeights(step);
     for(let Y=Math.max(v,top);Y<Math.min(v+h,top+height);Y++)for(let X=Math.max(u,left);X<Math.min(u+w,left+width);X++){
      const q=((Y-v)*w+X-u)*4,i=(Y-y)*640+X-x,p=(Y-top)*width+X-left;
      if(!contact[q+3]&&!cast[q+3]&&!surface[q+3])continue;
      if(o.parts[i]!== (z?2:1)||Math.abs(o.depth[i]-(Y+.5+2*z))>.001||map.tiles[o.owners[i]]?.grade)continue;
      const a=1-(1-contact[q+3]/255*contactWeight)*(1-cast[q+3]/255*castWeight),existing=(o.shade?.[i]??0)/255;
      if(existing>=1||a<strength[p]||!a&&!surface[q+3])continue;
      const wgt=!existing&&map.tiles[o.owners[i]]?.type==='dirt'?surface[q+3]/255*surfaceWeight:0;
      if(a<=existing&&!wgt)continue;
      for(let k=0;k<3;k++){
       let base=o.data[4*i+k],t=Math.round(base+wgt*(Math.max(0,Math.min(255,base+surface[q+k]-128))-base));
       data[4*p+k]=Math.round(t*(1-Math.max(a,existing))/(1-existing));
      }
      if(editor&&o.parts[i]===1){
       const owner=o.owners[i],row=Math.floor(owner/map.width),col=owner%map.width;
       const distance=Math.abs(1-Math.abs(X+.5-(32+col*64+(row%2)*32))/32-Math.abs(Y+.5-16-row*16)/16)*32/Math.sqrt(5);
       const grid=Math.min(.42,Math.max(0,.42*(1.1-distance)));
       for(let k=0;k<3;k++)data[p*4+k]+=([215,245,255][k]-data[p*4+k])*grid;
      }
      data[p*4+3]=255;strength[p]=a;
     }
    }
    canvas.getContext('2d').putImageData(new ImageData(data,width,height),0,0);
    overlay={canvas,left,top,key};cached.set(o,overlay);diagnostic.builds++;
   }
   ctx.drawImage(overlay.canvas,Math.round(overlay.left-cameraX),Math.round(overlay.top-cameraY));
  }
};
 const shadows=await import("/codex-rts-play/fronts/r10/1/frontier-shadow-1603/ground-layer.mjs");
 shadows.installBuildingShadows({manifest:shadows.activeShadowManifest,legacy:list,original:window.drawFrontierG3});
}



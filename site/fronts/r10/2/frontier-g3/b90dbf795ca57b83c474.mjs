import {mode,transfer} from '/codex-rts-play/fronts/r10/2/lossless/transport.mjs';
const compressed={"/frontier-g3/459bdd26a125b2874757.webp":{"route":"/lossless/fast/frontier-g3/459bdd26a125b2874757.webp","sha256":"1ef6aa0f9bac0917b21c29ed135895eec9b4b7d0bdd2e72b21a21a7804ed0f4e","bytes":3718},"/frontier-g3/9b9ab6c5ef9d62a92ee2.webp":{"route":"/lossless/fast/frontier-g3/9b9ab6c5ef9d62a92ee2.webp","sha256":"b69718eb861b0c8ee90cfa449aa2292af9b2aaba0310c6c3450a527ee6dcd258","bytes":324790},"/frontier-g3/d0f51ec1e69e35914149.webp":{"route":"/lossless/fast/frontier-g3/d0f51ec1e69e35914149.webp","sha256":"3846d9b29cca0093f752f7f7c66a1589440118166a28bab767dab786bf40cfae","bytes":186412},"/frontier-g3/951f49d4bb91048f5735.webp":{"route":"/lossless/fast/frontier-g3/951f49d4bb91048f5735.webp","sha256":"028ae8946ff322e7ecdbdc1a5b312ec1d7ff70cd592d947662b0f51dcee20072","bytes":506874},"/frontier-g3/7a3f995a345cfaf6b1b8.webp":{"route":"/lossless/fast/frontier-g3/7a3f995a345cfaf6b1b8.webp","sha256":"ca28f49f0328ea5778b1c796939e646c86caffbbf2755f4efdc34faf1b2593e8","bytes":68408},"/frontier-g3/8e67dac14fe8f53d05b7.webp":{"route":"/lossless/fast/frontier-g3/8e67dac14fe8f53d05b7.webp","sha256":"eb57fe8413465d768517b08720e2682ca12a3380f3ff0acdc94d3be4f837978c","bytes":540474},"/frontier-g3/f4da882a24adaf317680.webp":{"route":"/lossless/fast/frontier-g3/f4da882a24adaf317680.webp","sha256":"9ac146997f8e22d6a92d4d5031416be184406e11eb1b0c266a52c5c9e6c062d0","bytes":34202}},jointHash={"fast":{"/frontier-ramp-1492/color.png":"291d473d41b1ebad91c65a52dc810327bf9150cb16d3f7df520c39fd518cbb39","/frontier-ramp-1492/order.png":"d7be776ea1a6be5566e2fc7f4a0fe1f40849c16cad3ff734684a9f2fddb7796a"},"portable":{"/frontier-ramp-1492/color.png":"e9dc0a256868050714cbc466120f2ff6702379ec3da810a39f2eed76f0f41f0b","/frontier-ramp-1492/order.png":"7315dba2e389451865ffe697417c2c4aefda393f8101ec059144c62fdbb0f065"}};
import {appearanceSeed,combine} from "/codex-rts-play/fronts/r10/2/cliff-seed/choice.mjs";
import {decodeApprovedPng as readStraight} from '/codex-rts-play/fronts/r10/2/frontier-relief/straight-png.mjs';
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
async function image(pin){if(straightPath)pin=pngVariants[pin.route];else if(compressed[pin.route])pin={...pin,...compressed[pin.route]};
 const r=await fetch(pin.route);if(!r.ok)throw Error(pin.route);
 const bytes=await r.arrayBuffer();if(bytes.byteLength!==pin.bytes||await digest(bytes)!==pin.sha256)throw Error('G3 input '+pin.route);
 const img=await (straightPath?readStraight:decodeWebP)(bytes);if(await digest(img.data)!==pin.raw)throw Error('Unreliable straight RGBA '+pin.route);
 return img
}
const ends={"kit":{"free-north-east-high-64-side0v0":{"id":"free-north-east-high-64-side0v0","role":"shoulder","side":0,"k":0,"direction":"north-east-high","rise":64,"span":4,"port":[[0,0],[-128,128]],"offset":[-128,0],"w":128,"h":128,"base":"north-east-high-64-side0v0","originalPort":[[-16,-8],[-128,128]],"join":"NW-out","rect":[512,0,128,128],"colorHash":"2112b2c256fc4d0f48eaca97157f6d25631b8dba26161e0c4ea532b43c55b485","orderHash":"8d62bd4e7dd70dd92cefe88d0dc2cd4890cde2f0212a3d948e669a977d0f4891"},"free-north-east-high-64-side0v1":{"id":"free-north-east-high-64-side0v1","role":"shoulder","side":0,"k":1,"direction":"north-east-high","rise":64,"span":4,"port":[[0,0],[-128,128]],"offset":[-128,0],"w":128,"h":128,"base":"north-east-high-64-side0v1","originalPort":[[-16,-8],[-128,128]],"join":"NW-out","rect":[640,0,128,128],"colorHash":"20f7dca31de6d2418a1a0a366b0b9ec2e766249d44ac8d32109f6e1bdde06dee","orderHash":"312b59112f8494de7934a7a0bb48f9f8e5334312b2a7ae818d3b7568523da04d"},"free-north-west-high-64-side0v0":{"id":"free-north-west-high-64-side0v0","role":"shoulder","side":0,"k":0,"direction":"north-west-high","rise":64,"span":4,"port":[[0,0],[128,128]],"offset":[0,0],"w":128,"h":128,"base":"north-west-high-64-side0v0","originalPort":[[16,-8],[128,128]],"join":"NE-in","rect":[0,129,128,128],"colorHash":"9df4d98f777a3e8664e8d648d1d82fb30305951e49c4a0d2a78c0e60d319a22d","orderHash":"81bea48c588153338ad88760bfc700ae3ac7a767ca30347f4ee3ccbad012b3c8"},"free-north-west-high-64-side0v1":{"id":"free-north-west-high-64-side0v1","role":"shoulder","side":0,"k":1,"direction":"north-west-high","rise":64,"span":4,"port":[[0,0],[128,128]],"offset":[0,0],"w":128,"h":128,"base":"north-west-high-64-side0v1","originalPort":[[16,-8],[128,128]],"join":"NE-in","rect":[128,129,128,128],"colorHash":"0f05f1d031760daeda57e9ca0f019a7a945fb43af3d6259c3ff231bcc34b9ab4","orderHash":"ec44239351d0e1b0eaef1b2b64c1218317fd7d23013edd56ef077c8ad9b24f83"},"free-north-east-high-64-side1v0":{"id":"free-north-east-high-64-side1v0","role":"shoulder","side":1,"k":0,"direction":"north-east-high","rise":64,"span":4,"port":[[0,0],[-128,128]],"offset":[-128,0],"w":128,"h":129,"base":"north-east-high-64-side1v0","originalPort":[[16,8],[-128,128]],"join":"SE-in","rect":[0,0,128,129],"colorHash":"6536e8baa66ea8c565fa5e8519587dd05b9c5bbb8afb54f3b9406cd7c3fabe25","orderHash":"2d830368899953055858485dedd9514f9ac2f028dd5998f5730d692ce30bb871"},"free-north-east-high-64-side1v1":{"id":"free-north-east-high-64-side1v1","role":"shoulder","side":1,"k":1,"direction":"north-east-high","rise":64,"span":4,"port":[[0,0],[-128,128]],"offset":[-128,0],"w":128,"h":129,"base":"north-east-high-64-side1v1","originalPort":[[16,8],[-128,128]],"join":"SE-in","rect":[128,0,128,129],"colorHash":"b2c9b21fc7ac8648e0f799db91b4bced03ebeedbe46a17d68d55dcd40ca3e73a","orderHash":"2cc2e3dedf52b894d9d8bf8a03c9ce8d4dc45de22b46f6376d60d68bed30e367"},"free-north-west-high-64-side1v0":{"id":"free-north-west-high-64-side1v0","role":"shoulder","side":1,"k":0,"direction":"north-west-high","rise":64,"span":4,"port":[[0,0],[128,128]],"offset":[0,0],"w":128,"h":129,"base":"north-west-high-64-side1v0","originalPort":[[-16,8],[128,128]],"join":"SW-out","rect":[256,0,128,129],"colorHash":"9e68656d661603b36e2837f81eae1585a4a0522789c30e56664bda14d5fc146c","orderHash":"dcc9c1d093a65bacdadf5c544c2d87d6ff6125fda1ef2def7729e03d8b1b42df"},"free-north-west-high-64-side1v1":{"id":"free-north-west-high-64-side1v1","role":"shoulder","side":1,"k":1,"direction":"north-west-high","rise":64,"span":4,"port":[[0,0],[128,128]],"offset":[0,0],"w":128,"h":129,"base":"north-west-high-64-side1v1","originalPort":[[-16,8],[128,128]],"join":"SW-out","rect":[384,0,128,129],"colorHash":"6df974f951f50757ce38608773f1672d6d2e7a05914f3f13f20869294d7b3a6d","orderHash":"772c2937f5155f65b8009d86cf4cd5af969345badb8d20500ca3570fc03770d6"},"free-east-high-64-side1v0":{"id":"free-east-high-64-side1v0","role":"shoulder","side":1,"k":0,"direction":"east-high","rise":64,"span":4,"port":[[0,0],[-128,0]],"offset":[-128,-1],"w":128,"h":73,"base":"east-high-64-side1v0","originalPort":[[-16,8],[-128,0]],"join":"SW-in","rect":[512,129,128,73],"colorHash":"7680815daf0d75a86d9dc98fbc347d711197dc7937d4285328211aef04638b00","orderHash":"b91e3f32407bd31d994682500e33850cc02c6e55aaacc0bb7065c7307f816ddf"},"free-west-high-64-side1v1":{"id":"free-west-high-64-side1v1","role":"shoulder","side":1,"k":1,"direction":"west-high","rise":64,"span":4,"port":[[0,0],[128,0]],"offset":[0,-1],"w":128,"h":76,"base":"west-high-64-side1v1","originalPort":[[16,8],[128,0]],"join":"SE-out","rect":[256,129,128,76],"colorHash":"900177abcc68be01ab4729afc79a73251aff21fc2978d9fd3d80df2cd78be0af","orderHash":"f926847095d3ea3ce4c2f629589118a65796b71d6ab3620831b985471a52d08e"},"free-east-high-64-side1v1":{"id":"free-east-high-64-side1v1","role":"shoulder","side":1,"k":1,"direction":"east-high","rise":64,"span":4,"port":[[0,0],[-128,0]],"offset":[-128,0],"w":128,"h":72,"base":"east-high-64-side1v1","originalPort":[[-16,8],[-128,0]],"join":"SW-in","rect":[640,129,128,72],"colorHash":"ae1ad170c7649c2ddf88a4cde2db9993255ee8eac464dc535638cf5746f72ea8","orderHash":"b82bb5b8f8d12bc4cf15a657dff9aa668a9e949515a607e01ed9d9cd986aeaeb"},"free-west-high-64-side1v0":{"id":"free-west-high-64-side1v0","role":"shoulder","side":1,"k":0,"direction":"west-high","rise":64,"span":4,"port":[[0,0],[128,0]],"offset":[0,0],"w":128,"h":75,"base":"west-high-64-side1v0","originalPort":[[16,8],[128,0]],"join":"SE-out","rect":[384,129,128,75],"colorHash":"a70872bb58e87e65925dab05a657bdb0e59849b85429e79af6a26aaea5a1baa3","orderHash":"8d28e9c5f1358ec9b7dec7812e6f3664270cfc3274d8166962899bae98d25677"},"free-north-east-high-32-side0v0":{"id":"free-north-east-high-32-side0v0","role":"shoulder","side":0,"k":0,"direction":"north-east-high","rise":32,"span":2,"port":[[0,0],[-64,64]],"offset":[-64,0],"w":64,"h":64,"base":"north-east-high-32-side0v0","originalPort":[[-16,-8],[-64,64]],"join":"NW-out","rect":[256,257,64,64],"colorHash":"62696083cb0c370a622519cbf570283db89c7eac892f4c8c23790e22497b2556","orderHash":"72d07699ad017dde3730cb39438be44eb22f586a464f0b08c4567db199a5be97"},"free-north-east-high-32-side0v1":{"id":"free-north-east-high-32-side0v1","role":"shoulder","side":0,"k":1,"direction":"north-east-high","rise":32,"span":2,"port":[[0,0],[-64,64]],"offset":[-64,0],"w":64,"h":64,"base":"north-east-high-32-side0v1","originalPort":[[-16,-8],[-64,64]],"join":"NW-out","rect":[320,257,64,64],"colorHash":"c30c9a99f74ba3599d6c4e3c380d67caf209191efa0fc11906a37d5a62a465b2","orderHash":"5ba9c2cea86acd23e4e302655f85e85b397a1bde7959b78c0c2626e9218ecbcb"},"free-north-west-high-32-side0v0":{"id":"free-north-west-high-32-side0v0","role":"shoulder","side":0,"k":0,"direction":"north-west-high","rise":32,"span":2,"port":[[0,0],[64,64]],"offset":[0,0],"w":64,"h":64,"base":"north-west-high-32-side0v0","originalPort":[[16,-8],[64,64]],"join":"NE-in","rect":[384,257,64,64],"colorHash":"aca9e5ddf58c2ee09fcfe3d7d9d129b459ab71b36a4de9d0542406083e8a6564","orderHash":"bf98a6cd02c56d84cf4936933e9118f64e7b5c14a0720404d4d2279ea0b06efe"},"free-north-west-high-32-side0v1":{"id":"free-north-west-high-32-side0v1","role":"shoulder","side":0,"k":1,"direction":"north-west-high","rise":32,"span":2,"port":[[0,0],[64,64]],"offset":[0,0],"w":64,"h":64,"base":"north-west-high-32-side0v1","originalPort":[[16,-8],[64,64]],"join":"NE-in","rect":[448,257,64,64],"colorHash":"a34c972436f1aeb4fa884920accd0a317daf9e704777a05837481248a57d782e","orderHash":"e3637ebaa9f7a0dc33f7ba4466a0485c88d5c091e66e37ed77b7c3ac4bc89aac"},"free-north-east-high-32-side1v0":{"id":"free-north-east-high-32-side1v0","role":"shoulder","side":1,"k":0,"direction":"north-east-high","rise":32,"span":2,"port":[[0,0],[-64,64]],"offset":[-64,0],"w":64,"h":65,"base":"north-east-high-32-side1v0","originalPort":[[16,8],[-64,64]],"join":"SE-in","rect":[0,257,64,65],"colorHash":"89b07e9124cf244235ba985a5108181a50042c84cc420aee974b6d3bc2cce08a","orderHash":"6539150cbc5d75c346ec9aaa0380d68964f41f4e487e19fa3cab18bc39702e51"},"free-north-east-high-32-side1v1":{"id":"free-north-east-high-32-side1v1","role":"shoulder","side":1,"k":1,"direction":"north-east-high","rise":32,"span":2,"port":[[0,0],[-64,64]],"offset":[-64,0],"w":64,"h":65,"base":"north-east-high-32-side1v1","originalPort":[[16,8],[-64,64]],"join":"SE-in","rect":[64,257,64,65],"colorHash":"9df1cc33d16193023158c89c277eaf63c27bc411d08771dcfb853edffd77ceaa","orderHash":"8d940526d162cc64ec211838b69499c1670788434625f9cc30ac80fc4e4769ab"},"free-north-west-high-32-side1v0":{"id":"free-north-west-high-32-side1v0","role":"shoulder","side":1,"k":0,"direction":"north-west-high","rise":32,"span":2,"port":[[0,0],[64,64]],"offset":[0,0],"w":64,"h":65,"base":"north-west-high-32-side1v0","originalPort":[[-16,8],[64,64]],"join":"SW-out","rect":[128,257,64,65],"colorHash":"d87a219b61b78cf3d18dac942e4490424ed9adef3a8dce2483dbb3c460e889e2","orderHash":"57016df54958369ee63e86126a3578fb7c84117b4fafe3fdf6f879a459ba527a"},"free-north-west-high-32-side1v1":{"id":"free-north-west-high-32-side1v1","role":"shoulder","side":1,"k":1,"direction":"north-west-high","rise":32,"span":2,"port":[[0,0],[64,64]],"offset":[0,0],"w":64,"h":65,"base":"north-west-high-32-side1v1","originalPort":[[-16,8],[64,64]],"join":"SW-out","rect":[192,257,64,65],"colorHash":"3e78b5e6460e3a4e872064eceb114917e7c1636e011f19f8b3a9bd4850f9f8b7","orderHash":"517b701e853b84d52a3ad9379552d2dc8d669fd92ca361c1aaa541512560592b"},"free-east-high-32-side1v0":{"id":"free-east-high-32-side1v0","role":"shoulder","side":1,"k":0,"direction":"east-high","rise":32,"span":2,"port":[[0,0],[-64,0]],"offset":[-64,0],"w":64,"h":34,"base":"east-high-32-side1v0","originalPort":[[-16,8],[-64,0]],"join":"SW-in","rect":[512,257,64,34],"colorHash":"6c76beb5301d769e2c9623f08f8da5dd5b5f3cb5f0146055d580a498272e84ad","orderHash":"5f2f857e4e4f4225bd73241bfbf553a0415c464866b541d5e2ecb4f57828bbb7"},"free-east-high-32-side1v1":{"id":"free-east-high-32-side1v1","role":"shoulder","side":1,"k":1,"direction":"east-high","rise":32,"span":2,"port":[[0,0],[-64,0]],"offset":[-64,0],"w":64,"h":34,"base":"east-high-32-side1v1","originalPort":[[-16,8],[-64,0]],"join":"SW-in","rect":[576,257,64,34],"colorHash":"43f6d1965e5d6a71bfb70231cd9fbb9c09dd38592356ea9599760354a0a6ba40","orderHash":"0f6997cb2a57e387a3d9ccc78f929535407ed2a20b9945f6367ea29c421dc533"},"free-west-high-32-side1v0":{"id":"free-west-high-32-side1v0","role":"shoulder","side":1,"k":0,"direction":"west-high","rise":32,"span":2,"port":[[0,0],[64,0]],"offset":[0,0],"w":64,"h":34,"base":"west-high-32-side1v0","originalPort":[[16,8],[64,0]],"join":"SE-out","rect":[640,257,64,34],"colorHash":"d071ce1a830bb1365e466501888aacb70e2ad65f1a9957334901695ae25e8c5c","orderHash":"2b2af338759f90dec4d086642f372bd690bc04dbc16d681fffa812e082fd5c13"},"free-west-high-32-side1v1":{"id":"free-west-high-32-side1v1","role":"shoulder","side":1,"k":1,"direction":"west-high","rise":32,"span":2,"port":[[0,0],[64,0]],"offset":[0,0],"w":64,"h":34,"base":"west-high-32-side1v1","originalPort":[[16,8],[64,0]],"join":"SE-out","rect":[704,257,64,34],"colorHash":"d77f620d7d989657caa8bad110b9c7600abca03670e8581413e00ecb6a139dc4","orderHash":"634858386db0700a5365060c769035042eefcc5dccdadd5361b1aca079a459ea"},"free-east-high-32-side0v0":{"id":"free-east-high-32-side0v0","role":"shoulder","side":0,"k":0,"direction":"east-high","rise":32,"span":2,"port":[[0,0],[-64,0]],"offset":[-58,-4],"w":52,"h":4,"base":"east-high-32-side0v0","originalPort":[[16,-8],[-64,0]],"join":"NE-out","rect":[416,322,52,4],"colorHash":"660a62eb6f9bf865cee43cc807050c172d2868702c2e9d89a0bf94569008408b","orderHash":"4be58ef7d6ddf1dd3236ab1074074dca3fd5ebc7428f71f577e90d5ea91bb62a"},"free-east-high-32-side0v1":{"id":"free-east-high-32-side0v1","role":"shoulder","side":0,"k":1,"direction":"east-high","rise":32,"span":2,"port":[[0,0],[-64,0]],"offset":[-59,-4],"w":54,"h":4,"base":"east-high-32-side0v1","originalPort":[[16,-8],[-64,0]],"join":"NE-out","rect":[468,322,54,4],"colorHash":"900f120195e776117c05817f92c5fa43811901c57fd5391a0683cb8b81a7cfb2","orderHash":"2c25a2d1d57e3caaf4d884822b9298765b14d577d1be8be739c3923e4cdb957d"},"free-east-high-64-side0v0":{"id":"free-east-high-64-side0v0","role":"shoulder","side":0,"k":0,"direction":"east-high","rise":64,"span":4,"port":[[0,0],[-128,0]],"offset":[-115,-6],"w":110,"h":6,"base":"east-high-64-side0v0","originalPort":[[16,-8],[-128,0]],"join":"NE-out","rect":[0,322,110,6],"colorHash":"5c38b0c40dc3252add392be917e1a3a15ba75310e365335631f1f4ca0c27d99a","orderHash":"35a703cb19aae148cbf628b4c777c6c4382f1e9355fb9f92c3dae80ea4436208"},"free-east-high-64-side0v1":{"id":"free-east-high-64-side0v1","role":"shoulder","side":0,"k":1,"direction":"east-high","rise":64,"span":4,"port":[[0,0],[-128,0]],"offset":[-103,-5],"w":98,"h":5,"base":"east-high-64-side0v1","originalPort":[[16,-8],[-128,0]],"join":"NE-out","rect":[220,322,98,5],"colorHash":"450e198eb9ff5e9fde501a9d6caee27b094e79bd98dec33285ea924f7a17a08f","orderHash":"a145d18498e97e3f90e52d5d9d8affd5c52b68e489efa8039d4744b95e9f4dfe"},"free-west-high-32-side0v0":{"id":"free-west-high-32-side0v0","role":"shoulder","side":0,"k":0,"direction":"west-high","rise":32,"span":2,"port":[[0,0],[64,0]],"offset":[5,-4],"w":54,"h":4,"base":"west-high-32-side0v0","originalPort":[[-16,-8],[64,0]],"join":"NW-in","rect":[522,322,54,4],"colorHash":"ed03a2fe9089bcb4e308fe1785eab6ce35029f2661a05ddb6c905d3066c39ce4","orderHash":"a8933313d0aa5f9f323b75256319638ddd80653b75118e6674c47150890e3f24"},"free-west-high-32-side0v1":{"id":"free-west-high-32-side0v1","role":"shoulder","side":0,"k":1,"direction":"west-high","rise":32,"span":2,"port":[[0,0],[64,0]],"offset":[6,-4],"w":52,"h":4,"base":"west-high-32-side0v1","originalPort":[[-16,-8],[64,0]],"join":"NW-in","rect":[576,322,52,4],"colorHash":"a03846384304a469b3a26ceb12a183975c67a0820b790c878b52ca5de43919a6","orderHash":"4527184f7f75e53befad7eed9dab6110785efb09a5dd9545b0d1359687eee11e"},"free-west-high-64-side0v0":{"id":"free-west-high-64-side0v0","role":"shoulder","side":0,"k":0,"direction":"west-high","rise":64,"span":4,"port":[[0,0],[128,0]],"offset":[5,-5],"w":98,"h":5,"base":"west-high-64-side0v0","originalPort":[[-16,-8],[128,0]],"join":"NW-in","rect":[318,322,98,5],"colorHash":"ed75f91804d176944fff752da26295e9eb72b4792011550c441eacabdafbaa97","orderHash":"fafc9850b2ab529dedf2f3c76b1ab5929d05bef6534748bf81df4868ef75df90"},"free-west-high-64-side0v1":{"id":"free-west-high-64-side0v1","role":"shoulder","side":0,"k":1,"direction":"west-high","rise":64,"span":4,"port":[[0,0],[128,0]],"offset":[5,-6],"w":110,"h":6,"base":"west-high-64-side0v1","originalPort":[[-16,-8],[128,0]],"join":"NW-in","rect":[110,322,110,6],"colorHash":"4ea2e2ee90c83e4ce31eeba7d97a8a2e4934cec7f519a2c24ce62ed0b63c9f03","orderHash":"e2fc3b5ea8722b2ce509d1dd82ebb88ba17b66213d1d9ed3840230b110aee9aa"}},"join":{"west-high":["NW-in","SE-out"],"east-high":["NE-out","SW-in"],"north-east-high":["NW-out","SE-in"],"north-west-high":["NE-in","SW-out"]},"preferred":{"free-north-east-high-64-side0v0":["directHalf/NW-out-0","directHalf/NW-out-1","directHalf/NW-out-2"],"free-north-east-high-64-side0v1":["directHalf/NW-out-0","directHalf/NW-out-1","directHalf/NW-out-2"],"free-north-west-high-64-side0v0":["directHalf/NE-in-0"],"free-north-west-high-64-side0v1":["directHalf/NE-in-0"],"free-north-east-high-64-side1v0":["directHalf/SE-in-0","directHalf/SE-in-1","directHalf/SE-in-2"],"free-north-east-high-64-side1v1":["directHalf/SE-in-0","directHalf/SE-in-1","directHalf/SE-in-2"],"free-north-west-high-64-side1v0":["directHalf/SW-out-0"],"free-north-west-high-64-side1v1":["directHalf/SW-out-0"],"free-east-high-64-side1v0":["directHalf/SW-in-0"],"free-west-high-64-side1v1":["directHalf/SE-out-0","directHalf/SE-out-1","directHalf/SE-out-2"],"free-east-high-64-side1v1":["directHalf/SW-in-0"],"free-west-high-64-side1v0":["directHalf/SE-out-0","directHalf/SE-out-1","directHalf/SE-out-2"],"free-north-east-high-32-side0v0":["half/NW-out-0","half/NW-out-1","half/NW-out-2"],"free-north-east-high-32-side0v1":["half/NW-out-0","half/NW-out-1","half/NW-out-2"],"free-north-west-high-32-side0v0":["half/NE-in-0","half/NE-in-1"],"free-north-west-high-32-side0v1":["half/NE-in-0","half/NE-in-1"],"free-north-east-high-32-side1v0":["half/SE-in-0","half/SE-in-1","half/SE-in-2","half/SE-in-3","half/SE-in-4","half/SE-in-5","half/SE-in-6"],"free-north-east-high-32-side1v1":["half/SE-in-0","half/SE-in-1","half/SE-in-2","half/SE-in-3","half/SE-in-4","half/SE-in-5","half/SE-in-6"],"free-north-west-high-32-side1v0":["half/SW-out-1","half/SW-out-4","half/SW-out-5","half/SW-out-6","half/SW-out-7"],"free-north-west-high-32-side1v1":["half/SW-out-1","half/SW-out-4","half/SW-out-5","half/SW-out-6","half/SW-out-7"],"free-east-high-32-side1v0":["half/SW-in-0","half/SW-in-2","half/SW-in-3"],"free-east-high-32-side1v1":["half/SW-in-0","half/SW-in-2","half/SW-in-3"],"free-west-high-32-side1v0":["half/SE-out-1","half/SE-out-2","half/SE-out-3","half/SE-out-6"],"free-west-high-32-side1v1":["half/SE-out-1","half/SE-out-2","half/SE-out-3","half/SE-out-6"],"free-east-high-32-side0v0":["half/NE-out-0","half/NE-out-1"],"free-east-high-32-side0v1":["half/NE-out-0","half/NE-out-1"],"free-east-high-64-side0v0":["directHalf/NE-out-0"],"free-east-high-64-side0v1":["directHalf/NE-out-0"],"free-west-high-32-side0v0":["half/NW-in-0","half/NW-in-1","half/NW-in-2"],"free-west-high-32-side0v1":["half/NW-in-0","half/NW-in-1","half/NW-in-2"],"free-west-high-64-side0v0":["directHalf/NW-in-0","directHalf/NW-in-1","directHalf/NW-in-2"],"free-west-high-64-side0v1":["directHalf/NW-in-0","directHalf/NW-in-1","directHalf/NW-in-2"]}};
 async function loadEnd([route,p]){const res=await fetch(transfer(route));const b=await res.arrayBuffer();if(!res.ok||await digest(b)!==jointHash[mode][route])throw Error(route);const im=await readStraight(b);if(im.width!==768||im.height!==328)throw Error('End size');return im}
 const main=typeof window!=='undefined';
async function loadArt(){
 const res=await fetch('/frontier-g3/materials.json');const buf=await res.arrayBuffer();if(await digest(buf)!=='8609346e500ef6590a76194db4703ab94bc59dba81043b10168023db014f7cff')throw Error('G3 materials');
 const spec=JSON.parse(new TextDecoder().decode(buf));
 const joints=Promise.all(Object.entries({"/frontier-ramp-1492/color.png":{"path":"asset___________________________________________________________________________________________________________________/color.png","bytes":155404,"sha256":"db8bd6e390f80ca969792900daa31bcf859c9a9a402268edcf4b885b4d476eff"},"/frontier-ramp-1492/order.png":{"path":"asset___________________________________________________________________________________________________________________/order.png","bytes":47387,"sha256":"4b94f41179fc3ab4cc347f198f91451e537abc69fa90d3dc64e04438516865f7"}}).map(loadEnd));const images=await Promise.all([spec.terrain.atlas.color,spec.terrain.atlas.order,spec.g3.kernel,spec.terrain.repair,...spec.terrain.five.images,...spec.terrain.mixed.images,...spec.terrain.road.images].map(image));
 images.push(...await joints);return {spec,images}
}
const {spec,images}=main?await loadArt():globalThis.frontierG3Input;
const [color,order,kernel,repair]=images,T=spec.terrain,K=T.kit,S=T.stones,seed=globalThis.frontierPilotSeed??48271;
if(main){const payload={spec:{terrain:T,g3:spec.g3},images};const send=w=>w.postMessage({nativeG3:{...payload,native:window.frontierNative}});if(window.registerFrontierTransfer)window.registerFrontierTransfer(send);else window.initFrontierG3Worker=send}
const stats=globalThis.frontierPatchMetrics={build:0,reuse:0,proof:0};
if(color.width!==2048||order.width!==2048||kernel.width!==180)throw Error('G3 dimensions');
const names=['NE','SE','SW','NW'],axes=[[1,0],[0,1],[-1,0],[0,-1]],mod=(a,n)=>(a%n+n)%n;
const add=([x,y],[i,j],n=1)=>[x+i*n,y+j*n],pos=([a,b])=>[32+32*(a-b),16+16*(a+b)-64];
function roll(v,salt){
 let h=(Math.imul(v[0]*2,2654435761)^Math.imul(v[1]*2,1540483477)^Math.imul(salt,1685821651)^seed)>>>0;
 h=Math.imul(h^(h>>>16),0x7feb352d);h=Math.imul(h^(h>>>15),0x846ca68b);return (h^(h>>>16))>>>0;
}
function layout(group,rings){
 const jobs=[],shapes=[];let ports=0;
 for(const c of group){
  const v=[c.a-.5,c.b-.5],k=roll(v,981)%3;
  jobs.push({id:'D'+mod(c.a,10)+mod(c.b,10)+(k?'-'+k:''),v,owner:c.id});
 }
 for(const path of rings){
  const ring=path.slice();while(ring.at(-1).heading===ring[0].heading)ring.push(ring.shift());
  const runs=[];
  for(const edge of ring){if(runs.at(-1)?.d!==edge.heading)runs.push({v:edge.from.map(x=>x/2),d:edge.heading,n:0});runs.at(-1).n++}
  const wide=runs.map(({v,d,n},i)=>+(n>=2&&runs.at(i-1).n>=3&&roll(v,d+40)%5!==0)),seq=[];
  for(const [i,{v,d,n}] of runs.entries()){
   const a=runs.at(i-1).d,k=roll(v,100+a*4+d+(a===2&&d===3?371:0))%3;
   seq.push({id:[names[a],names[d],wide[i],k].join('-'),v});
   let left=n-1-wide[i]-wide[(i+1)%runs.length],start=.5+wide[i],prev=-1;
   while(left>0){
    const at=add(v,axes[d],start),len=1+roll(at,16+d)%Math.min(4,left);
    let paint=roll(at,22+d)%3;if(paint===prev)paint=(paint+1+roll(at,79)%2)%3;
    seq.push({id:[names[d],len,paint].join('-'),v:at});prev=paint;left-=len;start+=len;
   }
  }
  const rows=[],recent=[],seen={};
  for(let i=0;i<seq.length;){
   let n=0;while(n<4&&seq[i+n]?.id.startsWith(n%2?'SW-SE-0-':'SE-SW-0-'))n++;
   const size=n===4&&roll(seq[i].v,42)%5?4:n>=2?2:0;
   let {id,v}=seq[i];if(size){v=add(v,axes[1],-.5);id='flow-'+size+'-'+roll(v,57)%3}
   i+=size||1;
   if(K[id+'-f0']){
    let kind=id.slice(0,-1),k=+id.at(-1);if(seen[kind]===k)k=(k+1+roll(v,253)%2)%3;seen[kind]=k;
    let f=roll(v,774)%5;for(let t=0;t<5&&recent.slice(-2).includes(f);t++)f=(f+1)%5;
    id=kind+k+'-f'+f;
   }
   if(!K[id])throw Error('Unknown native G3 piece '+id);
   recent.push(K[id].foot);rows.push({id,v});
  }
  const segments=new Map();
  for(const [i,j] of rows.entries()){
   const next=rows[(i+1)%rows.length],t=K[j.id],b=K[next.id],p=add(pos(j.v),t.outgoing||t.runEnd);
   if(p.join()!==add(pos(next.v),b.incoming||[0,0]).join()||t.portOut!==b.portIn)throw Error('G3 unmatched '+j.id+' '+next.id);
   ports++;jobs.push(j);
   const [x,y]=add(pos(j.v),t.incoming||[0,0]);
   let a=(x-32)/64+(y+48)/32,b0=(y+48)/32-(x-32)/64;
   for(let k=0;k<16;k++){
    if(Math.abs(a-(Math.round(a)))>.1&&Math.abs(b0-Math.round(b0))>.1)segments.set([a,b0].join(),j.id);
    if(pos([a,b0]).join()===p.join())break;
    const dir=t.kind==='edge'?t.d:t.kind==='flow'?(Math.floor(k/2)%2?2:1):k<1+t.extra*2?t.a:t.b;
    [a,b0]=add([a,b0],axes[dir],.5);
   }
  }
  for(const [i,e] of ring.entries()){
   const vertex=e.from.map(v=>v/2),a=ring.at(i-1).heading,b=e.heading;
   const row=rows.find(j=>j.v.join()===vertex.join())??rows.reduce((s,j)=>Math.hypot(j.v[0]-vertex[0],j.v[1]-vertex[1])<Math.hypot(s.v[0]-vertex[0],s.v[1]-vertex[1])?j:s);
   shapes.push({vertex,id:segments.get(vertex.join())??row.id,standard:true,family:names[a]+'-'+names[b]});
  }
 }
 return {jobs,shapes,ports};
}
const cache=new Map(),sat=x=>Math.min(1,Math.max(0,x)),smooth=x=>sat(x)**2*(3-2*sat(x));
const flat=c=>c&&!c.grade&&c.h.every(x=>x===0);
// A change in the conservative flood dependency box requires re-evaluation,
// but a neighbour with exactly the same paint inputs need not dirty its chunks.
// Reuse only the display token. Keep this generation's metadata and cache key.
function samePatch(a,b){
 if(a.x!==b.x||a.y!==b.y||a.w!==b.w||a.h!==b.h||a.shadowId!==b.shadowId)return false;
 for(const name of ['field','stoneMask','rank','owners','source','src','rgba']){
  const x=a[name],y=b[name];
  if(x.length!==y.length)return false;
  const n=x.byteLength>>>2,X=new Uint32Array(x.buffer,x.byteOffset,n),Y=new Uint32Array(y.buffer,y.byteOffset,n);
  for(let i=0;i<n;i++)if(X[i]!==Y[i])return false;
  for(let i=n*4/x.BYTES_PER_ELEMENT;i<x.length;i++)if(x[i]!==y[i])return false;
 }
 return true;
}
// Appearance donors share native edge length, ports and anchor. Selection
// never changes the original job or its order, repairs, field or shadow.
const surfacePools=new Map(),nativeGroups=new Map();
for(const [id,tile] of Object.entries(K)){
 if(!['edge','corner','flow'].includes(tile.kind)||tile.special)continue;
 const key=JSON.stringify([tile.kind,tile.a,tile.b,tile.d,tile.extra,tile.n,tile.portIn,tile.portOut,
  tile.incoming,tile.outgoing??tile.runEnd]);
 const group=nativeGroups.get(key)??[];
 group.push(id);nativeGroups.set(key,group);
}
for(const group of [...nativeGroups.values(),...Object.values(T.mixed.families)])
 for(const id of group)surfacePools.set(id,group);
function appearanceInk(jobs,patch,width,seed,protectedRoads){
 if(seed===undefined)return;
 const {x,y,rank,win,src,rgba}=patch;
 const donors=jobs.map(j=>{
  const tile=T.mixed.kit[j.id]??K[j.id],pool=surfacePools.get(j.id);
  if(!pool||j.owner!==undefined||tile.special||T.repair.slots[j.id])return null;
  const id=pool[combine(seed,j.v[0],j.v[1],9463)%pool.length];
  if(j.id===id)return null;
  const alt=T.mixed.kit[id]??K[id];
  if(!alt||alt.special||T.repair.slots[id]||tile.portIn!==alt.portIn||tile.portOut!==alt.portOut||
     (tile.drop??64)!==(alt.drop??64))return null;
  const c=T.mixed.kit[j.id]?images[10]:images[0],o=T.mixed.kit[j.id]?images[11]:images[1];
  const ac=T.mixed.kit[id]?images[10]:images[0],ao=T.mixed.kit[id]?images[11]:images[1];
  return {tile,alt,c:c.data,o:o.data,ac:ac.data,ao:ao.data,w:c.width,aw:ac.width};
 });
 if(!donors.some(Boolean))return;
 for(let i=0;i<rank.length;i++){
  const g=rank[i]%8,donor=donors[win[i]-1];
  if(!donor||g<2||g>5||rgba[4*i+3]!==255)continue;
  const {tile,alt,c,o,ac,ao,w,aw}=donor;
  const original=src[i],p=original*4;
  if(c[p+3]!==255)continue;
  const u=original%w-tile.rect[0]+tile.offset[0]-alt.offset[0];
  const v=Math.floor(original/w)-tile.rect[1]+tile.offset[1]-alt.offset[1];
  if(u<0||u>=alt.rect[2]||v<0||v>=alt.rect[3])continue;
  const q=4*((alt.rect[1]+v)*aw+alt.rect[0]+u),px=x+i%width,py=y+Math.floor(i/width);
  if(ac[q+3]!==255||ao[q]!==o[p]||ao[q+1]!==g||ao[q+2]!==o[p+2]||
     protectedRoads.some(([a,b,c,d])=>px>=a&&px<c&&py>=b&&py<d))continue;
  for(let channel=0;channel<3;channel++)rgba[4*i+channel]=ac[q+channel];
 }
}

export function prepareG3(cells,map,lookup,sourceIds,ground){
 const low=new Uint8Array(cells.length),queue=[];
 for(const c of cells)if(flat(c)&&[1,0,-1,0].some((d,i)=>!lookup(c.a+d,c.b+axes[i][1]))){queue.push(c);low[c.id]=1}
 for(let q=0;q<queue.length;q++){let c=queue[q];for(let [u,v] of axes){let n=lookup(c.a+u,c.b+v);if(flat(n)&&!low[n.id]){low[n.id]=1;queue.push(n)}}}
 const endpoints=new Map(),cliffSeed=appearanceSeed(map),roads=planRoads(map,cells,[]);
 const protectedRoads=cliffSeed===undefined?[]:roads.map(road=>road.box);
 const appearanceKey=cliffSeed===undefined?[]:[['cliffAppearanceSeed',cliffSeed,protectedRoads]];
 for(const road of roads)for(const job of road.jobs)if(ends.kit[job.id]){
 const {i,j,d}=road.f,[a,b]=road.info.anchor;
 endpoints.set([a+i*job.lane,b+j*job.lane,ends.join[d][job.side]].join(),ends.preferred[job.id])
 }
 const refs={};for(const id of [...Object.keys(K),...Object.keys(S),'G3-shadow'])refs[id]=sourceIds.push('v1482-'+id)-1;
 const at=(x,y)=>lookup(Math.floor((x+.5-32)/64+(y+.5-16)/32+.5),Math.floor((y+.5-16)/32-(x+.5-32)/64+.5));
 const patches=[];
 // Plan native extents from the same jobs and padding as the compositor.
 // Rasterise only when a requested chunk intersects this island. Every
 // intersecting island is complete before the worker publishes its plan.
 function schedule(info,mixed,build){
  const pad=mixed?26:25;
  let x=Infinity,y=Infinity,r=-Infinity,b=-Infinity;
  for(const j of info.jobs){
   const t=T.mixed.kit[j.id]??K[j.id];
   const [X,Y0]=add(pos(j.v),t.offset),Y=Y0+(mixed?64-j.z:0);
   x=Math.min(x,X-pad);y=Math.min(y,Y-pad);
   r=Math.max(r,X+(t.rect[2])+pad);b=Math.max(b,Y+(t.rect[3])+pad)
  }
  patches.push({x,y,r,b,build})
 }
 function touch(p){
  for(const [key,entry] of cache)if(entry===p){cache.delete(key);cache.set(key,p);break}
  return p
 }
 function addPlate(group,rings,withEnds){
  const info=withEnds?mixedLayout(group,[[64,rings]],withEnds,endpoints):layout(group,rings); schedule(info,false,()=>{
  const ids=group.map(c=>c.id),box=[Math.min(...group.map(c=>c.x))-128,Math.min(...group.map(c=>c.y))-128,Math.max(...group.map(c=>c.x))+128,Math.max(...group.map(c=>c.y))+128];
  const nearby=cells.filter(c=>c.x>=box[0]-64&&c.x<=box[2]+64&&c.y>=box[1]-64&&c.y<=box[3]+128&&(!low[c.id]||c.type!=='dirt')).map(c=>[c.id,c.type,c.grade,c.h[0],low[c.id]]);
  const shape=JSON.stringify([...appearanceKey,withEnds?info.jobs.map(r=>r.id):null,map.width,map.height,seed,ids,ground.signature(box[0],box[1]+64,1,box[2]-box[0],box[3]-box[1]),rings.map(r=>r.map(e=>[e.heading,e.high,e.authored]))]);
  const token=JSON.stringify([shape,nearby]);
  let patch=cache.get(token);
  // With a smaller reachable low set, no previously rejected receiver can be added.
  // Every positive query needs one surviving four-neighbour path to the exterior.
  if(!patch)for(const prior of cache.values()){
   if(prior.shape!==shape)continue;
   let safe=true;
   for(let i=0;i<low.length;i++)if(low[i]&&!prior.low[i]||prior.required[i]&&!low[i]){safe=false;break}
   if(safe){patch=prior;stats.proof++;break}
  }
  if(patch)stats.reuse++;
  if(!patch){
   patch=assemble(group,rings,at,low,refs,token,ground,info,cliffSeed,protectedRoads);patch.lattice=new Map(group.map(q=>[q.a*16384+q.b,q.id]));patch.shape=shape;patch.low=low;stats.build++;
   for(const old of cache.values())if(samePatch(old,patch)){patch.token=old.token;break}
   if(patch.area<1300000)cache.set(token,patch);
   while(cache.size>12||[...cache.values()].reduce((n,p)=>n+p.area,0)>2900000)cache.delete(cache.keys().next().value);
  }
  return touch(patch)
  });
 }
 for(const id of Object.keys(T.mixed.kit))refs[id]=sourceIds.push('v1490-'+id)-1;
 function addMixed(group,levels,height){
  const info=mixedLayout(group,levels,height,endpoints); schedule(info,true,()=>{
  const xs=group.map(c=>c.x),ys=group.map(c=>c.y),x=Math.min(...xs)-128,y=Math.min(...ys)-128,w=Math.max(...xs)-x+128,h=Math.max(...ys)-y+128;
  // All contour choices, exposed neighbours, grade guards and terrain samples
  // are fixed before testing exterior connectivity. A different low set is
  // reusable only when every observed receiver (including negatives) agrees.
  const shape=JSON.stringify([...appearanceKey,'mixed',seed,map.width,map.height,group.map(c=>[c.id,c.h[0],c.type]),
    levels.map(([z,r])=>[z,r.map(row=>row.map(e=>[e.high,e.heading,e.floor,e.from]))]),
    cells.filter(c=>c.grade).map(c=>c.id),
    group.map(c=>[-1,1].flatMap(u=>[-1,1].map(v=>height(c.a+u,c.b+v)))),
    ground.signature(x,y,1,w,h),ground.signature(x,y,2,w,h)]);
  let patch;
  for(const prior of cache.values()){
   if(prior.mixedShape!==shape)continue;
   if(low.some((v,i)=>v!==prior.low[i])){
    const exterior=outsideMask(prior,cells,low);
    if(prior.queries.some(i=>exterior[i]!==prior.exterior[i]))continue;
    stats.proof++;
   }
   patch=prior;break
  }
  if(patch)stats.reuse++;
  else{
   const token=JSON.stringify([shape,low.join("")]);
   patch=assembleMixed(group,levels,height,at,low,refs,token,ground,cells,info,cliffSeed,protectedRoads);
   patch.mixedShape=shape;patch.low=low;
   patch.lattice=new Map(group.map(c=>[c.a*16384+c.b,c.id]));stats.build++;
   for(const old of cache.values())if(samePatch(old,patch)){patch.token=old.token;break}
   if(patch.area<1300000)cache.set(token,patch);
   while(cache.size>12||[...cache.values()].reduce((n,p)=>n+p.area,0)>2900000)cache.delete(cache.keys().next().value);
  }
  return touch(patch)
  });
 }
 return {names:sourceIds,addMixed,addPlate,hasEnd:rings=>endpoints.size&&rings.some(r=>r.some(e=>{const v=e.from.map(x=>x/2);return dirs.some(d=>endpoints.has([...v,d+'-in'].join())||endpoints.has([...v,d+'-out'].join()))})),plan:([x,y])=>patches.filter(p=>p.x<x+640&&p.y<y+480&&p.r>x&&p.b>y).map(p=>p.value??=p.build())};
}
function assemble(group,rings,at,low,refs,token,ground,info,cliffSeed,protectedRoads){
 const {jobs,shapes,ports}=info;
 let x=Infinity,y=Infinity,right=-Infinity,bottom=-Infinity;
 for(const j of jobs){
  let t=K[j.id]??T.mixed.kit[j.id];[j.x,j.y]=add(pos(j.v),t.offset);
  x=Math.min(x,j.x-25);y=Math.min(y,j.y-25);right=Math.max(right,j.x+t.rect[2]+25);bottom=Math.max(bottom,j.y+t.rect[3]+25);
 }
 const w=right-x,h=bottom-y,N=w*h,rank=new Uint16Array(N),win=new Uint16Array(N),src=new Int32Array(N),rgba=new Uint8ClampedArray(4*N),owners=new Int32Array(N);
 
 const rimCells=new Map(),stops=rings.flat().filter(e=>!e.authored);
 for(const cell of group)for(let u=-2;u<=2;u++)for(let v=-2;v<=2;v++){
  const nx=cell.a+u,ny=cell.b+v,key=nx*16384+ny,dist=u*u+v*v;
  const prev=rimCells.get(key);if(!prev||prev.dist>dist||prev.dist===dist&&prev.id>cell.id)rimCells.set(key,{id:cell.id,dist});
 }

 const gate=new Map();
 if(stops.length)for(const e of rings.flat()){
  const a=e.from.map(x=>x/2),b=e.to.map(x=>x/2),u=b[0]-a[0],v=b[1]-a[1];
  for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
   const key=(a[0]+.5+i)*16384+a[1]+.5+j;
   if(!gate.has(key))gate.set(key,[]);gate.get(key).push({a,u,v,cut:!e.authored});
  }
 }
 const blocked=(A,B,key)=>{
  let dist=Infinity,cut=false;
  for(const e of gate.get(key)??[]){
   const a=A-e.a[0],b=B-e.a[1],t=sat(a*e.u+b*e.v),d=(a-e.u*t)**2+(b-e.v*t)**2;
   if(d<dist){dist=d;cut=e.cut}
  }
  return cut;
 };

 // Apply the supplied L8 rules only inside this connected plate.
 const slots=jobs.map(j=>T.repair.slots[j.id]);
 const backed=slots.some(s=>s?.mode==='alpha')?new Uint8Array(N):null;
 const removeDeck=new Set();
 function qualifies(i){
  const X=x+i%w,Y=y+Math.floor(i/w);let opaqueDeck=false;
  for(const j of jobs){
   const color=T.mixed.kit[j.id]?images[10]:images[0],order=T.mixed.kit[j.id]?images[11]:images[1],[u,v,W,H]=(K[j.id]??T.mixed.kit[j.id]).rect,a=X-j.x,b=Y-j.y;
   if(a<0||b<0||a>=W||b>=H)continue;
   const p=((v+b)*color.width+u+a)*4,alpha=color.data[p+3];
   if(!alpha)continue;
   const R=order.data[p],G=order.data[p+1];
   if(G===1){if(alpha===255&&j.owner!==undefined)opaqueDeck=true}
   else if(8*R+G>=1025)return false;
  }
  return opaqueDeck;
 }
 for(let z=0;z<jobs.length;z++){
  const s=slots[z];if(s?.mode!=='excludeDeck')continue;
  const j=jobs[z],[u,v,W,H]=K[j.id].rect;
  for(let b=0;b<H;b++)for(let a=0;a<W;a++){
   if(repair.data[((s.y+b)*repair.width+s.x+a)*4]!==255)continue;
   const p=((v+b)*2048+u+a)*4;
   if(color.data[p+3]!==255||order.data[p+1]!==3)continue;
   if(stops.length){
    const X=(j.x+a+.5-32)/64,Y=(j.y+b+.5+order.data[p]/2-16)/32,A=X+Y,B=Y-X;
    const key=Math.floor(A+.5)*16384+Math.floor(B+.5);
    if(gate.has(key)&&blocked(A,B,key))continue;
   }
   const i=(j.y-y+b)*w+j.x-x+a;
   if(qualifies(i))removeDeck.add(i);
  }
 }
 for(let z=0;z<jobs.length;z++){
  let j=jobs[z],mix=T.mixed.kit[j.id],t=mix??K[j.id],color=mix?images[10]:images[0],order=mix?images[11]:images[1],[u,v,W,H]=t.rect;
  for(let b=0;b<H;b++)for(let a=0,i=(j.y-y+b)*w+j.x-x,p=((v+b)*color.width+u)*4;a<W;a++,i++,p+=4){
   let alpha=color.data[p+3];if(!alpha)continue;
   const R=order.data[p],G=order.data[p+1],value=8*R+G;if(value<rank[i])continue;
   let own=j.owner;
   if(own===undefined){
    const X=(j.x+a+.5-32)/64,Y=(j.y+b+.5+R/2-16)/32,A=X+Y,B=Y-X;
    const key=Math.floor(A+.5)*16384+Math.floor(B+.5);
    own=rimCells.get(key)?.id;
    if(own===undefined)throw Error('Unowned optical face '+j.id);
    if(mix?at(j.x+a,j.y+b+R/2)?.grade:stops.length&&gate.has(key)&&blocked(A,B,key))continue;
   }
   if(G===1){
    if(removeDeck.size&&removeDeck.has(i))continue;
    if(backed&&alpha===255)backed[i]=1;
   }else if((G===4||G===5)&&backed?.[i]&&slots[z]?.mode==='alpha'){
    const s=slots[z];alpha=repair.data[((s.y+b)*repair.width+s.x+a)*4];
   }
   const tex=G===1&&j.owner!==undefined?ground.sample(j.x+a,j.y+b+64,1,own):0;if(alpha===255){rgba[i*4]=tex?tex&255:color.data[p];rgba[i*4+1]=tex?tex>>>8&255:color.data[p+1];rgba[i*4+2]=tex?tex>>>16&255:color.data[p+2];rgba[i*4+3]=255}
   else{
    const old=rgba[4*i+3]*(255-alpha)/255;
    for(let k=0;k<3;k++)rgba[4*i+k]=(alpha*(tex?tex>>>(8*k)&255:color.data[p+k])+old*rgba[4*i+k])/(alpha+old);
    rgba[4*i+3]=alpha+old;
   }
   rank[i]=value;win[i]=z+1;src[i]=p/4;
   owners[i]=own;
  }
 }
 const parent=new Int32Array(N),queries=new Uint8Array(N),floor=new Uint8Array(N),flood=new Uint8Array(N),q=new Int32Array(N);let tail=0;
 for(let i=0;i<N;i++)if(!rank[i]){
  const X=i%w,Y=i/w|0,c=at(x+X,y+Y);
  if(c&&low[c.id]){floor[i]=1;if(!X||!Y||X===w-1||Y===h-1||!at(x+X,y+Y+1)||!at(x+X,y+Y-1)||!at(x+X-1,y+Y)||!at(x+X+1,y+Y)){flood[i]=1;q[tail++]=i}}
 }
 for(let n=0;n<tail;n++){const i=q[n];for(let k of [i+1,i-1,i+w,i-w])if(floor[k]&&!flood[k]&&Math.abs(k%w-i%w)<2){parent[k]=i+1;q[tail++]=k;flood[k]=1}}
 const reachable=i=>{if(!flood[i])return false;queries[i]=1;return true};
 const field=new Uint8Array(3*N),stoneMask=new Uint8Array(N),occupied=new Uint8Array(N),stones=[],pool=Object.keys(S);
 for(let z=0;z<jobs.length;z++){
  const j=jobs[z],t=K[j.id];if(!t?.hasFoot)continue;
  const [u,v,W,H]=t.rect,r=roll(j.v,780),pick=r%11;
  const choices=pick<3?[]:pick<7?[pool[(r>>>6)%2]]:[pool[2+(r>>>8)%6],...((r>>>12)%3?[]:['low-chip'])];
  for(let id of choices){
   if(stones.at(-1)?.id===id&&Math.hypot(...pos(j.v).map((n,i)=>n-pos(stones.at(-1).anchor)[i]))<34)id=pool[(pool.indexOf(id)+1)%(pick<7?2:pool.length)];
   const [sx,sy,sw,sh]=S[id].rect,mid=W*(.25+(r%46)*.01);
   outer:for(const col of Array.from({length:W},(_,k)=>k).sort((a,b)=>Math.abs(a-mid)-Math.abs(b-mid))){
    let row=H-1;while(row>=0&&color.data[4*((v+row)*2048+u+col)+3]<=90)row--;
    let foot=(j.y-y+row)*w+j.x-x+col;
    if(row<32||win[foot]!==z+1||rank[foot]%8!==2)continue;
    let start=foot+w-(sw>>1),list=[];
    for(let b=0;b<sh;b++)for(let a=0;a<sw;a++){
     const p=((sy+b)*2048+sx+a)*4,k=start+b*w+a;
     if(!order.data[p+3]&&!color.data[p+3])continue;
     if(!reachable(k)||occupied[k])continue outer;
     list.push([p,k]);
    }
    for(let [p,k] of list){
     for(let dy=-2;dy<=2;dy++)occupied.fill(1,k+dy*w-3,k+dy*w+4);
     stoneMask[k]=order.data[p+3];if(color.data[p+3]){rgba.set(color.data.subarray(p,p+4),4*k);src[k]=p/4;win[k]=jobs.length+stones.length+1}
    }
    stones.push({id,anchor:j.v,at:[x+start%w,y+Math.floor(start/w)]});break;
   }
  }
 }
 const points=new Set();
 for(let i=0;i<N;i++)if(rank[i]%8===2)for(let off of [w,-1,1]){
  const target=i+off;if(!reachable(target)||points.has(target)||off!==w&&(!reachable(target+w)||!reachable(target+2*w)||!reachable(i+w)&&!reachable(i+2*w)))continue;
  points.add(target);
  const X=x+target%w,Y=y+Math.floor(target/w),amp=.58+.19*Math.sin(.059*X+.05*Y)+.13*Math.cos(.122*X-.037*Y)+.1*Math.sin(.23*Y);
  let rise=K[jobs[win[i]-1].id]?.kind==='corner'?2:0;
  for(let b=8;b<=33&&rise<2;b++)if(rank[i-b*w]%8===3&&rgba[4*(i-b*w)+1]>104)rise++;
  const u=Math.round(sat(amp)*4)*36,v=rise*31;
  for(let b=0;b<31;b++)for(let a=0;a<36;a++){
   const k=target+(b-12)*w+a-12;if(!reachable(k)||rgba[4*k+3])continue;
   let p=((v+b)*180+u+a)*4;
   for(let l=0;l<3;l++)field[3*k+l]=Math.max(field[3*k+l],kernel.data[p+l]);
  }
 }
 const stats={ports,receivers:points.size,stones,parts:[0,0,0,0,0,0],zeroToe:0,shadow:0,gaps:0};
 const source=new Uint16Array(N);
 for(let i=0;i<N;i++){
  if(win[i])source[i]=refs[win[i]<=jobs.length?jobs[win[i]-1].id:stones[win[i]-1-jobs.length].id];
  if(rank[i]){stats.parts[rank[i]%8]++;if(rank[i]===2)stats.zeroToe++}
  if(field[3*i]||field[3*i+1])stats.shadow++;
  if(points.has(i)&&!rgba[i*4+3]&&!field[i*3]&&!field[i*3+1]&&!stoneMask[i])stats.gaps++;
 }
 const required=new Uint8Array(low.length);
 for(let i=tail-1;i>=0;i--){let k=q[i];if(!queries[k])continue;
  required[at(x+k%w,y+Math.floor(k/w)).id]=1;
  if(parent[k])queries[parent[k]-1]=1;
 }
 appearanceInk(jobs,{x,y,rank,win,src,rgba},w,cliffSeed,protectedRoads);
 return {required,x,y,w,h,area:N,source,rank,src,rgba,owners,field,stoneMask,token,shadowId:refs['G3-shadow'],active:{head:group[0].id,cells:group.length,branch:'brush-perimeter',rearChoices:shapes,jobs:jobs.map(j=>[j.id,j.v]),stats}};
}

// Resolve only flat G1 pixels in this component. Neutral flecks and dark
// incisions embedded in the authored Dirt remain visible on the new substrate.
export function paintG3(patches,c,[ox,oy],cells,ground){
 if(!patches.length)return;
 const fields=new Map(),shade=new Uint8Array(640*480);c.shade=shade;
 for(const p of patches){

  const x0=Math.max(0,ox-p.x),x1=Math.min(p.w,ox+640-p.x),y0=Math.max(0,oy-p.y),y1=Math.min(p.h,oy+480-p.y);
  for(let y=y0;y<y1;y++)for(let x=x0,j=y*p.w+x,i=(y+p.y-oy)*640+x+p.x-ox;x<x1;x++,j++,i++){
   const rank=p.rank[j],k=i*4;
   if(rank){
    const d=p.y+y+.5+(rank>>3),g=rank%8;
    if(c.mask[k]===5||c.depth[i]>d||c.depth[i]===d&&c.parts[i]!==1&&c.rank[i]>g)continue;
    const a=p.rgba[4*j+3]/255;
    for(let q=0;q<3;q++)c.data[k+q]=Math.round(a*p.rgba[j*4+q]+(1-a)*c.data[k+q]);
    c.data[k+3]=255;c.depth[i]=d;c.rank[i]=g;c.owners[i]=p.owners[j];c.mask[k]=g===1?1:g===4||g===5?2:3;c.parts[i]=g===1?2:3;

    if(c.source){c.source[i]=p.source[j];c.texel[i]=p.src[j]}
   }else if(c.parts[i]===1&&(p.field[j*3]||p.field[j*3+1]||p.field[j*3+2]||p.stoneMask[j]||p.source[j])){
    let f=fields.get(i);if(!f){f=[0,0,0,0,null,0];fields.set(i,f)}
    for(let q=0;q<3;q++)f[q]=Math.max(f[q],p.field[j*3+q]);f[3]=Math.max(f[3],p.stoneMask[j]);
    if(p.source[j]){f[4]=p;f[5]=j}
   }
  }
 }
 for(const [i,[R,G,B,s,p,j]] of fields){
  if(c.parts[i]!==1)continue;
  const type=cells[c.owners[i]].type,X=ox+i%640,Y=oy+Math.floor(i/640),grain=Math.sin(1.7*X+.37*Y)*Math.cos(2.41*Y+.54*X);
  const alpha=Math.max(R,Math.round(G*(spec.g3.castScale[type]??1)),s),weight=B/255*smooth(.42+.45*Math.cos(.17*X+.085*Y)+.22*Math.sin(.43*Y-.11*X)+.2*grain)*.78;
  const delta=type==='grass'?[34,-23,-5]:type==='rock'?[-13,-15,-14]:grain>.78?[25,19,13]:[-15,-12,-10];
  for(let q=0;q<3;q++){
   let v=Math.round((c.data[i*4+q]+weight*(delta[q]+5*grain))*(1-alpha/255));
   if(p)v+=p.rgba[4*j+3]/255*(p.rgba[4*j+q]-v);
   c.data[i*4+q]=Math.round(v);
  }
  shade[i]=p?255:alpha;
  if(c.source){c.source[i]=p?p.source[j]:patches[0].shadowId;c.texel[i]=p?p.src[j]:-1}
 }
}
if(main)await import("/codex-rts-play/fronts/r10/2/contacts/natural-shadow.mjs");
export const fiveInput={pictures:images.slice(4,10),metadata:T.five,seed};

// Geometric side inventory. Each visible oriented high edge owes one outgoing and one incoming half.
const dirs=['NE','SE','SW','NW'];
export function survey(height,rings,z,joins){
 let units=[],events=[],segments=0;
 for(const path of rings){
  const chain=path.map(edge=>({...edge,v:edge.from.map(v=>v/2),d:edge.heading,valid:edge.floor>=0&&edge.floor<z}));
  let start=chain.findIndex(({d,floor},i)=>chain.at(i-1).d!==d||chain.at(i-1).floor!==floor);
  if(start<0)throw Error('Degenerate perimeter');
  const loop=chain.slice(start).concat(chain.slice(0,start));
  let budget=0;
  for(let i=0;i<loop.length;i++){
   const e=loop[i],p=loop.at(i-1),[a,b]=e.v;
   if(e.valid)segments++;
   if(!e.valid&&!p.valid)continue;
   if(e.d===p.d&&e.floor===p.floor)continue;
   const ps=dirs[p.d]+'-in',es=dirs[e.d]+'-out';
   const q=[height(a-.5,b-.5),height(a+.5,b-.5),height(a+.5,b+.5),height(a-.5,b+.5)];
   const halves=[p.valid?ps:null,e.valid?es:null].filter(Boolean);
   const special=joins[q.join()]?.find(([k,hi,low,n])=>z===hi&&n.length===halves.length&&n.every((h,j)=>h===halves[j]));
   function emit(family,floor,side,kind,owns){
    units.push({family,floor,z,kind,v:e.v,side,owner:owns});budget+=side.length;
   }
   if(special)emit(special[0],special[2],halves,'joint',e.valid?e.high:p.high);
   else if(e.valid&&p.valid&&e.floor===p.floor&&!(q.includes(0)&&q.includes(32)&&q.includes(64)))emit(dirs[p.d]+'-'+dirs[e.d],e.floor,halves,'corner',e.high);
   else{
    if(p.valid)emit(ps,p.floor,[ps],'half',p.high);
    if(e.valid)emit(es,e.floor,[es],'half',e.high)
   }
   if(new Set(q).size===3)events.push({q,v:e.v,halves,z,key:special?.[0]??null});
   if(!e.valid)continue;
   let n=1;
   while(i+n<loop.length&&loop[i+n].d===e.d&&loop[i+n].floor===e.floor)n++;
   if(n>1){
    units.push({family:dirs[e.d],floor:e.floor,z,kind:'run',v:e.v,d:e.d,n:n-1,owner:e.high});budget+=2*(n-1)
   }
  }
  if(budget!==2*loop.filter(e=>e.valid).length)throw Error('Half-edge coverage mismatch');
 }
 return {units,events,segments}
}

// Keep translucent winners separate until all opaque faces are known.
// The list is sparse and contains only nonopaque samples in front of the backing.
function mixedStack(N,rank,win,src,owners,rgba){
 const translucent=new Map();
 function write(i,r,j,p,o,rgb,a){
  if(r<rank[i])return;
  if(a<255){
   let row=translucent.get(i);if(!row)translucent.set(i,row=[]);
   row.push({r,j,p,o,rgb,a});return
  }
  rank[i]=r;win[i]=j;src[i]=p;owners[i]=o;
  rgba[i*4]=rgb&255;rgba[i*4+1]=rgb>>>8&255;rgba[i*4+2]=rgb>>>16&255;rgba[i*4+3]=255;
 }
 function resolve(){
  let backed=0;
  for(const [i,row]of translucent){
   row.sort((a,b)=>a.r-b.r||a.j-b.j);
   for(const {r,j,p,o,rgb,a} of row){
    if(r<rank[i]||r===rank[i]&&j<win[i])continue;
    let k=i*4,prev=rgba[k+3]*(1-a/255);
    if(prev&&j<win[i])backed++;
    for(let c=0;c<3;c++)rgba[k+c]=((rgb>>>(8*c)&255)*a+rgba[k+c]*prev)/(a+prev);
    rgba[k+3]=a+prev;rank[i]=r;win[i]=j;src[i]=p;owners[i]=o;
   }
  }
  return backed;
 }
 return {write,resolve};
}
// Preserve the original 64 selection where the entire native piece still fits.
// Index each half by its start and direction, never by the camera or stroke.
const hk=(v,d)=>[2*v[0],2*v[1],d].join();
function tallRetained(rings){
 const usable=new Set(),kept=new Map();
 for(const ring of rings)for(const e of ring)if(!e.floor){
  const v=e.from.map(x=>x/2);
  usable.add(hk(v,e.heading));usable.add(hk(add(v,axes[e.heading],.5),e.heading))
 }
 for(const j of layout([],rings).jobs){
  const t=K[j.id],steps=[];
  let v=j.v;
  if(t.kind==='corner')v=add(v,axes[t.a],-t.extra-.5);
  for(let i=0;i<2*t.n;i++){
   let d=t.kind==='corner'?(i<t.n?t.a:t.b):t.kind==='edge'?t.d:t.consumes[i>>1][i%2];
   steps.push(hk(v,d));v=add(v,axes[d],.5);
  }
  if(steps.every(x=>usable.has(x)))for(const k of steps)kept.set(k,j)
 }
 return kept
}
function mixedLayout(group,levels,height,endpoints){
 const M=T.mixed,jobs=[],events=[],shapes=[];let ports=0;
 for(const c of group){
  const v=[c.a-.5,c.b-.5],k=roll(v,981)%3;
  jobs.push({id:'D'+mod(c.a,10)+mod(c.b,10)+(k?'-'+k:''),v,owner:c.id,z:c.h[0],floor:c.h[0]-64});
 }
 const choose=(pool,v,family)=>{
  let salt=1221;for(const c of family)salt=Math.imul(salt,31)+c.charCodeAt(0);
  if(!pool?.length)throw Error('Missing family '+family);
  return pool[roll(v,salt)%pool.length]
 };
 for(const [z,rings]of levels){
  const kept=z===64?tallRetained(rings):new Map(),used=new Set();
  const s=survey(height,rings,z,M.junctions);events.push(...s.events);ports+=s.segments;
  for(const u of s.units){
   const {v,floor,family,d}=u,tall=z-floor===64;
   function place(id,at=v){
    const t=M.kit[id]??K[id];
    if(!t||M.kit[id]&&t.drop!==z-floor)throw Error('Invalid mixed slot '+id);
    jobs.push({id,v:at,z,floor,home:u.owner});
    shapes.push({vertex:at,id,family,z,floor,kind:u.kind});
   }
   const retain=(key)=>{let t=kept.get(key);if(!t)return false;if(!used.has(t)){place(t.id,t.v);used.add(t)}return true};
   if(tall&&u.kind==='corner'&&retain(hk(v,names.indexOf(family.slice(-2)))))continue;
   if(u.kind==='joint'){
    const [a,b]=v,q=[[a-.5,b-.5],[a+.5,b-.5],[a+.5,b+.5],[a-.5,b+.5]].map(t=>height(...t)).join();
    const pair=choose(M.pairings[q],v,q),slot=M.junctions[q].findIndex(t=>t[0]===family);
    place(pair.ids[slot]);continue
   }
   if(u.kind==='half'){
    const pool=(tall?M.directHalf:M.half)[family],prefer=endpoints.get([v[0],v[1],family].join())?.filter(id=>pool.includes(id));
    let id=choose(pool,v,family);if(prefer?.length&&!prefer.includes(id))id=choose(prefer,v,family);
    if(tall){
     const [a,b]=v,q=[height(a-.5,b-.5),height(a+.5,b-.5),height(a+.5,b+.5),height(a-.5,b+.5)];
     const adapter=M.toeAdapters[q.join()];
     if(adapter?.port===family)id=adapter.replace[id];
    }
    place(id);continue
   }
   if(u.kind==='corner'){
    if(!tall)place(choose(M.families[family],v,family));
    else place(family+'-0-'+roll(v,100+names.indexOf(family.slice(0,2))*4+names.indexOf(family.slice(-2)))%3);
    continue
   }
   for(let start=.5,left=u.n;left;){
    const at=add(v,axes[d],start);
    if(tall&&retain(hk(at,d))){start++;left--;continue}
    let len=Math.min(4,left);
    if(tall)for(let k=1;k<len;k++)if(kept.has(hk(add(at,axes[d],k),d)))len=k;
    if(!tall){
     while(len>1&&!M.families[family+'-'+len])len--;
     const key=family+'-'+len;place(choose(M.families[key],at,key),at)
    }else{
     let key='mixedSW-'+len;
     if(d===2&&M.special[key])place(choose(M.special[key],at,key),at);
     else{
      let id=[family,len,roll(at,22+d)%3].join('-');
      if(K[id+'-f0'])id+='-f'+roll(at,774)%5;
      place(id,at)
     }
    }
    left-=len;start+=len;
   }
  }
 }
 return {jobs,events,shapes,ports}
}
// Pixel centres never lie on a diamond edge. A row of a zero-level
// diamond is one exact integer span. The one-pixel halo distinguishes
// map exterior from non-receiving terrain, including at staggered edges.
function outsideMask({x,y,w,h,rank},cells,low){
 const pitch=w+2,mask=new Uint8Array(pitch*(h+2));
 for(const c of cells){
  const cx=c.x-x+1,cy=c.y-y+1;
  if(cx<-32||cx>w+33||cy<-16||cy>h+17)continue;
  for(let dy=Math.max(-cy,-16);dy<16&&cy+dy<h+2;dy++){
   const half=32-2*Math.abs(dy+.5),l=Math.max(0,cx-half),r=Math.min(pitch,cx+half),p=(cy+dy)*pitch;
   if(l<r)mask.fill(low[c.id]+1,p+l,p+r);
  }
 }
 // A horizontal run is one component. Only overlapping runs on
 // consecutive rows share a four-neighbour path to the exterior.
 const parent=[0],open=[0],start=[0],end=[0],out=new Uint8Array(w*h);
 const find=i=>{while(parent[i]!==i){parent[i]=parent[parent[i]];i=parent[i]}return i};
 let prev=1;
 for(let row=0;row<h;row++){
  const base=row*w,p=(row+1)*pitch+1,first=parent.length;let col=0;
  while(col<w){
   if(rank[base+col]||mask[p+col]!==2){col++;continue}
   const l=col,id=parent.length;
   let edge=!l||!row||row===h-1||!mask[p+l-1];
   do{if(!mask[p+col-pitch]||!mask[p+col+pitch])edge=true;col++}
   while(col<w&&!rank[base+col]&&mask[p+col]===2);
   start.push(base+l);end.push(base+col);parent.push(id);open.push(+(edge||col===w||!mask[p+col]));
   while(prev<first&&end[prev]<=base+l-w)prev++;
   for(let i=prev;i<first&&start[i]<base+col-w;i++){const root=find(i);if(root!==id){parent[root]=id;open[id]|=open[root]}}
  }
  prev=first;
 }
 for(let i=1;i<parent.length;i++)if(open[find(i)])out.fill(1,start[i],end[i]);
 return out
}
function assembleMixed(group,levels,height,at,low,refs,token,ground,cells,info,cliffSeed,protectedRoads){
 const {jobs,events,shapes,ports}=info;
 let x=Infinity,y=Infinity,right=-Infinity,bottom=-Infinity;
 const M=T.mixed;
 for(const j of jobs){
  const t=M.kit[j.id]??K[j.id];j.tile=t;j.art=!!M.kit[j.id];
  [j.x,j.y]=add(pos(j.v),t.offset);j.y+=64-j.z;
  x=Math.min(x,j.x-26);y=Math.min(y,j.y-26);right=Math.max(right,j.x+t.rect[2]+26);bottom=Math.max(bottom,j.y+t.rect[3]+26)
 }
 const w=right-x,h=bottom-y,N=w*h,rank=new Uint16Array(N),win=new Uint16Array(N),src=new Int32Array(N),rgba=new Uint8ClampedArray(4*N),owners=new Int32Array(N);
 const stack=mixedStack(N,rank,win,src,owners,rgba),slots=jobs.map(j=>T.repair.slots[j.id]),backs=new Uint8Array(N),removed=new Set();
 const near32=new Map(),near64=new Map(),protectedSide=new Set();
 for(const c of group)for(let u=-2;u<=2;u++)for(let v=-2;v<=2;v++){
  const near=c.h[0]===32?near32:near64,key=(c.a+u)*16384+c.b+v,dist=u*u+v*v;
  if(!near.has(key)||near.get(key).dist>dist)near.set(key,{id:c.id,dist});
 }
 for(const [z,rings]of levels)for(const e of rings.flat())if(e.floor===-1)protectedSide.add(e.high);
 const skip=(j,a,b,R)=>{
  const c=at(j.x+a,j.y+b+R/2);
  return c?.grade&&protectedSide.size
 };
 // Existing opaque G1 under fully opaque flow walls is suppressed only in the
 // original repair recipes. Repair masks never substitute for an authored face.
 const wall=new Uint16Array(N);
 if(slots.some(Boolean))for(let n=0;n<jobs.length;n++){
  const j=jobs[n],[u,v,W,H]=j.tile.rect,s=slots[n],C=j.art?images[10]:color,O=j.art?images[11]:order;
  for(let b=0;b<H;b++)for(let a=0,i=(j.y-y+b)*w+j.x-x,p=((v+b)*C.width+u)*4;a<W;a++,i++,p+=4){
   if(!C.data[p+3])continue;
   let g=O.data[p+1],R=O.data[p]+2*j.floor;
   if(g===1&&j.owner!==undefined&&C.data[p+3]===255)backs[i]=j.z;
   if(g!==1)wall[i]=Math.max(wall[i],8*R+g);
   if(s?.mode==='excludeDeck'&&C.data[p+3]===255&&g===3&&repair.data[((s.y+b)*repair.width+s.x+a)*4]===255&&!skip(j,a,b,R))removed.add(i)
  }
 }
 for(let n=0;n<jobs.length;n++){
  const j=jobs[n],[u,v,W,H]=j.tile.rect,s=slots[n],C=j.art?images[10]:color,O=j.art?images[11]:order;
  for(let b=0;b<H;b++)for(let a=0,i=(j.y-y+b)*w+j.x-x,p=((v+b)*C.width+u)*4;a<W;a++,i++,p+=4){
   let alpha=C.data[p+3];if(!alpha)continue;
   let G=O.data[p+1],R=O.data[p]+2*j.floor,r=8*R+G;
   if(r<rank[i])continue;
   let own=j.owner;
   if(own===undefined){
    const X=(j.x+a+.5-32)/64,Y=(j.y+b+.5+R/2-16)/32;
    own=(j.z===32?near32:near64).get(Math.floor(X+Y+.5)*16384+Math.floor(Y-X+.5))?.id??j.home;
    if(protectedSide.size&&skip(j,a,b,R))continue
   }
   if(G===1&&j.z===64&&backs[i]===64&&removed.has(i)&&wall[i]<1025)continue;
   if((G===4||G===5)&&backs[i]===64&&s?.mode==='alpha')alpha=repair.data[((s.y+b)*repair.width+s.x+a)*4];
   if(!alpha)continue;
   const rgb=G===1&&j.owner!==undefined?ground.sample(j.x+a,j.y+b+j.z,j.z===32?2:1,own):C.data[p]|C.data[p+1]<<8|C.data[p+2]<<16;
   stack.write(i,r,n+1,p/4,own,rgb,alpha)
  }
 }
 const translucentUnderlays=stack.resolve(),source=new Uint16Array(N),field=new Uint8Array(3*N),stoneMask=new Uint8Array(N),occupied=new Uint8Array(N),stones=[],pool=Object.keys(S);
 const flood=outsideMask({x,y,w,h,rank},cells,low),seen=new Uint8Array(N),queries=[],upper=new Uint8Array(N);
 for(let i=0;i<N;i++){
  if(win[i])source[i]=refs[jobs[win[i]-1].id];
  if(rank[i]===513&&rgba[4*i+3]===255&&at(x+i%w,y+(i/w|0)+32)?.id===owners[i])upper[i]=1
 }
 const receiver=(i,l)=>{
  if(l!==0)return l===32&&upper[i];
  if(!seen[i]){seen[i]=1;queries.push(i)}
  return flood[i]
 };
 const taps=new Map();
 function stencil(u,v,short){
  const key=u+v*180+(short?20000:0);if(taps.has(key))return taps.get(key);
  const list=[];
  for(let b=0;b<31;b++)for(let a=0;a<36;a++){
   const p=((v+b)*180+u+a)*4,d=kernel.data;
   const r=Math.round(d[p]*(short?.83:1)),g=Math.round(d[p+1]*(short?.69:1)),b2=Math.round(d[p+2]*(short?.83:1));
   if(r||g||b2)list.push((b-12)*w+a-12,r,g,b2)
  }
  taps.set(key,list);return list
 }
 const toes=jobs.map(()=>[]),points=new Set(),deckShade=new Set();
 for(let i=w;i<N-2*w;i++){
  if(!win[i]||![2,3].includes(rank[i]%8))continue;
  let j=jobs[win[i]-1],l=j.floor;if(l<0||(rank[i]>>3)>2*l+12||!receiver(i+w,l)||!receiver(i+2*w,l))continue;
  toes[win[i]-1].push(i+w);points.add(i+w);
  const X=x+i%w,Y=y+(i/w|0)+1,amp=.58+.19*Math.sin(.059*X+.05*Y)+.13*Math.cos(.122*X-.037*Y)+.1*Math.sin(.23*Y);
  let rise=j.tile.kind==='corner'?2:0;
  for(let b=8;b<=33&&rise<2;b++)if(rank[i-b*w]%8===3&&rgba[4*(i-b*w)+1]>104)rise++;
  const u=Math.round(sat(amp)*4)*36,v=rise*31,short=j.z-l===32;
  const t=stencil(u,v,short);
  for(let s=0;s<t.length;s+=4){
   const k=i+w+t[s];if(!receiver(k,l))continue;
   const f=3*k;
   field[f]=Math.max(field[f],t[s+1]);field[f+1]=Math.max(field[f+1],t[s+2]);field[f+2]=Math.max(field[f+2],t[s+3]);
   if(l&&field[f]+field[f+1])deckShade.add(k)
  }
 }
 const ink=new Map();
 for(const [n,j]of jobs.entries()){
  if(!toes[n].length)continue;
  let r=roll(j.v,780),pick=r%11;
  if(pick<3)continue;
  const id=pick<7?pool[(r>>>6)%2]:pool[2+(r>>>8)%6],l=j.floor;
  const [sx,sy,sw,sh]=S[id].rect,mid=j.x-x+j.tile.rect[2]*(.25+(r%46)*.01);
  outer:for(const foot of toes[n].sort((a,b)=>Math.abs(a%w-mid)-Math.abs(b%w-mid))){
   const start=foot-(sw>>1),list=[];
   for(let b=0;b<sh;b++)for(let a=0;a<sw;a++){
    const p=((sy+b)*2048+sx+a)*4,k=start+b*w+a;
    if(!order.data[p+3]&&!color.data[p+3])continue;
    if(!receiver(k,l)||occupied[k])continue outer;
    list.push([p,k])
   }
   for(const [p,k]of list){
    for(let dy=-2;dy<=2;dy++)occupied.fill(1,k+dy*w-3,k+dy*w+4);
    stoneMask[k]=order.data[p+3];
    if(l){deckShade.add(k);if(color.data[p+3])ink.set(k,p)}
    else if(color.data[p+3])rgba.set(color.data.subarray(p,p+4),4*k);
    if(color.data[p+3]){src[k]=p/4;source[k]=refs[id]}
   }
   stones.push({id,anchor:j.v,at:[x+start%w,y+(start/w|0)],low:l,pixels:list.length});break;
  }
 }
 for(const k of deckShade){
  const alpha=Math.max(field[3*k],Math.round(field[3*k+1]*(spec.g3.castScale[at(x+k%w,y+(k/w|0)+32).type]??1)),stoneMask[k])/255;
  const p=ink.get(k);
  for(let c=0;c<3;c++){
   let value=rgba[k*4+c]*(1-alpha);
   if(p!==undefined)value+=color.data[p+3]/255*(color.data[p+c]-value);
   rgba[k*4+c]=Math.round(value)
  }
 }
 const stats={ports,receivers:points.size,deckShade:deckShade.size,stones,translucentUnderlays};
 appearanceInk(jobs,{x,y,rank,win,src,rgba},w,cliffSeed,protectedRoads);
 return {x,y,w,h,queries:Int32Array.from(queries),exterior:flood,area:N,source,rank,src,rgba,owners,field,stoneMask,token,shadowId:refs['G3-shadow'],active:{head:group[0].id,cells:group.length,branch:'mixed-perimeter',rearChoices:shapes,jobs:jobs.map(j=>[j.id,j.v,j.z,j.floor]),events,stats}};
}


// V14.91. A stamp remains the sole logical object. Link only matching
// edge-to-edge stamps in positive across order for optical assembly.
const roadArt={...T.road,kit:{...T.road.kit,...ends.kit}},rc78=images[12],rz78=images[13];
function phase78(a,b,d,h,side){
 let n=seed|0;for(const x of [2*a,2*b,d,h,side])n=Math.imul(n^x,0x01000193);
 return (n^(n>>>15))&1
}
export function planRoads(map,cells,names){
 const ramps=map.terrainTheme?.ramps??[],list=[],out=[];
 if(!ramps.length)return out;
 const refs={};for(const id of Object.keys(roadArt.kit))refs[id]=names.push((id.startsWith('free-')?'v1492-':'v1491-')+id)-1;
 const cell=(a,b)=>{const row=a+b,x=a-Math.ceil(row/2);return row>=0&&row<map.height&&x>=0&&x<map.width?cells[row*map.width+x]:undefined};
 for(const item of ramps){
  const s=item.stamp;if(!s)continue;
  const {direction:d,rise:h,lanes:w,a,b}=s,{up:[u,v],across:[i,j]}=roadArt.directions[d],n=h/16;
  const at=(r,k)=>cell(a+u*r+i*k,b+v*r+j*k),low=Math.min(...at(0,0).h);
  if(!at(0,0).grade)continue;
  list.push({s,d,h,w,n,u,v,i,j,at,low,high:low+h,start:a*i+b*j,line:a*u+b*v,anchor:[a+(n-.5)*u-i*.5,b+(n-.5)*v-j*.5]})
 }
 list.sort((a,b)=>a.d.localeCompare(b.d)||a.line-b.line||a.start-b.start);
 for(let k=0;k<list.length;k++){
  const f=list[k],{d,h,n,i,j,low,high,at,anchor:[A,B]}=f,parts=[f.w];let w=f.w;
  while(k+1<list.length){
   const t=list[k+1];if(d!==t.d||h!==t.h||t.low!==low||f.line!==t.line||f.start+w!==t.start||f.s.anchor!==t.s.anchor)break;
   parts.push(t.w);w+=t.w;k++
  }
  const jobs=[],tiles=[],variants=[],orient=Object.keys(roadArt.directions).indexOf(d);
  function addJob(id,lane,wear=false,side=-1){
   const t=roadArt.kit[id],a=A+i*lane,b=B+j*lane;
   const x=32+32*(a-b)+t.offset[0],y=16+16*(a+b)-high+t.offset[1];
   jobs.push({id,x,y,lane,side,wear,t,ref:refs[id]})
  }
  for(let row=0;row<n;row++)for(let lane=0;lane<w;lane++)tiles.push(at(row,lane).id);
  let offset=0;
  for(let p=0;p<parts.length;p+=2){
   const piece=parts.slice(p,p+2),family=roadArt.families[d+'-'+h+'-'+piece.join('+')];
   for(const [id,lane]of family.draw)addJob(id,lane+offset,id.includes('-wear'));
   offset+=piece.reduce((x,y)=>x+y);
  }
  for(let side=0;side<2;side++){
   const l=side*w,v=phase78(A+i*l,B+j*l,orient,h,side);
   const outer=side?w:-1,open=t=>t&&!t.grade&&t.h.every(z=>z===low);
   const free=f.s.anchor==='cliff-edge-v1'&&open(at(n,outer))&&open(at(n-1,outer));
   variants.push(v);addJob((free?'free-':'')+d+'-'+h+'-side'+side+'v'+v,l,false,side)
  }
  const box=[Math.min(...jobs.map(t=>t.x))-26,Math.min(...jobs.map(t=>t.y))-26,Math.max(...jobs.map(o=>o.x+o.t.w))+26,Math.max(...jobs.map(o=>o.y+o.t.h))+26];
  const info={branch:'ramp-v1491',direction:d,anchor:[A,B],parts,low,high,variants,tiles,jobs:jobs.map(t=>[t.id,t.x,t.y])};
  const near=[];for(let i=-5;i<=n+5;i++)for(let j=-5;j<=w+5;j++){const t=at(i,j);near.push(t?[t.h[0],!!t.grade,t.type]:null)}
  out.push({jobs,box,info,key:JSON.stringify([info,near]),f,w,tiles,home:new Set(tiles),refs:names,cell})
 }
 return out
}
const contactCache=new Map();export function paintRoads(roads,c,[ox,oy],cells,ground){
 for(const road of roads){
  const {jobs,f,w,tiles,home}=road,{n,low,high}=f;
  if(!road.marks){
 const key=road.key+'|'+road.refs.indexOf('v1482-G3-shadow')+'|'+road.refs.indexOf('v1482-'+Object.keys(S)[0]);
 road.marks=contactCache.get(key);
 if(!road.marks){road.marks=rampContacts(road,cells,ground,road.refs,road.cell);contactCache.set(key,road.marks);if(contactCache.size>48)contactCache.delete(contactCache.keys().next().value)}
 }shadeRoad(road,c,ox,oy,cells);
  for(const job of jobs){
   const {id,x,y,side,lane,t,ref,wear}=job,rc78=images[ends.kit[id]?14:12],rz78=images[ends.kit[id]?15:13],[u,v,bw,bh]=t.rect;
   for(let b=Math.max(0,oy-y);b<bh&&y+b<oy+480;b++){
    const left=Math.max(0,ox-x);
    for(let a=left,p=((v+b)*rc78.width+u+left)*4,i=(y+b-oy)*640+x+left-ox;a<bw&&x+a<ox+640;a++,p+=4,i++){
     const alpha=rc78.data[p+3];if(!alpha)continue;
     const Y=y+b+.5,R=rz78.data[p]+2*low,G=rz78.data[p+1],D=Y+R,k=i*4;
     if(wear){
      if(c.mask[k]!==5||!home.has(c.owners[i])||c.rank[i]!==6)continue
     }else{
      const current=c.depth[i],own=home.has(c.owners[i]),structural=c.mask[k]===6||c.mask[k]===5;
      if(!structural&&!own&&(D<current-.51||Math.abs(D-current)<.01&&G<c.rank[i]))continue;
      if(c.mask[k]===5&&c.rank[i]===6&&G!==6&&D<=current+.5)continue;
      if(structural&&!own&&c.mask[k]===5)continue;
      if(side>=0&&!own&&c.mask[k]===6&&cells[c.owners[i]]?.grade&&c.rank[i]&&D*8+G<current*8+c.rank[i])continue;
      const row=Math.max(0,Math.min(n-1,Math.floor((R-2*low)/32))),owner=tiles[row*w+(side===0?0:side===1?w-1:lane)];
      if(alpha>=128){
       if(!(G===6&&own&&c.mask[k]===5)) {c.depth[i]=D;c.owners[i]=owner}
       c.rank[i]=G;c.mask[k]=G===6?5:6;c.parts[i]=G===6?2:3;
      }
      if(c.source){c.source[i]=ref;c.texel[i]=p/4}
     }
     for(let t=0;t<3;t++)c.data[k+t]=Math.round(c.data[k+t]+(rc78.data[p+t]-c.data[k+t])*alpha/255);
     c.data[k+3]=255;if(c.shade)c.shade[i]=0
    }
   }
  }
 }
}


// Native G3 contacts are generated in world coordinates before clipping to
// a chunk. Both sides of a chunk boundary test the same terrain receivers.
function rampContacts(road,cells,ground,names,cell){
 const {jobs,info,f}=road,{low,h,at}=f,marks=new Map(),touch=new Set();
 const [x0,y0,x1,y1]=road.box,pitch=x1-x0,solid=new Uint16Array(pitch*(y1-y0)),key=(x,y)=>(y-y0)*pitch+x-x0;
 for(const job of jobs){
  if(job.wear)continue;
  const rc78=images[ends.kit[job.id]?14:12],rz78=images[ends.kit[job.id]?15:13],{x,y}=job,[u,v,W,H]=job.t.rect;
  for(let b=0;b<H;b++)for(let a=0,p=((v+b)*rc78.width+u)*4;a<W;a++,p+=4){
   if(!rc78.data[p+3])continue;
   const k=key(x+a,y+b),rank=rz78.data[p]*8+rz78.data[p+1];
   if(solid[k]<=rank+1)solid[k]=rank+1
  }
 }
 const receives=(x,y)=>{
  if(solid[key(x,y)])return false;
  const X=(x+.5-32)/64,Y=(y+.5+low-16)/32,c=cell(Math.floor(X+Y+.5),Math.floor(Y-X+.5));
  return c&&!c.grade&&c.h[0]===low&&c.type!=='rock'
 };
 const shadowRef=names.indexOf("v1482-G3-shadow");const getMark=(x,y)=>{
  const k=key(x,y);let o=marks.get(k);
  if(!o){o={x,y,r:0,g:0,b:0,alpha:0,ref:shadowRef,texel:-1};marks.set(k,o)}return o
 };
 for(const job of jobs){
  if(job.side<0)continue;
  const rc78=images[ends.kit[job.id]?14:12],rz78=images[ends.kit[job.id]?15:13],{x,y,t,side}=job,[u,v,W,H]=t.rect,list=[];
  for(let a=0;a<W;a++)for(let b=H-1;b>=0;b--){
   const p=((v+b)*rc78.width+u+a)*4,X=x+a,Y=y+b+1,g=rz78.data[p+1],R=rz78.data[p];
   if(!rc78.data[p+3]||R>12||g!==2&&g!==3||solid[key(X,Y-1)]-1!==R*8+g||!receives(X,Y)||!receives(X,Y+1))continue;
   list.push([X,Y]);const amp=.58+.19*Math.sin(.059*X+.05*Y)+.13*Math.cos(.122*X-.037*Y)+.1*Math.sin(.23*Y);
   let rise=0;for(let l=8;l<=33&&rise<2&&l<=b;l++)if(rz78.data[p-l*rc78.width*4+1]===3&&rc78.data[p-l*rc78.width*4+1]>104)rise++;
   const U=Math.round(sat(amp)*4)*36,V=rise*31;
   for(let b=0;b<31;b++)for(let a=0;a<36;a++){
    const i=((V+b)*180+U+a)*4,d=kernel.data;
    if(!(d[i]||d[i+1]||d[i+2])||!receives(X+a-12,Y+b-12))continue;
    const m=getMark(X+a-12,Y+b-12);
    m.r=Math.max(m.r,Math.round(d[i]*(h===32?.83:1)));m.g=Math.max(m.g,Math.round(d[i+1]*(h===32?.69:1)));m.b=Math.max(m.b,Math.round(d[i+2]*(h===32?.83:1)))
   }
   break
  }
  if(!list.length)continue;
  const salt=roll([info.anchor[0]+f.i*side*road.w,info.anchor[1]+f.j*side*road.w],780);
  const id=Object.keys(S)[salt%8],[sx,sy,sw,sh]=S[id].rect;
  outer:for(let j=0;j<list.length;j++){
   const [x,y]=list[(j+salt%list.length)%list.length],start=x-(sw>>1),samples=[];
   for(let b=0;b<sh;b++)for(let a=0;a<sw;a++){
    const p=((sy+b)*color.width+sx+a)*4;
    if(!color.data[p+3]&&!order.data[p+3])continue;
    if(!receives(start+a,y+b)||touch.has(key(start+a,y+b)))continue outer;
    samples.push([start+a,y+b,p])
   }
   for(const [X,Y,p]of samples){
    const m=getMark(X,Y);touch.add(key(X,Y));m.alpha=order.data[p+3];
    if(color.data[p+3]){m.texel=p/4;m.ref=names.indexOf('v1482-'+id)}
   }
   break
  }
 }
 return Array.from(marks.values())
}
function shadeRoad(road,c,ox,oy,cells){
 for(const m of road.marks){
  const x=m.x-ox,y=m.y-oy;if(x<0||x>=640||y<0||y>=480)continue;
  const i=y*640+x,k=i*4,cell=cells[c.owners[i]],low=road.f.low;
  if(!cell||cell.grade||cell.h[0]!==low||c.parts[i]!== (low?2:1)||Math.abs(c.depth[i]-m.y-.5-low*2)>.001||c.mask[k]===5||c.mask[k]===6)continue;
  const before=c.shade?.[i]??0,after=Math.max(before,m.alpha,m.r,Math.round(m.g*(spec.g3.castScale[cell.type]??1)));
  if(before===255||before===after&&m.texel<0)continue;
  for(let ch=0;ch<3;ch++){
   let v=c.data[k+ch]*(255-after)/(255-before);
   if(m.texel>=0)v+=color.data[m.texel*4+3]/255*(color.data[m.texel*4+ch]-v);
   c.data[k+ch]=Math.round(v)
  }
  (c.shade??=new Uint8Array(640*480))[i]=m.texel>=0?255:after;
  if(c.source){c.source[i]=m.ref;c.texel[i]=m.texel}
 }
}

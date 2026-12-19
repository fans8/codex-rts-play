const constructionStages=['construction-foundation','construction-frame','construction-shell','construction-finish'];
const damagedFootprint=new Set(['base','barracks','supply-depot','refinery','factory','engineering-bay']);

export function stageOf(building){
 if(building.hp<=0)return 'wreck';
 const progress=building.construction?.progress;
 if(Number.isFinite(progress)){
  const [frame,shell,finish]=building.type==='bunker'?[.25,.50,.75]:[.10,.35,.70];
  return constructionStages[progress<frame?0:progress<shell?1:progress<finish?2:3];
 }
 const ratio=building.hp/Math.max(1,building.maxHp);
 const low=damagedFootprint.has(building.type)?.33:.25;
 return ratio<=low?'damage-iii':ratio<=.50?'damage-ii':ratio<=.75?'damage-i':'healthy-idle';
}

export function retainsG3(building){
 const minimum=building.type==='base'?1500:building.type==='barracks'?1000:0;
 return minimum>0&&building.hp>=minimum*.67&&!building.construction&&(!building.flight||building.flight.phase==='grounded');
}

export function coverage(red,long,short,weights){
 const [contact,projection]=weights;
 const mix=Math.max(0,Math.min(1,(projection-.4)/.6));
 const c=red*contact/255;
 return c+(1-c)*(short*(1-mix)+long*mix)*Math.min(1,projection/.4)/255;
}

const objects=new Map(),pending=new Map();
const hash=async raw=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',raw)),x=>x.toString(16).padStart(2,'0')).join('');
async function opaqueRGB(pin,size,expected){
 const response=await fetch(pin.route);
 if(!response.ok)throw Error('Building shadow atlas '+pin.route);
 const start=performance.now(),body=await response.arrayBuffer();
 if(body.byteLength!==pin.bytes||await hash(body)!==pin.sha256)throw Error('Building shadow atlas bytes '+pin.route);
 const decodeStart=performance.now();
 const bitmap=await createImageBitmap(new Blob([body],{type:pin.type}),{colorSpaceConversion:'none',premultiplyAlpha:'none'});
 const [w,h]=size;
 if(bitmap.width!==w||bitmap.height!==h)throw Error('Building shadow atlas dimensions '+pin.route);
 const canvas=new OffscreenCanvas(w,h),ctx=canvas.getContext('2d',{willReadFrequently:true,colorSpace:'srgb'});
 ctx.drawImage(bitmap,0,0);
 const rgba=ctx.getImageData(0,0,w,h).data,rgb=new Uint8Array(3*w*h);
 bitmap.close();
 for(let a=0,b=0;a<rgba.length;a+=4,b+=3){
  if(rgba[a+3]!==255)throw Error('Building shadow atlas alpha '+pin.route);
  rgb[b]=rgba[a];rgb[b+1]=rgba[a+1];rgb[b+2]=rgba[a+2];
 }
 if(await hash(rgb)!==expected)throw Error('Building shadow atlas RGB '+pin.route);
 return {rgb,w,route:pin.route,loadMilliseconds:performance.now()-start,decodeMilliseconds:performance.now()-decodeStart};
}

function groundZ(building,map){
 const a=Math.floor((building.x-32)/64+(building.y-16)/32+.5);
 const b=Math.floor((building.y-16)/32-(building.x-32)/64+.5);
 const col=a-Math.ceil((a+b)/2),row=a+b;
 if(col<0||row<0||col>=map.width||row>=map.height)return null;
 const tile=map.tiles[row*map.width+col];
 return !tile||tile.grade||tile.isRamp?null:(tile.elevation??0)*8;
}

function visibleAt(job,left,top,right,bottom){
 return job.x<right&&job.y<bottom&&job.x+job.w>left&&job.y+job.h>top;
}

export function installBuildingShadows({manifest,legacy,original}){
 const diagnostic={decoded:{},draws:0,rebuilds:0,reused:0,active:[],receiverRejects:null};
 window.frontierBuildingShadows1603=diagnostic;
 const load=density=>{
  let known=pending.get(density);
  if(known)return known;
  const pack=manifest.density[density],variant=pack.variants[pack.preferred];
  known=opaqueRGB(variant,pack.size,pack.decoded).then(atlas=>{
   objects.set(density,atlas);
   diagnostic.decoded[density]={route:atlas.route,decodeMilliseconds:atlas.decodeMilliseconds,loadMilliseconds:atlas.loadMilliseconds};
  });
  pending.set(density,known);
  return known;
 };
 window.preloadFrontierBuildingShadows1603=load;
 const cache=new WeakMap(),prepared=new Map();
 function alphaFor(pick,entry,asset,atlas,density){
  const key=[density,pick,entry.weights.join(',')].join(':');
  if(prepared.has(key))return prepared.get(key);
  const [left,top,w,h]=asset.rect,result=new Float64Array(w*h);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const p=((top+y)*atlas.w+left+x)*3;
   result[y*w+x]=coverage(atlas.rgb[p],atlas.rgb[p+1],atlas.rgb[p+2],entry.weights);
  }
  prepared.set(key,result);
  return result;
 }
 window.ensureShadowDensity=load;
 window.drawFrontierG3=(ctx,world,buildings,chunks,editor,options)=>{
  if(!options)return original(ctx,world,buildings,chunks,editor);
  const {density,receiverVisible,fogGeneration,aliveWrecks}=options;
  const {mapData:map,camera:{cameraX,cameraY}}=world;
  const main=new Set(aliveWrecks),stock=[],jobs=[],legacyJobs=[];
  const pack=manifest.density[density],atlas=objects.get(density);
  if(!atlas){
   const retained=buildings.filter(retainsG3);
   for(const building of retained){
    if(building.type!=="base"||building.flight&&building.flight.phase!=="grounded")continue;
    const z=groundZ(building,map);
    if(z===null)continue;
    const mask=legacy.base,[w,h]=mask.size;
    legacyJobs.push({id:building.id,type:building.type,stage:"g3",owner:building.owner,
     x:Math.round(building.x)+mask.offsetFromGround[0],y:Math.round(building.y)-z+mask.offsetFromGround[1],z,w,h,legacy:mask});
   }
   window.contactOriginal1159h?.(map,{jobs,legacyJobs,density,ready:false});
   void load(density);
   return original(ctx,world,retained,chunks,editor);
  }
  for(const b of buildings){
   const spec=manifest.units[b.type];
   if(!spec||b.flight&&b.flight.phase!=='grounded')continue;
   const z=groundZ(b,map);
   if(z===null)continue;
   if(retainsG3(b)){
    stock.push(b);
    const t=legacy[b.type],[w,h]=t.size;
    legacyJobs.push({id:b.id,type:b.type,stage:'g3',owner:b.owner,x:Math.round(b.x)+t.offsetFromGround[0],
     y:Math.round(b.y)-z+t.offsetFromGround[1],z,w,h,legacy:t});
    continue;
   }
   if(b.hp<=0&&(b.type==='refinery'||!main.has(b)))continue;
   const stage=stageOf(b),entry=spec.states[stage];
   if(!entry?.key){
    if(entry?.legacyG3)continue;
    throw Error('Building shadow stage '+b.type+'/'+stage);
   }
   const key=b.type+'/'+entry.key,asset=pack.rects[key],[,,w,h]=asset.rect;
   const x=Math.round(b.x)+asset.offset[0]/density,y=Math.round(b.y)-z+asset.offset[1]/density;
   if(!chunks.some(c=>visibleAt({x,y,w:w/density,h:h/density},c.origin[0],c.origin[1],c.origin[0]+640,c.origin[1]+480)))continue;
   jobs.push({id:b.id,type:b.type,stage,key,x,y,z,w:w/density,h:h/density,owner:b.owner,coverage:alphaFor(key,entry,asset,atlas,density)});
  }
  window.contactOriginal1159h?.(map,{jobs,legacyJobs,density,ready:true});
  diagnostic.draws++;
  diagnostic.active=[...legacyJobs,...jobs].map(({id,type,stage,key,x,y,z,w,h})=>({id,type,stage,key,x,y,z,w,h,density}));
  if(!jobs.length)return original(ctx,world,stock,chunks,editor);
  const oldChunks=[],receiver=new Map();
  const canReceive=(owner,x,y)=>{
   if(!receiverVisible)return true;
   if(!receiver.has(owner))receiver.set(owner,receiverVisible(owner,x,y));
   return receiver.get(owner);
  };
  for(const chunk of chunks){
   const [ox,oy]=chunk.origin,terrain=chunk.raster;
   const newer=jobs.filter(j=>visibleAt(j,ox,oy,ox+640,oy+480));
   if(!newer.length){oldChunks.push(chunk);continue;}
   const visible=[...legacyJobs.filter(j=>visibleAt(j,ox,oy,ox+640,oy+480)),...newer];
   const key=JSON.stringify([density,editor,fogGeneration,visible.map(j=>[j.id,j.stage,j.x,j.y,j.z])]);
   let overlay=cache.get(terrain);
   if(overlay?.key!==key){
    const left=Math.max(ox,Math.min(...visible.map(j=>j.x)));
    const top=Math.max(oy,Math.min(...visible.map(j=>j.y)));
    const width=Math.min(ox+640,Math.max(...visible.map(j=>j.x+j.w)))-left;
    const height=Math.min(oy+480,Math.max(...visible.map(j=>j.y+j.h)))-top;
    const sw=width*density,sh=height*density,px=left*density,py=top*density;
    const data=new Uint8ClampedArray(sw*sh*4),max=new Float64Array(sw*sh);
    const groundWithSurface=new Uint8Array(sw*sh*4);
    let failedReceiver=0;
    for(const j of visible){
     const a=j.x*density,b=j.y*density,jw=j.w*density,jh=j.h*density;
     for(let y=Math.max(b,py);y<Math.min(py+sh,b+jh);y++)for(let x=Math.max(a,px);x<Math.min(px+sw,a+jw);x++){
      const X=Math.floor(x/density),Y=Math.floor(y/density);
      const i=(Y-oy)*640+X-ox,p=(y-py)*sw+x-px;
      const owner=terrain.owners[i],tile=map.tiles[owner];
      let q;
      if(j.legacy)q=(Math.floor((y-b)/density)*j.w+Math.floor((x-a)/density))*4;
      const legacy=j.legacy;
      const amount=legacy?1-(1-legacy.contact[q+3]/255)*(1-legacy.cast[q+3]/255):j.coverage[(y-b)*jw+x-a];
      const surface=legacy?.surface;
      if(!amount&&!surface?.[q+3])continue;
      if(!tile||tile.grade||tile.isRamp||terrain.parts[i]!== (j.z?2:1)||
         Math.abs(terrain.depth[i]-(Y+.5+2*j.z))>.001||
         !legacy&&!canReceive(owner,X,Y+j.z)){failedReceiver++;continue;}
      const existing=(terrain.shade?.[i]??0)/255;
      const weight=legacy&&!existing&&tile.type==='dirt'?surface[q+3]/255:0;
      if(existing>=1||amount<max[p]||amount===max[p]&&!legacy||amount<=existing&&!weight)continue;
      for(let k=0;k<3;k++){
       const rgb=terrain.data[4*i+k];
       const t=legacy?Math.round(rgb+weight*(weight?Math.max(0,Math.min(255,rgb+surface[q+k]-128))-rgb:0)):
        groundWithSurface[4*p+3]?groundWithSurface[4*p+k]:rgb;
       if(legacy)groundWithSurface[4*p+k]=t;
       data[4*p+k]=Math.round(t*(1-Math.max(amount,existing))/(1-existing));
      }
      if(editor&&j.z===0){
       const row=Math.floor(owner/map.width),col=owner%map.width;
       const distance=Math.abs(1-Math.abs(X+.5-(32+col*64+(row%2)*32))/32-Math.abs(Y+.5-16-row*16)/16)*32/Math.sqrt(5);
       const grid=Math.min(.42,Math.max(0,.42*(1.1-distance)));
       for(let k=0;k<3;k++)data[p*4+k]+=([215,245,255][k]-data[p*4+k])*grid;
      }
      if(legacy)groundWithSurface[4*p+3]=255;
      data[4*p+3]=255;max[p]=amount;
     }
    }
    const canvas=document.createElement('canvas');
    canvas.width=sw;canvas.height=sh;
    canvas.getContext('2d').putImageData(new ImageData(data,sw,sh),0,0);
    overlay={canvas,left,top,width,height,key};
    cache.set(terrain,overlay);
    diagnostic.rebuilds++;diagnostic.receiverRejects=failedReceiver;
   }else diagnostic.reused++;
   ctx.drawImage(overlay.canvas,Math.round(overlay.left-cameraX),Math.round(overlay.top-cameraY),overlay.width,overlay.height);
  }
  if(oldChunks.length)original(ctx,world,stock,oldChunks,editor);
 };
}

export const activeShadowManifest={"units":{"base":{"canLift":true,"host":null,"states":{"construction-foundation":{"key":"slab","weights":[0.62,0.09],"legacyG3":false},"construction-frame":{"key":"frame","weights":[0.78,0.39],"legacyG3":false},"construction-shell":{"key":"full","weights":[0.91,0.72],"legacyG3":false},"construction-finish":{"key":"full","weights":[1,0.95],"legacyG3":false},"healthy-idle":{"key":null,"weights":null,"legacyG3":true},"damage-i":{"key":"full","weights":[1,0.96],"legacyG3":false},"damage-ii":{"key":"full","weights":[0.99,0.85],"legacyG3":false},"damage-iii":{"key":"full","weights":[0.89,0.58],"legacyG3":false},"wreck":{"key":"wreck","weights":[0.58,0.19],"legacyG3":false}}},"barracks":{"canLift":true,"host":null,"states":{"construction-foundation":{"key":"slab","weights":[0.62,0.09],"legacyG3":false},"construction-frame":{"key":"frame","weights":[0.78,0.39],"legacyG3":false},"construction-shell":{"key":"full","weights":[0.91,0.72],"legacyG3":false},"construction-finish":{"key":"full","weights":[1,0.95],"legacyG3":false},"healthy-idle":{"key":null,"weights":null,"legacyG3":true},"damage-i":{"key":"full","weights":[1,0.96],"legacyG3":false},"damage-ii":{"key":"full","weights":[0.99,0.85],"legacyG3":false},"damage-iii":{"key":"full","weights":[0.89,0.58],"legacyG3":false},"wreck":{"key":"wreck","weights":[0.58,0.19],"legacyG3":false}}},"supply-depot":{"canLift":false,"host":null,"states":{"construction-foundation":{"key":"slab","weights":[0.62,0.09],"legacyG3":false},"construction-frame":{"key":"slab","weights":[0.78,0.39],"legacyG3":false},"construction-shell":{"key":"full","weights":[0.91,0.72],"legacyG3":false},"construction-finish":{"key":"full","weights":[1,0.95],"legacyG3":false},"healthy-idle":{"key":"full","weights":[1,1],"legacyG3":false},"damage-i":{"key":"full","weights":[1,0.96],"legacyG3":false},"damage-ii":{"key":"full","weights":[0.99,0.85],"legacyG3":false},"damage-iii":{"key":"full","weights":[0.89,0.58],"legacyG3":false},"wreck":{"key":"wreck","weights":[0.58,0.19],"legacyG3":false}}},"bunker":{"canLift":false,"host":null,"states":{"construction-foundation":{"key":"slab","weights":[0.62,0.09],"legacyG3":false},"construction-frame":{"key":"slab","weights":[0.78,0.39],"legacyG3":false},"construction-shell":{"key":"full","weights":[0.91,0.72],"legacyG3":false},"construction-finish":{"key":"full","weights":[1,0.95],"legacyG3":false},"healthy-idle":{"key":"full","weights":[1,1],"legacyG3":false},"damage-i":{"key":"full","weights":[1,0.96],"legacyG3":false},"damage-ii":{"key":"full","weights":[0.99,0.85],"legacyG3":false},"damage-iii":{"key":"full","weights":[0.89,0.58],"legacyG3":false},"wreck":{"key":"wreck","weights":[0.58,0.19],"legacyG3":false}}},"refinery":{"canLift":false,"host":null,"states":{"construction-foundation":{"key":"slab","weights":[0.62,0.09],"legacyG3":false},"construction-frame":{"key":"slab","weights":[0.78,0.39],"legacyG3":false},"construction-shell":{"key":"full","weights":[0.91,0.72],"legacyG3":false},"construction-finish":{"key":"full","weights":[1,0.95],"legacyG3":false},"healthy-idle":{"key":"full","weights":[1,1],"legacyG3":false},"damage-i":{"key":"full","weights":[1,0.96],"legacyG3":false},"damage-ii":{"key":"full","weights":[0.99,0.85],"legacyG3":false},"damage-iii":{"key":"full","weights":[0.89,0.58],"legacyG3":false}}},"academy":{"canLift":false,"host":null,"states":{"construction-foundation":{"key":"slab","weights":[0.62,0.09],"legacyG3":false},"construction-frame":{"key":"frame","weights":[0.78,0.39],"legacyG3":false},"construction-shell":{"key":"full","weights":[0.91,0.72],"legacyG3":false},"construction-finish":{"key":"full","weights":[1,0.95],"legacyG3":false},"healthy-idle":{"key":"full","weights":[1,1],"legacyG3":false},"damage-i":{"key":"full","weights":[1,0.96],"legacyG3":false},"damage-ii":{"key":"full","weights":[0.99,0.85],"legacyG3":false},"damage-iii":{"key":"full","weights":[0.89,0.58],"legacyG3":false},"wreck":{"key":"wreck","weights":[0.58,0.19],"legacyG3":false}}},"engineering-bay":{"canLift":true,"host":null,"states":{"construction-foundation":{"key":"slab","weights":[0.62,0.09],"legacyG3":false},"construction-frame":{"key":"slab","weights":[0.78,0.39],"legacyG3":false},"construction-shell":{"key":"full","weights":[0.91,0.72],"legacyG3":false},"construction-finish":{"key":"full","weights":[1,0.95],"legacyG3":false},"healthy-idle":{"key":"full","weights":[1,1],"legacyG3":false},"damage-i":{"key":"full","weights":[1,0.96],"legacyG3":false},"damage-ii":{"key":"full","weights":[0.99,0.85],"legacyG3":false},"damage-iii":{"key":"full","weights":[0.89,0.58],"legacyG3":false},"wreck":{"key":"wreck","weights":[0.58,0.19],"legacyG3":false}}},"missile-turret":{"canLift":false,"host":null,"states":{"construction-foundation":{"key":"slab","weights":[0.62,0.09],"legacyG3":false},"construction-frame":{"key":"frame","weights":[0.78,0.39],"legacyG3":false},"construction-shell":{"key":"full","weights":[0.91,0.72],"legacyG3":false},"construction-finish":{"key":"full","weights":[1,0.95],"legacyG3":false},"healthy-idle":{"key":"full","weights":[1,1],"legacyG3":false},"damage-i":{"key":"full","weights":[1,0.96],"legacyG3":false},"damage-ii":{"key":"full","weights":[0.99,0.85],"legacyG3":false},"damage-iii":{"key":"full","weights":[0.89,0.58],"legacyG3":false},"wreck":{"key":"wreck","weights":[0.58,0.19],"legacyG3":false}}},"factory":{"canLift":true,"host":null,"states":{"construction-foundation":{"key":"slab","weights":[0.62,0.09],"legacyG3":false},"construction-frame":{"key":"frame","weights":[0.78,0.39],"legacyG3":false},"construction-shell":{"key":"full","weights":[0.91,0.72],"legacyG3":false},"construction-finish":{"key":"full","weights":[1,0.95],"legacyG3":false},"healthy-idle":{"key":"full","weights":[1,1],"legacyG3":false},"damage-i":{"key":"full","weights":[1,0.96],"legacyG3":false},"damage-ii":{"key":"full","weights":[0.99,0.85],"legacyG3":false},"damage-iii":{"key":"full","weights":[0.89,0.58],"legacyG3":false},"wreck":{"key":"wreck","weights":[0.58,0.19],"legacyG3":false}}},"armory":{"canLift":false,"host":null,"states":{"construction-foundation":{"key":"slab","weights":[0.62,0.09],"legacyG3":false},"construction-frame":{"key":"slab","weights":[0.78,0.39],"legacyG3":false},"construction-shell":{"key":"full","weights":[0.91,0.72],"legacyG3":false},"construction-finish":{"key":"full","weights":[1,0.95],"legacyG3":false},"healthy-idle":{"key":"full","weights":[1,1],"legacyG3":false},"damage-i":{"key":"full","weights":[1,0.96],"legacyG3":false},"damage-ii":{"key":"full","weights":[0.99,0.85],"legacyG3":false},"damage-iii":{"key":"full","weights":[0.89,0.58],"legacyG3":false},"wreck":{"key":"wreck","weights":[0.58,0.19],"legacyG3":false}}},"starport":{"canLift":true,"host":null,"states":{"construction-foundation":{"key":"slab","weights":[0.62,0.09],"legacyG3":false},"construction-frame":{"key":"frame","weights":[0.78,0.39],"legacyG3":false},"construction-shell":{"key":"full","weights":[0.91,0.72],"legacyG3":false},"construction-finish":{"key":"full","weights":[1,0.95],"legacyG3":false},"healthy-idle":{"key":"full","weights":[1,1],"legacyG3":false},"damage-i":{"key":"full","weights":[1,0.96],"legacyG3":false},"damage-ii":{"key":"full","weights":[0.99,0.85],"legacyG3":false},"damage-iii":{"key":"full","weights":[0.89,0.58],"legacyG3":false},"wreck":{"key":"wreck","weights":[0.58,0.19],"legacyG3":false}}},"science-facility":{"canLift":true,"host":null,"states":{"construction-foundation":{"key":"slab","weights":[0.62,0.09],"legacyG3":false},"construction-frame":{"key":"frame","weights":[0.78,0.39],"legacyG3":false},"construction-shell":{"key":"full","weights":[0.91,0.72],"legacyG3":false},"construction-finish":{"key":"full","weights":[1,0.95],"legacyG3":false},"healthy-idle":{"key":"full","weights":[1,1],"legacyG3":false},"damage-i":{"key":"full","weights":[1,0.96],"legacyG3":false},"damage-ii":{"key":"full","weights":[0.99,0.85],"legacyG3":false},"damage-iii":{"key":"full","weights":[0.89,0.58],"legacyG3":false},"wreck":{"key":"wreck","weights":[0.58,0.19],"legacyG3":false}}},"comsat-station":{"canLift":false,"host":"base","states":{"construction-foundation":{"key":"slab","weights":[0.62,0.09],"legacyG3":false},"construction-frame":{"key":"slab","weights":[0.78,0.39],"legacyG3":false},"construction-shell":{"key":"full","weights":[0.91,0.72],"legacyG3":false},"construction-finish":{"key":"full","weights":[1,0.95],"legacyG3":false},"healthy-idle":{"key":"full","weights":[1,1],"legacyG3":false},"damage-i":{"key":"full","weights":[1,0.96],"legacyG3":false},"damage-ii":{"key":"full","weights":[0.99,0.85],"legacyG3":false},"damage-iii":{"key":"full","weights":[0.89,0.58],"legacyG3":false},"wreck":{"key":"wreck","weights":[0.58,0.19],"legacyG3":false}}},"nuclear-silo":{"canLift":false,"host":"base","states":{"construction-foundation":{"key":"slab","weights":[0.62,0.09],"legacyG3":false},"construction-frame":{"key":"slab","weights":[0.78,0.39],"legacyG3":false},"construction-shell":{"key":"full","weights":[0.91,0.72],"legacyG3":false},"construction-finish":{"key":"full","weights":[1,0.95],"legacyG3":false},"healthy-idle":{"key":"full","weights":[1,1],"legacyG3":false},"damage-i":{"key":"full","weights":[1,0.96],"legacyG3":false},"damage-ii":{"key":"full","weights":[0.99,0.85],"legacyG3":false},"damage-iii":{"key":"full","weights":[0.89,0.58],"legacyG3":false},"wreck":{"key":"wreck","weights":[0.58,0.19],"legacyG3":false}}},"machine-shop":{"canLift":false,"host":"factory","states":{"construction-foundation":{"key":"slab","weights":[0.62,0.09],"legacyG3":false},"construction-frame":{"key":"slab","weights":[0.78,0.39],"legacyG3":false},"construction-shell":{"key":"full","weights":[0.91,0.72],"legacyG3":false},"construction-finish":{"key":"full","weights":[1,0.95],"legacyG3":false},"healthy-idle":{"key":"full","weights":[1,1],"legacyG3":false},"damage-i":{"key":"full","weights":[1,0.96],"legacyG3":false},"damage-ii":{"key":"full","weights":[0.99,0.85],"legacyG3":false},"damage-iii":{"key":"full","weights":[0.89,0.58],"legacyG3":false},"wreck":{"key":"wreck","weights":[0.58,0.19],"legacyG3":false}}},"control-tower":{"canLift":false,"host":"starport","states":{"construction-foundation":{"key":"slab","weights":[0.62,0.09],"legacyG3":false},"construction-frame":{"key":"frame","weights":[0.78,0.39],"legacyG3":false},"construction-shell":{"key":"full","weights":[0.91,0.72],"legacyG3":false},"construction-finish":{"key":"full","weights":[1,0.95],"legacyG3":false},"healthy-idle":{"key":"full","weights":[1,1],"legacyG3":false},"damage-i":{"key":"full","weights":[1,0.96],"legacyG3":false},"damage-ii":{"key":"full","weights":[0.99,0.85],"legacyG3":false},"damage-iii":{"key":"full","weights":[0.89,0.58],"legacyG3":false},"wreck":{"key":"wreck","weights":[0.58,0.19],"legacyG3":false}}},"physics-lab":{"canLift":false,"host":"science-facility","states":{"construction-foundation":{"key":"slab","weights":[0.62,0.09],"legacyG3":false},"construction-frame":{"key":"slab","weights":[0.78,0.39],"legacyG3":false},"construction-shell":{"key":"full","weights":[0.91,0.72],"legacyG3":false},"construction-finish":{"key":"full","weights":[1,0.95],"legacyG3":false},"healthy-idle":{"key":"full","weights":[1,1],"legacyG3":false},"damage-i":{"key":"full","weights":[1,0.96],"legacyG3":false},"damage-ii":{"key":"full","weights":[0.99,0.85],"legacyG3":false},"damage-iii":{"key":"full","weights":[0.89,0.58],"legacyG3":false},"wreck":{"key":"wreck","weights":[0.58,0.19],"legacyG3":false}}},"covert-ops":{"canLift":false,"host":"science-facility","states":{"construction-foundation":{"key":"slab","weights":[0.62,0.09],"legacyG3":false},"construction-frame":{"key":"slab","weights":[0.78,0.39],"legacyG3":false},"construction-shell":{"key":"full","weights":[0.91,0.72],"legacyG3":false},"construction-finish":{"key":"full","weights":[1,0.95],"legacyG3":false},"healthy-idle":{"key":"full","weights":[1,1],"legacyG3":false},"damage-i":{"key":"full","weights":[1,0.96],"legacyG3":false},"damage-ii":{"key":"full","weights":[0.99,0.85],"legacyG3":false},"damage-iii":{"key":"full","weights":[0.89,0.58],"legacyG3":false},"wreck":{"key":"wreck","weights":[0.58,0.19],"legacyG3":false}}}},"density":{"1":{"size":[896,753],"decoded":"cc0f4074017a509bfc4e31e0821e960ac567f40b428cd3c6005f9606d0f4fbdb","preferred":"webp","variants":{"webp":{"route":"/frontier-shadow-1603/7a7594281c0bfb5104d47782.webp","bytes":118932,"sha256":"7a7594281c0bfb5104d4778236bc12cd214ca0ba85841bc7b28728b5cccf2037","type":"image/webp"}},"rects":{"starport/frame":{"rect":[0,0,215,81],"offset":[-102,-20]},"starport/full":{"rect":[215,0,215,81],"offset":[-102,-20]},"starport/slab":{"rect":[430,0,215,81],"offset":[-102,-20]},"base/slab":{"rect":[645,0,213,81],"offset":[-101,-20]},"base/frame":{"rect":[0,81,212,81],"offset":[-101,-20]},"starport/wreck":{"rect":[212,81,212,81],"offset":[-101,-20]},"base/full":{"rect":[424,81,211,80],"offset":[-100,-20]},"factory/full":{"rect":[635,81,199,78],"offset":[-94,-20]},"factory/frame":{"rect":[0,162,198,78],"offset":[-94,-20]},"factory/slab":{"rect":[198,162,198,78],"offset":[-94,-20]},"factory/wreck":{"rect":[396,162,198,78],"offset":[-94,-20]},"science-facility/frame":{"rect":[594,162,197,78],"offset":[-93,-20]},"science-facility/full":{"rect":[0,240,197,78],"offset":[-93,-20]},"science-facility/slab":{"rect":[197,240,197,78],"offset":[-93,-20]},"science-facility/wreck":{"rect":[394,240,197,78],"offset":[-93,-20]},"base/wreck":{"rect":[591,240,207,76],"offset":[-98,-20]},"barracks/full":{"rect":[0,318,156,76],"offset":[-49,-20]},"barracks/frame":{"rect":[156,318,153,76],"offset":[-46,-20]},"barracks/slab":{"rect":[309,318,152,76],"offset":[-45,-20]},"barracks/wreck":{"rect":[461,318,151,75],"offset":[-49,-20]},"refinery/full":{"rect":[612,318,179,72],"offset":[-83,-20]},"refinery/slab":{"rect":[0,394,179,72],"offset":[-83,-20]},"engineering-bay/full":{"rect":[179,394,167,68],"offset":[-80,-20]},"engineering-bay/slab":{"rect":[346,394,163,68],"offset":[-78,-20]},"armory/slab":{"rect":[509,394,156,65],"offset":[-74,-20]},"armory/full":{"rect":[665,394,154,64],"offset":[-73,-20]},"academy/frame":{"rect":[0,466,151,64],"offset":[-72,-20]},"academy/full":{"rect":[151,466,151,64],"offset":[-72,-20]},"academy/slab":{"rect":[302,466,151,64],"offset":[-72,-20]},"engineering-bay/wreck":{"rect":[453,466,152,63],"offset":[-69,-20]},"academy/wreck":{"rect":[605,466,138,62],"offset":[-64,-20]},"armory/wreck":{"rect":[743,466,144,61],"offset":[-69,-20]},"control-tower/frame":{"rect":[0,530,121,58],"offset":[-56,-20]},"control-tower/full":{"rect":[121,530,121,58],"offset":[-56,-20]},"control-tower/slab":{"rect":[242,530,121,58],"offset":[-56,-20]},"control-tower/wreck":{"rect":[363,530,121,58],"offset":[-56,-20]},"supply-depot/full":{"rect":[484,530,127,57],"offset":[-61,-20]},"supply-depot/slab":{"rect":[611,530,127,57],"offset":[-61,-20]},"comsat-station/slab":{"rect":[738,530,125,57],"offset":[-59,-20]},"covert-ops/full":{"rect":[0,588,122,57],"offset":[-58,-20]},"covert-ops/slab":{"rect":[122,588,122,57],"offset":[-58,-20]},"bunker/full":{"rect":[244,588,127,56],"offset":[-61,-20]},"bunker/slab":{"rect":[371,588,127,56],"offset":[-61,-20]},"physics-lab/full":{"rect":[498,588,122,56],"offset":[-58,-20]},"physics-lab/slab":{"rect":[620,588,122,56],"offset":[-58,-20]},"nuclear-silo/full":{"rect":[742,588,121,56],"offset":[-58,-20]},"nuclear-silo/slab":{"rect":[0,645,121,56],"offset":[-58,-20]},"comsat-station/full":{"rect":[121,645,122,55],"offset":[-58,-20]},"machine-shop/full":{"rect":[243,645,120,55],"offset":[-57,-20]},"machine-shop/slab":{"rect":[363,645,120,55],"offset":[-57,-20]},"machine-shop/wreck":{"rect":[483,645,120,55],"offset":[-57,-20]},"comsat-station/wreck":{"rect":[603,645,121,53],"offset":[-57,-20]},"covert-ops/wreck":{"rect":[724,645,112,53],"offset":[-55,-20]},"nuclear-silo/wreck":{"rect":[0,701,114,52],"offset":[-57,-20]},"supply-depot/wreck":{"rect":[114,701,127,51],"offset":[-61,-20]},"physics-lab/wreck":{"rect":[241,701,94,51],"offset":[-45,-20]},"bunker/wreck":{"rect":[335,701,118,50],"offset":[-58,-20]},"missile-turret/wreck":{"rect":[453,701,94,50],"offset":[-45,-20]},"missile-turret/frame":{"rect":[547,701,93,49],"offset":[-44,-20]},"missile-turret/slab":{"rect":[640,701,93,49],"offset":[-44,-20]},"missile-turret/full":{"rect":[733,701,93,48],"offset":[-44,-20]}}},"2":{"size":[1792,1506],"decoded":"40081a6ad21973efb8b11b4ccf324814b8846d00b6ba299791e7078f6dd7249f","preferred":"webp","variants":{"webp":{"route":"/frontier-shadow-1603/a68caa83a7610ddfa491be79.webp","bytes":293528,"sha256":"a68caa83a7610ddfa491be7992a6dc069f46e849738418c3e3b06c2ad50000f6","type":"image/webp"}},"rects":{"starport/frame":{"rect":[0,0,430,162],"offset":[-204,-40]},"starport/full":{"rect":[430,0,430,162],"offset":[-204,-40]},"starport/slab":{"rect":[860,0,430,162],"offset":[-204,-40]},"base/slab":{"rect":[1290,0,426,162],"offset":[-202,-40]},"base/frame":{"rect":[0,162,424,162],"offset":[-202,-40]},"starport/wreck":{"rect":[424,162,424,162],"offset":[-202,-40]},"base/full":{"rect":[848,162,422,160],"offset":[-200,-40]},"factory/full":{"rect":[1270,162,398,156],"offset":[-188,-40]},"factory/frame":{"rect":[0,324,396,156],"offset":[-188,-40]},"factory/slab":{"rect":[396,324,396,156],"offset":[-188,-40]},"factory/wreck":{"rect":[792,324,396,156],"offset":[-188,-40]},"science-facility/frame":{"rect":[1188,324,394,156],"offset":[-186,-40]},"science-facility/full":{"rect":[0,480,394,156],"offset":[-186,-40]},"science-facility/slab":{"rect":[394,480,394,156],"offset":[-186,-40]},"science-facility/wreck":{"rect":[788,480,394,156],"offset":[-186,-40]},"base/wreck":{"rect":[1182,480,414,152],"offset":[-196,-40]},"barracks/full":{"rect":[0,636,312,152],"offset":[-98,-40]},"barracks/frame":{"rect":[312,636,306,152],"offset":[-92,-40]},"barracks/slab":{"rect":[618,636,304,152],"offset":[-90,-40]},"barracks/wreck":{"rect":[922,636,302,150],"offset":[-98,-40]},"refinery/full":{"rect":[1224,636,358,144],"offset":[-166,-40]},"refinery/slab":{"rect":[0,788,358,144],"offset":[-166,-40]},"engineering-bay/full":{"rect":[358,788,334,136],"offset":[-160,-40]},"engineering-bay/slab":{"rect":[692,788,326,136],"offset":[-156,-40]},"armory/slab":{"rect":[1018,788,312,130],"offset":[-148,-40]},"armory/full":{"rect":[1330,788,308,128],"offset":[-146,-40]},"academy/frame":{"rect":[0,932,302,128],"offset":[-144,-40]},"academy/full":{"rect":[302,932,302,128],"offset":[-144,-40]},"academy/slab":{"rect":[604,932,302,128],"offset":[-144,-40]},"engineering-bay/wreck":{"rect":[906,932,304,126],"offset":[-138,-40]},"academy/wreck":{"rect":[1210,932,276,124],"offset":[-128,-40]},"armory/wreck":{"rect":[1486,932,288,122],"offset":[-138,-40]},"control-tower/frame":{"rect":[0,1060,242,116],"offset":[-112,-40]},"control-tower/full":{"rect":[242,1060,242,116],"offset":[-112,-40]},"control-tower/slab":{"rect":[484,1060,242,116],"offset":[-112,-40]},"control-tower/wreck":{"rect":[726,1060,242,116],"offset":[-112,-40]},"supply-depot/full":{"rect":[968,1060,254,114],"offset":[-122,-40]},"supply-depot/slab":{"rect":[1222,1060,254,114],"offset":[-122,-40]},"comsat-station/slab":{"rect":[1476,1060,250,114],"offset":[-118,-40]},"covert-ops/full":{"rect":[0,1176,244,114],"offset":[-116,-40]},"covert-ops/slab":{"rect":[244,1176,244,114],"offset":[-116,-40]},"bunker/full":{"rect":[488,1176,254,112],"offset":[-122,-40]},"bunker/slab":{"rect":[742,1176,254,112],"offset":[-122,-40]},"physics-lab/full":{"rect":[996,1176,244,112],"offset":[-116,-40]},"physics-lab/slab":{"rect":[1240,1176,244,112],"offset":[-116,-40]},"nuclear-silo/full":{"rect":[1484,1176,242,112],"offset":[-116,-40]},"nuclear-silo/slab":{"rect":[0,1290,242,112],"offset":[-116,-40]},"comsat-station/full":{"rect":[242,1290,244,110],"offset":[-116,-40]},"machine-shop/full":{"rect":[486,1290,240,110],"offset":[-114,-40]},"machine-shop/slab":{"rect":[726,1290,240,110],"offset":[-114,-40]},"machine-shop/wreck":{"rect":[966,1290,240,110],"offset":[-114,-40]},"comsat-station/wreck":{"rect":[1206,1290,242,106],"offset":[-114,-40]},"covert-ops/wreck":{"rect":[1448,1290,224,106],"offset":[-110,-40]},"nuclear-silo/wreck":{"rect":[0,1402,228,104],"offset":[-114,-40]},"supply-depot/wreck":{"rect":[228,1402,254,102],"offset":[-122,-40]},"physics-lab/wreck":{"rect":[482,1402,188,102],"offset":[-90,-40]},"bunker/wreck":{"rect":[670,1402,236,100],"offset":[-116,-40]},"missile-turret/wreck":{"rect":[906,1402,188,100],"offset":[-90,-40]},"missile-turret/frame":{"rect":[1094,1402,186,98],"offset":[-88,-40]},"missile-turret/slab":{"rect":[1280,1402,186,98],"offset":[-88,-40]},"missile-turret/full":{"rect":[1466,1402,186,96],"offset":[-88,-40]}}}}};

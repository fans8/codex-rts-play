import {pending} from './native-load.mjs';
import {fiveGround} from '/codex-rts-play/fronts/r10/2/frontier-g3/93a9f65009336b84f5a0.mjs';import {fiveInput} from '/codex-rts-play/fronts/r10/2/frontier-g3/b90dbf795ca57b83c474.mjs';
import {meshRaster,createStandardScatter} from '/codex-rts-play/fronts/r10/2/frontier-standard/frontier-standard-art.mjs';
import {decodeApprovedPng} from '/codex-rts-play/fronts/r10/2/frontier-relief/straight-png.mjs';
import {buildRelief} from '/codex-rts-play/fronts/r10/2/frontier-relief/art.mjs';
import {createProjection} from '/codex-rts-play/fronts/r10/2/frontier-standard/frontier-standard-projection.mjs';
import {authoredGround} from '/codex-rts-play/fronts/r10/2/frontier-ground/frontier-authored-ground.mjs';
import {prepareBoulders} from '/codex-rts-play/fronts/r10/2/frontier-ground/frontier-boulders.mjs';

const media=typeof window!=='undefined'?await pending:globalThis.frontierG3Input.native;const {spec,pilotSpec,reliefSpec,images}=media;if(typeof window!=='undefined')window.frontierNative=media;
const image=id=>{const result=images.get(id);if(!result)throw Error('Unknown R15.68 material '+id);return result;};
const pieces={},sourceIds=[''];
function surface(row){
 const id=row.id,index=sourceIds.length;
 sourceIds.push(id);
 return {...row,image:image(row.color),index};
}
for(const row of spec.pieces){
 const p=surface(row),q=image(row.aux),length=p.image.width*p.image.height;
 if(p.image.width!==q.width||p.image.height!==q.height)throw Error('Unpaired native wall '+p.id);
 p.tags=new Uint8Array(length);p.depth=new Int16Array(length);
 for(let i=0,k=0;i<length;i++,k+=4){
  const alpha=p.image.data[k+3],tag=q.data[k+2];
  if(Boolean(alpha)!==Boolean(tag)||tag>4)throw Error('Native wall coverage mismatch '+p.id);
  p.tags[i]=tag;p.depth[i]=q.data[k]*256+q.data[k+1]-32768;
 }
 pieces[p.id]=p;
}
const bank={
 seed:spec.seed,sourceIds,
 families:Object.fromEntries(Object.entries(spec.families).map(([k,ids])=>[k,ids.map(id=>pieces[id])])),
 runs:Object.fromEntries(Object.entries(spec.runs).map(([k,row])=>[k,{...row,slots:row.slots.map(id=>pieces[id])}])),
 deck:{phase:spec.deck.phase,master:surface(spec.deck.master),tiles:spec.deck.tiles.map(surface)}
};
function standardSurface(id,color,offset){
 return surface({id,color,offset});
}
const std={seed:spec.seed,deck:standardSurface('v1465-world-deck',pilotSpec.deck),families:{},runs:{},scatter:{}};
const standardPieces={};
for(const row of pilotSpec.pieces){
 const native=surface(row),q=image(row.aux),length=native.image.width*native.image.height;
 if(q.width!==native.image.width||q.height!==native.image.height)throw Error('V14.65 alpha/depth dimensions');
 if(row.mesh){
  native.fullMesh=true;
  Object.assign(native,meshRaster(native,row.mesh));
 }else{
  native.tags=new Uint8Array(length);native.depth=new Int16Array(length);
 }
 for(let i=0,k=0;i<length;i++,k+=4){
  const alpha=native.image.data[k+3],tag=q.data[k+2],depth=q.data[k]*256+q.data[k+1]-32768;
  if(Boolean(alpha)!==Boolean(tag))throw Error('V14.65 support coverage '+row.id);
  if(row.mesh){
   if(tag!==native.tags[i]||tag&&Math.abs(depth/64-native.depth[i])>.009)throw Error('V14.65 corner pose:'+row.id+' '+i);
  }else{
   native.tags[i]=tag;native.depth[i]=depth;
  }
 }
 native.rim=standardSurface(row.id+'-rim',row.rim,row.rimOffset);
 native.contact=standardSurface(row.id+'-contact',row.contact,row.contactOffset);
 if(row.topSupport)native.topSupport=standardSurface(row.id+'-top-support',row.topSupport,row.topSupportOffset);
 standardPieces[row.id]=native;
}
for(const row of pilotSpec.pieces)if(row.partial)standardPieces[row.id].partial=standardPieces[row.partial];
for(const [k,ids] of Object.entries(pilotSpec.families))std.families[k]=ids.map(id=>standardPieces[id]);
for(const [k,run] of Object.entries(pilotSpec.runs))std.runs[k]={...run,slots:run.slots.map(id=>standardPieces[id])};
for(const [k,list] of Object.entries(pilotSpec.scatter))std.scatter[k]=list.map(row=>surface({...row,id:'v1465-scree-'+k+'-'+row.id}));
bank.standard=std;
bank.relief=buildRelief(reliefSpec,image,surface);
bank.pilot=createStandardScatter(std,globalThis.frontierPilotSeed??spec.seed);
const base=authoredGround(spec.ground,images,Object.fromEntries(Object.entries(spec.rock).map(([level,id])=>[level,image(id)])));
const boulderColors=spec.boulders.map(row=>row.map(image)),rockProfiles={axisA:image(spec.rockRelief.axisA),axisB:image(spec.rockRelief.axisB)},rockfield=image(spec.rockfield);
const plans=new WeakMap();
function projection(map){
 let current=plans.get(map);
 if(!current||map.terrainVersion!==current.version){
  const ground=fiveGround(map,deferBase83(map),fiveInput.pictures,fiveInput.metadata,fiveInput.seed);
  current={version:map.terrainVersion,ground,terrain:createProjection(map,bank,ground),
   rock:{apply:r=>r,signature:()=>""}};
  plans.set(map,current);
 }
 return current;
}
export function renderFrontierTerrain(map,origin,options){
 const {terrain,rock}=projection(map);
 return rock.apply(terrain.render(terrain.plan(origin),options?.inspect),origin,options);
}
export function frontierChunks(map,origins){
 const {terrain,rock}=projection(map),chunks=new Map();
 for(const origin of origins){
  const chunk=terrain.plan(origin);
  chunk.signature+='\n'+rock.signature(origin);
  chunks.set(origin.join(','),chunk);
 }
 return {chunks,render:chunk=>rock.apply(terrain.render(chunk),chunk.origin,{chunk:true})};
}


function deferBase83(map){
 let v;
 function get(){return v??=base(map)}
 function read(id,p){return get()(id,p)}
 read.dependency=(id,p)=>get().dependency(id,p);
 return read
}

export function frontierContactMaterial(map,id,x,y,z){return projection(map).ground.contactMaterial(x,y+z,z,id);}

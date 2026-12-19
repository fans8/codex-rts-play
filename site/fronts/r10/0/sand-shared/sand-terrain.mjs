import {normalizeGroups,preview as rampPreview,withPlaced,removing,geometricRuns,rampOptions,rampIsAvailable} from './wide-ramp.mjs';
import {labels,palette,soilSwatch,objects as nativeObjects,normalizeProps,updateObject,checkObjects,drawBodies,drawPreview,occupiedForRamp,visibleBodyCounts,inspectBlend,blocksSolidPoint,blocksSolidSegment as solidSegment} from './catalogue-runtime.mjs';
const W=640,H=480;
let visual;
export function configureVisual(adapter){visual=adapter;}
const skin='sand-sea-graybox-v1';
const sides=[
 {id:'NE',step:[0,-1],ends:[0,1],opposite:[3,2],shade:10},
 {id:'SE',step:[1,0],ends:[1,2],opposite:[0,3],shade:8},
 {id:'SW',step:[0,1],ends:[2,3],opposite:[1,0],shade:-15},
 {id:'NW',step:[-1,0],ends:[3,0],opposite:[2,1],shade:3},
];
const corners=[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]];
const cornerDirections=[[3,0],[0,1],[1,2],[2,3]];
const gradeOrder=[1,2,3,0];
const soils=[[157,132,93],[137,116,86],[173,153,116]];
export const points=(a,b,z=0)=>[32+32*(a-b),16+16*(a+b),z];
const screen=([x,y,z])=>[x,y-z];
const iso=(col,row)=>[col+Math.ceil(row/2),Math.floor(row/2)-col];
const indexAt=(map,a,b)=>{
 const row=a+b,col=a-Math.ceil(row/2);
 return row>=0&&row<map.height&&col>=0&&col<map.width?row*map.width+col:-1;
};
const toAB=(map,id)=>iso(id%map.width,Math.floor(id/map.width));
const solidZ=tile=>(tile?.elevation??0)*8;
const grades=tile=>tile?.grade?gradeOrder.map(i=>tile.grade[i]):Array(4).fill(solidZ(tile));
const areaBounds=vertices=>{
 const p=vertices.map(screen);
 return [Math.min(...p.map(q=>q[0])),Math.min(...p.map(q=>q[1])),Math.max(...p.map(q=>q[0])),Math.max(...p.map(q=>q[1]))];
};
export const enabled=map=>map.terrainTheme?.skin===skin;
export function containsGround(map,x,y){
 const u=(x-32)/64,v=(y-16)/32,a=u+v,b=v-u;
 // A shared edge or vertex can belong to more than one native diamond.
 const tolerance=1e-10;
 for(let aa=Math.ceil(a-.5-tolerance);aa<=Math.floor(a+.5+tolerance);aa++)
  for(let bb=Math.ceil(b-.5-tolerance);bb<=Math.floor(b+.5+tolerance);bb++)
   if(indexAt(map,aa,bb)>=0)return true;
 return false;
}

function rawCell(map,id){
 const cell=map.tiles[id], [a,b]=toAB(map,id), height=grades(cell);
 const vertices=corners.map(([da,db],i)=>points(a+da,b+db,height[i]));
 const roof=height.some(z=>z>0),grade=!!cell.grade;
 const base=grade?[103,109,106]:roof?[91,106,111]:soils[cell.soil??0]??soils[0];
 const primitives=[{vertices,part:roof||grade?2:1,owner:id,base,role:grade?'grade':roof?'roof':'plane',rank:1}];
 const drops={};
 for(const [i,side] of sides.entries()){
  const next=indexAt(map,a+side.step[0],b+side.step[1]),near=grades(map.tiles[next]);
  const low=side.opposite.map(j=>near[j]),top=side.ends.map(j=>vertices[j]);
  if(top.every((p,j)=>p[2]<=low[j]))continue;
  const edgeLow=top.map(([x,y,z],j)=>[x,y,Math.min(z,low[j])]);
  const rear=i===0||i===3;
  drops[side.id]={direction:side.id,owner:id,neighbor:next,top:top.map(v=>[...v]),foot:edgeLow,role:rear?'rear-lip':'front-wall'};
  if(!rear){
   const base=[91+side.shade,99+side.shade,101+side.shade];
   primitives.push({vertices:[...top,...edgeLow.toReversed()],part:3,owner:id,base,role:'wall',rank:2});
  }
  // The industrial shoulder supplies the complete edge on a registered
  // grade. The flat-platform guide is not a valid slope occluder.
  if(grade)continue;
  // Top lip is a flat strip within the owning tile, including on rear edges.
  const center=points(a,b,height.reduce((x,y)=>x+y,0)/4);
  const inward=top.map(p=>p.map((v,j)=>v+(center[j]-v)/13));
  primitives.push({vertices:[...top,...inward.toReversed()],part:4,owner:id,base:rear?[119,132,131]:[156,168,163],role:'lip',rank:3});
 }
 const joints=[];
 for(const [corner,[aSide,bSide]] of cornerDirections.entries()){
  const axis=[sides[aSide],sides[bSide]];
  const same=axis.map(({step})=>{const n=map.tiles[indexAt(map,a+step[0],b+step[1])];return n&&!n.grade&&solidZ(n)===solidZ(cell);});
  if(grade||!solidZ(cell))continue;
  const diag=map.tiles[indexAt(map,a+axis[0].step[0]+axis[1].step[0],b+axis[0].step[1]+axis[1].step[1])];
  if(!same[0]&&!same[1])joints.push({corner,role:'convex',point:vertices[corner]});
  else if(same.every(Boolean)&&(!diag||solidZ(diag)!==solidZ(cell)))joints.push({corner,role:'concave',point:vertices[corner]});
  else if(same[0]!==same[1])joints.push({corner,role:'end-or-continuation',point:vertices[corner]});
 }
 return {primitives:primitives.map(p=>({...p,box:areaBounds(p.vertices)})),drops,joints};
}
function sameState(a,b){
 return !!a&&a.h===b.h&&a.soil===b.soil&&a.grade===b.grade;
}
const preview=(map,point,selection,occupied,nativePlan)=>rampPreview(map,point,selection,occupiedForRamp(map,occupied),nativePlan);
export const objects=map=>enabled(map)?nativeObjects(map):[];
const blocksSolidSegment=(map,from,to)=>enabled(map)&&solidSegment(map,from,to);
export function themeExtra(value){
 if(value.skin===undefined&&value.props===undefined&&value.rampGroups===undefined)return {};
 if(value.skin!==skin)throw Error('沙海地图主题无效。');
 return {skin,props:normalizeProps(value.props),...normalizeGroups(value)};
}
export function gradeError(map,changes){
 // A point contact never creates a mixed-height wall.
 const affected=new Set(changes.keys());
 for(const id of changes.keys()){
  const [a,b]=toAB(map,id);
  for(const {step} of sides)affected.add(indexAt(map,a+step[0],b+step[1]));
 }
 const get=i=>changes.get(i)??map.tiles[i];
 for(const id of affected){
  const t=get(id);if(!t||t.grade)continue;
  const z=solidZ(t);if(![0,32,64].includes(z))return '沙海高程支持 0、32、64 px。';
  const [a,b]=toAB(map,id);
  if(z&&sides.some(({step})=>{
   const n=get(indexAt(map,a+step[0],b+step[1]));
   return n&&!n.grade&&solidZ(n)>0&&solidZ(n)!==z;
  }))return '32 和 64 px 高台须以低地隔开。';
 }
 if(objects(map).some(p=>p.tiles.some(i=>changes.has(i)&&solidZ(get(i))!==p.z)))return '请先移除受影响的物件，避免悬空。';
 return '';
}
export function checkMap(map){
 if(!enabled(map))return;
 const e=gradeError(map,new Map(map.tiles.map((t,id)=>[id,t])));
 if(e)throw Error(e);
 checkObjects(map);
 if((map.terrainTheme.ramps??[]).some(row=>!rampIsAvailable(row.stamp)))throw Error('这张图含有尚未审核材质的沙海坡向。');
}

const bins=new WeakMap();
const boxesIntersect=([a,b,c,d],[x,y])=>a<x+W&&c>x&&b<y+H&&d>y;
function groupTiles(box){
 const list=[];
 for(let y=Math.floor(box[1]/H)*H;y<box[3];y+=H)
  for(let x=Math.floor(box[0]/W)*W;x<box[2];x+=W)list.push(x+','+y);
 return list;
}
function scene(map){
 let memo=bins.get(map);
 if(memo?.version===map.terrainVersion)return memo;
 if(!memo){memo={cells:new Map(),buckets:new Map(),state:[],version:null};bins.set(map,memo);}
 const states=map.tiles.map(t=>({h:solidZ(t),soil:t.soil??0,grade:t.grade?.join(',')??''}));
 const dirty=new Set();
 for(const [id,now] of states.entries()){
  if(sameState(memo.state[id],now))continue;
  dirty.add(id);const [a,b]=toAB(map,id);
  for(let da=-1;da<=1;da++)for(let db=-1;db<=1;db++){
   const next=indexAt(map,a+da,b+db);if(next>=0)dirty.add(next);
  }
 }
 for(const id of dirty){
  for(const name of memo.cells.get(id)?.keys??[]){const bucket=memo.buckets.get(name);bucket.delete(id);if(!bucket.size)memo.buckets.delete(name);}
  const source=rawCell(map,id),keys=[...new Set(source.primitives.flatMap(p=>groupTiles(p.box)))];
  memo.cells.set(id,{...source,keys});
  for(const name of keys){if(!memo.buckets.has(name))memo.buckets.set(name,new Set());memo.buckets.get(name).add(id);}
 }
 Object.assign(memo,{state:states,version:map.terrainVersion,lastRebuilt:dirty.size});
 return memo;
}
function plan(map,origin,landscape=visual){
 const s=scene(map),ids=[...(s.buckets.get(origin.join(','))??[])].sort((a,b)=>a-b);
 const primitives=ids.flatMap(id=>s.cells.get(id).primitives.filter(p=>boxesIntersect(p.box,origin)));
 if(landscape===null)return {origin,primitives};
 const signature=JSON.stringify(primitives.map(p=>[p.owner,p.part,p.vertices,p.base]))+(landscape?.signature(map,origin)??'');
 return {origin,primitives,signature};
}
const counters=new WeakMap();
export function probe(map){
 const s=scene(map);
 return {rebuilt:s.lastRebuilt,currentRenderCount:counters.get(map)??0,edges:[...s.cells.values()].flatMap(c=>Object.values(c.drops)),joints:[...s.cells.entries()].flatMap(([owner,c])=>c.joints.map(j=>({...j,owner}))),objects:objects(map),bodyCoverage:visibleBodyCounts(map)};
}
function triangle(out,mask,priority,poly,v,origin){
 const [a,b,c]=v.map(p=>[p[0]-origin[0],p[1]-p[2]-origin[1],p[2]]);
 const det=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1]);
 if(Math.abs(det)<1e-8)return;
 const left=Math.max(0,Math.floor(Math.min(a[0],b[0],c[0]))),right=Math.min(W,Math.ceil(Math.max(a[0],b[0],c[0])));
 const top=Math.max(0,Math.floor(Math.min(a[1],b[1],c[1]))),bottom=Math.min(H,Math.ceil(Math.max(a[1],b[1],c[1])));
 for(let y=top;y<bottom;y++)for(let x=left;x<right;x++){
  const dx=x+.5-c[0],dy=y+.5-c[1],u=((b[1]-c[1])*dx+(c[0]-b[0])*dy)/det,q=((c[1]-a[1])*dx+(a[0]-c[0])*dy)/det,t=1-u-q;
  if(Math.min(u,q,t)<-1e-8)continue;
  const i=y*W+x,z=u*a[2]+q*b[2]+t*c[2],depth=Math.fround(origin[1]+y+.5+2*z);
  if(depth<out.depth[i]||depth===out.depth[i]&&poly.rank<priority[i])continue;
  out.depth[i]=depth;out.owners[i]=poly.owner;out.parts[i]=poly.part;priority[i]=poly.rank;
  const X=x+origin[0],Y=y+origin[1],edgeLine=(X&31)<2, floorTone=(((X>>4)^(Y>>4))&1)*2;
  let delta=floorTone;
  if(poly.role==='roof')delta=edgeLine?-12:floorTone;
  if(poly.role==='wall')delta=(edgeLine?-13:0)-Math.max(0,8-z)*1.7+(Math.floor(z)%16<1?11:0);
  if(poly.role==='grade')delta=(X&15)<2?11:floorTone;
  const k=i*4;
  out.data[k]=poly.base[0]+delta;out.data[k+1]=poly.base[1]+delta;out.data[k+2]=poly.base[2]+delta;out.data[k+3]=255;
  mask[k]=poly.part===1?9:poly.part===2?5:1;
 }
}
function raster(chunk){
 const count=W*H,result={data:new Uint8ClampedArray(count*4),depth:new Float32Array(count).fill(-Infinity),owners:new Int32Array(count).fill(-1),parts:new Uint8Array(count)};
 const mask=new Uint8Array(count*4),ranks=new Uint8Array(count);
 for(const p of chunk.primitives){
  const v=p.vertices;
  triangle(result,mask,ranks,p,[v[0],v[1],v[2]],chunk.origin);
  triangle(result,mask,ranks,p,[v[0],v[2],v[3]],chunk.origin);
 }
 return {result,mask};
}
export const drawNativeGeometry=(map,origin)=>raster(plan(map,origin,null));
function render(map,chunk){const result=raster(chunk);return visual?visual.paint(result,map,chunk.origin):result;}
export const draw=(map,origin)=>{counters.set(map,(counters.get(map)??0)+1);return render(map,plan(map,origin));};
export function chunks(map,origins){return {chunks:new Map(origins.map(o=>[o.join(','),plan(map,o)])),render:chunk=>render(map,chunk)};}
export function createChunkPlanner(){
 // A worker's map packets are structured clones. The source IDs and cached
 // triangles are world-grid values, so reuse the samples across revisions.
 let previous, cache;
 return (map,origins)=>{
  if(previous!==map&&previous?.width===map.width&&previous.height===map.height&&cache){
   cache.version=null;
   bins.set(map,cache);
  }
  const work=chunks(map,origins);
  cache=bins.get(map);previous=map;
  return work;
 };
}

export function drawObjects(queue,ctx,map,...args){
 if(enabled(map))drawBodies(queue,ctx,map,...args,draw);
}
export const api={enabled,containsGround,labels,palette,soilSwatch,objects,updateObject,themeExtra,preview,withPlaced,removing,geometricRuns,rampOptions,gradeError,checkMap,draw,drawObjects,drawPreview,probe,inspectBlend,blocksSolidPoint,blocksSolidSegment};

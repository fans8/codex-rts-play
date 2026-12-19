// Values are the engine HB directions. Increasing lanes keeps the original
// positive native AB axis on the two directions that share that axis.
export const profiles={
 'north-east-high':{up:[0,-1],across:[1,0],label:'NE'},
 'north-west-high':{up:[-1,0],across:[0,1],label:'NW'},
 'west-high':{up:[0,1],across:[1,0],label:'SW'},
 'east-high':{up:[1,0],across:[0,1],label:'SE'},
};
export const historicalDirection=height=>height===32?'north-east-high':'north-west-high';
let visualProfiles=new Set(['32:north-east-high','64:north-west-high']);
let allowDiagnostic=false;
export function configureRampArtwork(keys,{diagnostic=false}={}){
 visualProfiles=new Set(keys);allowDiagnostic=diagnostic;
}
export const rampIsAvailable=stamp=>allowDiagnostic||visualProfiles.has(stamp.rise+':'+stamp.direction);
export function rampOptions(height){
 return Object.entries(profiles).map(([key,profile])=>({key,label:profile.label,available:allowDiagnostic||visualProfiles.has(height+':'+key)}));
}
const panelsByLabel=new Map([['3',[3]],['5',[5]],['3+3',[3,3]],['3+5',[3,5]],['5+5',[5,5]]]);
const supported=new Set(['3+3','3+5','5+3','5+5']);
export const supportedStamp=s=>s&&s.anchor==='cliff-edge-v1'&&[3,5].includes(s.lanes)&&[32,64].includes(s.rise)&&Object.hasOwn(profiles,s.direction);
function parts(stamp,panels){
 const across=profiles[stamp.direction].across;
 let offset=0;
 return panels.map(lanes=>{
  const p={...stamp,lanes,a:stamp.a+offset*across[0],b:stamp.b+offset*across[1]};
  offset+=lanes;return p;
 });
}
export function preview(map,point,selection,occupied,nativePlan){
 const panels=panelsByLabel.get(selection.composition??'3');
 const direction=Object.hasOwn(profiles,selection.sandDirection)?selection.sandDirection:historicalDirection(selection.rise);
 if(!panels||![32,64].includes(selection.rise))throw Error('Unsupported Sand Sea ramp selection');
 const lanes=panels.reduce((a,b)=>a+b);
 const planned=nativePlan(map,point,{direction,rise:selection.rise,lanes},occupied,'edge');
 const stamps=parts(planned.stamp,panels);
 const error=planned.error||(!allowDiagnostic&&!visualProfiles.has(selection.rise+':'+direction)?'该坡向尚无已审核的沙海图元。':null)||(planned.low!==0?'沙海坡道的下端须为 0 px 地面。':'');
 return {...planned,error,stamps,composition:panels.join('+')};
}
export function withPlaced(theme,preview,nextId,nativeRecord){
 const added=preview.stamps.map((stamp,index)=>nativeRecord(nextId+index,stamp));
 const groups=theme.rampGroups??[];
 return {...theme,ramps:[...theme.ramps,...added],
  ...(added.length>1?{rampGroups:[...groups,added.map(row=>row.id)]}:{}),
 };
}
export function removing(theme,id){
 const group=(theme.rampGroups??[]).find(group=>group.includes(id));
 const ids=new Set(group??[id]), selected=theme.ramps.filter(row=>ids.has(row.id));
 const remaining={...theme,ramps:theme.ramps.filter(row=>!ids.has(row.id))};
 if(group){
  remaining.rampGroups=theme.rampGroups.filter(row=>row!==group);
  if(!remaining.rampGroups.length)delete remaining.rampGroups;
 }
 return {selected,remaining};
}
function assert(condition){if(!condition)throw Error('沙海组合坡道组号、宽度或相接方向无效。');}
export function normalizeGroups(theme){
 const ramps=theme.ramps,groups=theme.rampGroups??[];
 assert(Array.isArray(groups)&&groups.length<=32);
 const used=new Set(),byId=new Map(ramps.map(row=>[row.id,row.stamp]));
 assert(ramps.every(row=>supportedStamp(row.stamp)));
 const normalized=groups.map(group=>{
  assert(Array.isArray(group)&&group.length===2);
  const [left,right]=group.map(id=>{
   assert(Number.isSafeInteger(id)&&byId.has(id)&&!used.has(id));used.add(id);return byId.get(id);
  });
  const label=left.lanes+'+'+right.lanes;
  assert(supported.has(label)&&left.rise===right.rise&&left.direction===right.direction);
  const [da,db]=profiles[left.direction].across;
  assert(left.a+da*left.lanes===right.a&&left.b+db*left.lanes===right.b);
  return [...group];
 });
 return normalized.length?{rampGroups:normalized}:{};
}
export function geometricRuns(theme){
 const byId=new Map((theme.ramps??[]).map(r=>[r.id,r.stamp]));
 const joined=new Set((theme.rampGroups??[]).flat());
 return [...(theme.rampGroups??[]).map(g=>g.map(id=>byId.get(id))),...[...byId.entries()].filter(([id])=>!joined.has(id)).map(([,s])=>[s])]
  .map(segments=>{
   const stamp=segments[0], width=segments.reduce((w,s)=>w+s.lanes,0), {up,across}=profiles[stamp.direction];
   // Native stamp (a,b) is the first low grade cell center. The crest is
   // half a cell outside the last row and across starts at the first lane edge.
   const rows=stamp.rise/16;
   const crest=[stamp.a+up[0]*(rows-.5)-across[0]/2,stamp.b+up[1]*(rows-.5)-across[1]/2];
   return {stamp,width,segments,crest,across,down:up.map(v=>-v),rows};
  });
}

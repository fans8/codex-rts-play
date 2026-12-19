import {normalizeGroups,geometricRuns} from '/codex-rts-play/fronts/r10/0/sand-shared/wide-ramp.mjs';
function iceGroups(theme){
 try{return normalizeGroups(theme)}catch{throw Error('冰原组合坡的编号、成员宽度或接缝位置不正确。')}
}
export const runs=theme=>geometricRuns(theme).map(({stamp,width,segments})=>({stamp:{...stamp,lanes:width},pair:segments.map(q=>q.lanes)}));
import * as propsV3 from "./objects.mjs";
import {readGround,checkGround} from './ground.mjs';
import {readAbyss,checkAbyss} from './brush.mjs';
export const skin = 'icefield-free-brush-private-v1';
export const defaultSeed = 48271;
export const heights = [32, 64];
export const enabled = map => map.terrainTheme?.skin === skin;
export const tileHeight = tile => (tile?.elevation ?? 0) * 8;

export function indexAt(map,a,b) {
 const row = a+b, col = a-Math.ceil(row/2);
 return row>=0&&col>=0&&row<map.height&&col<map.width ? row*map.width+col : -1;
}
export function tileAB(map,index) {
 const row = Math.floor(index/map.width), a = index%map.width+Math.ceil(row/2);
 return [a,row-a];
}
export const project = ([a,b,z=0]) => [32+32*(a-b),16+16*(a+b)-z];

export function themeExtra(theme) {
 if(theme.skin!==skin || theme.layout!=='cliff-stamps-v1' ||
    !Number.isInteger(theme.seed)||theme.seed<0||theme.seed>0xffffffff ||
    !heights.includes(theme.snowPhase)||!Array.isArray(theme.ramps)||theme.ramps.some(r=>!validStamp(r.stamp)) ||
    ['hosts','props'].some(key=>Object.hasOwn(theme,key)))
  throw Error('冰原自由高崖需要已签的雪地、种子与对应宽度的坡口。');
 return {...iceGroups(theme),skin,seed:theme.seed,snowPhase:theme.snowPhase,...readAbyss(theme),...readGround(theme),...propsV3.extra(theme)};
}

const quarters=[[-1,-1],[0,-1],[0,0],[-1,0]];
function cornerError(at,i,j) {
 const corners=quarters.map(([da,db])=>at(i+da,j+db));
 if(new Set(corners).size===3&&(corners[0]===corners[2]||corners[1]===corners[3]))return '三高四线接头缺少合法拼片，请将其中一个高度向外错开一格。';
 for(const height of heights){
  const mask=corners.reduce((n,z,k)=>z>=height?n|1<<k:n,0);
  if(mask===5||mask===10)return '对角接触不能穿角。请填一格共边，或留出完整雪隙。';
 }
 return '';
}
function snowTile(tile) {
 return tile&&[0,...heights].includes(tileHeight(tile)) &&
  !tile.rampDirection && !tile.rampSegment && !tile.surface && tile.type==='dirt' &&
  !tile.soil && !tile.rampStyle && !tile.blocksSight;
}
function lakeTile(tile) {
 return tile?.type==='rock' && tileHeight(tile)===0 &&
  !tile.grade && !tile.isRamp && !tile.rampDirection && !tile.rampSegment &&
  !tile.surface && !tile.soil && !tile.rampStyle && !tile.blocksSight;
}
export function planLake(map,cells,erase) {
 const changes=new Map();
 const chasm=new Set(map.terrainTheme.abyssCells??[]);
 for(const index of cells) {
  if(chasm.has(index))return {changes:new Map(),error:"冰湖不能覆盖深渊。请先用深渊橡皮擦除。"};
  const tile=map.tiles[index];
  if(!lakeTile(tile) && (!snowTile(tile) || tileHeight(tile)!==0 || tile.grade || tile.isRamp))
   return {changes:new Map(),error:'冰湖只可在 0 px 平地绘制或擦除。'};
  const type=erase?'dirt':'rock';
  if(tile.type!==type)changes.set(index,{...tile,type});
 }
 return {changes,error:''};
}
export function gradeError(map,changes) {const objectError=propsV3.changing(map,changes);if(objectError)return objectError;
 const at=(a,b)=>{const k=indexAt(map,a,b);return tileHeight(changes.get(k)??map.tiles[k]);};
 const checked=new Set();
 for(const [index,tile] of changes){
  if(map.tiles[index]?.type==='rock' && tileHeight(tile))return map.terrainTheme.abyssCells?.includes(index)?'请先擦除深渊，再升高地面。':'请先擦除冰湖，再升高地面。';
  if(!lakeTile(tile)&&(!snowTile(tile)||tile.grade||tile.isRamp))return '冰原笔刷只支持 0、32 和 64 px 的雪地高程。';
  const [a,b]=tileAB(map,index);
  for(let i=a;i<=a+1;i++)for(let j=b;j<=b+1;j++){
   const key=i+','+j;
   if(checked.has(key))continue;
   checked.add(key);
   const message=cornerError(at,i,j);
   if(message)return message;
  }
 }
 for(const {stamp} of runs(map.terrainTheme)){const message=rampError(map,stamp,changes);if(message)return message;}
 return '';
}
export function checkMap(map) {
 if(!enabled(map))return;
 themeExtra(map.terrainTheme);propsV3.validate(map);
 checkAbyss(map);checkGround(map);
 const beds=new Set();
 for(const {stamp} of runs(map.terrainTheme)){
  const message=rampError(map,stamp);if(message)throw Error(message);
  for(let r=0;r<stamp.rise/16;r++)for(let j=0;j<stamp.lanes;j++){
   const id=indexAt(map,...stampCell(stamp,r,j));
   if(beds.has(id))throw Error('冰原坡口存在重叠。');
   beds.add(id);
  }
 }
 const at=(a,b)=>tileHeight(map.tiles[indexAt(map,a,b)]);
 for(const [index,tile] of map.tiles.entries()){
  if((!snowTile(tile)&&!lakeTile(tile))||!!tile.grade!==beds.has(index)||!!tile.isRamp!==beds.has(index))
   throw Error('冰原地图包含未签的台阶、坡道或地表。');
  if(tileHeight(tile)){
   const [a,b]=tileAB(map,index);
   for(let i=a;i<=a+1;i++)for(let j=b;j<=b+1;j++){
    const message=cornerError(at,i,j);if(message)throw Error(message);
   }
  }
 }
}

export const directions={
 NE:{engine:'north-east-high',up:[0,-1],across:[1,0],upper:[false,true,true,false]},
 NW:{engine:'north-west-high',up:[-1,0],across:[0,1],upper:[true,true,false,false]},
 SE:{engine:'east-high',up:[1,0],across:[0,1],upper:[false,false,true,true]},
 SW:{engine:'west-high',up:[0,1],across:[1,0],upper:[true,false,false,true]},
};
export const directionFor=stamp=>Object.values(directions).find(x=>x.engine===stamp.direction);
export function stampCell(stamp,row,lane){
 const {up,across}=directionFor(stamp);
 return [stamp.a+up[0]*row+across[0]*lane,stamp.b+up[1]*row+across[1]*lane];
}
export function rampGrade(stamp,row){
 return directionFor(stamp).upper.map(high=>16*(row+Number(high)));
}
export const validStamp=s=>s?.anchor==='cliff-edge-v1'&&[3,5].includes(s.lanes)&&heights.includes(s.rise)&&
 Number.isInteger(s.a)&&Number.isInteger(s.b)&&!!directionFor(s);

// One shared, open, full strip around the entire crest and the
// exact same-height panel directly behind it. The extra edge cells receive
// the signed shoulders. The ramp and its outer banks remain on zero-tier snow.
export function rampError(map,stamp,changes=null,pending=false,issues=null){
 if(stamp.iceInset!==undefined&&(stamp.iceInset!==true||stamp.lanes>5))return '居中坡只能使用单段三格或五格。';if(![3,5,6,8,10].includes(stamp.lanes)||!validStamp({...stamp,lanes:3}))return '冰原支持 32／64 px 四向三、五、六、八、十格直崖坡。';
 const rows=stamp.rise/16;
 let first="";
 const take=(r,j)=>{
  const id=indexAt(map,...stampCell(stamp,r,j));
  return changes?.get(id)??map.tiles[id];
 };
 const low=tileHeight(take(-1,0)),high=low+stamp.rise;
 if(stamp.iceInset&&low!==0)return '居中坡从低地起坡。';if(low!==0&&low!==32||high>64)return '请从 0 或 32 px 台面起坡，坡顶不可超过 64 px。';
 for(let r=-1;r<=rows+1;r++)for(let j=-1;j<=stamp.lanes;j++){
  const t=take(r,j),grade=r>=0&&r<rows&&j>=0&&j<stamp.lanes;
  const expected=r>=rows?high:low;
  let issue;
  if(propsV3.reserved(map,indexAt(map,...stampCell(stamp,r,j))))issue=["decoration","请先移除坡口与肩部点缀"];
  else if(!t)issue=["boundary","坡口或护肩超出地图边界。"];
  else if(!snowTile(t))issue=["terrain","坡口和两侧护肩需要可用雪地。"];
  else if(tileHeight(t)!==expected){
   if(r===rows)issue=["crest","崖沿需要连续"+({3:'五',5:'七',6:'八',8:'十',10:'十二'}[stamp.lanes])+'格 '+high+ " px 高地，坡身两侧各留一格护肩。"];
   else if(r===rows+1)issue=["second-row","崖沿后第二排也需要连续"+({3:'五',5:'七',6:'八',8:'十',10:'十二'}[stamp.lanes])+'格 '+high+ " px 高地。"];
   else issue=["low-support","坡脚、坡床与两侧需要连续的 "+low+" px 低雪地。"];
  }else if(grade&&!pending){
   const wanted=rampGrade(stamp,r).map(z=>z+low);
   if(!t.isRamp||!Array.isArray(t.grade)||t.grade.length!==4||
      wanted.some((z,i)=>t.grade[i]!==z))issue=["grade","冰原坡面与原生四角高程不符。"];
  }else if(t.grade||t.isRamp)issue=["overlap","冰原坡道或坡肩与现有坡面重叠。"];
  if(!issue)continue;
  const [kind,message]=issue;
  if(!issues)return message;
  first||=message;
  issues.push({index:indexAt(map,...stampCell(stamp,r,j)),row:r,lane:j,kind,expected,actual:t?tileHeight(t):null,message});
 }
 return first;
}


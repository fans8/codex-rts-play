// Independent of pointer rate, view origin, chunk selection and art. The
// accepted terrain decoder remains the authority for movement and building.
import {indexAt,tileAB,gradeError} from './topology.mjs';
import {admissible} from './visual.mjs';
export function readAbyss(theme) {
 if(!Object.hasOwn(theme,'abyssCells'))return {};
 const ids=theme.abyssCells;
 if(!Array.isArray(ids)||ids.some((id,i)=>!Number.isSafeInteger(id)||id<0||i&&id<=ids[i-1]))
  throw Error('深渊地格必须按地图顺序保存且不能有重复。');
 return ids.length?{abyssCells:ids.slice()}:{};
}
export function withAbyss(theme,ids){
 const {abyssCells,...preserved}=theme;
 return ids.length?{...preserved,abyssCells:ids}:preserved;
}
export function checkAbyss(map){
 const ids=map.terrainTheme.abyssCells;
 if(!ids?.length)return;
 for(const id of ids)if(map.tiles[id]?.type!=='rock')throw Error('深渊必须与实际禁行格一致。');
 const reason=admissible(ids.map(i=>tileAB(map,i)),map.terrainTheme.seed);
 if(reason)throw Error(reason);
}
export function addPoint(map,chain,index){
 if(index==null){chain.outside=true;return;}
 const to=tileAB(map,index),last=chain.at(-1);
 if(!last){chain.push(to);return;}
 let [a,b]=last;
 const da=to[0]-a,db=to[1]-b;
 // Visit both intersected sections at diagonal crossings. Tie rule is
 // reversible for the same endpoints, including sparse pointer samples.
 while(a!==to[0]||b!==to[1]){
  const p=(Math.abs(a-last[0])*2+1)*Math.abs(db);
  const q=(Math.abs(b-last[1])*2+1)*Math.abs(da);
  if(p<q||p===q&&da>0)a+=Math.sign(da);else b+=Math.sign(db);
  chain.push([a,b]);
 }
}
function target(map,chain,erase,previous,width){
 const cells=new Set();let outside=!!chain.outside;
 const at=(a,b)=>indexAt(map,a,b);
 for(const [a,b] of chain) {
  if(!erase){
   for(let x=a-1;x<a-1+width;x++)for(let y=b-1;y<b-1+width;y++){
    const id=at(x,y); if(id>=0)cells.add(id);else outside=true;
   }
   continue;
  }
  const id=at(a,b);
  if(!previous.has(id))continue;
  const run=(da,db)=>{
   const line=[id];
   for(const sign of [-1,1])for(let d=1;d<=9;d++){
    const near=at(a+sign*d*da,b+sign*d*db);
    if(!previous.has(near))break;
    line.push(near);
   }
   return line;
  };
  const A=run(1,0),B=run(0,1);
  if(A.length===B.length&&A.length>=3&&A.length<=4){
   const square=A.flatMap(i=>B.map(j=>at(tileAB(map,i)[0],tileAB(map,j)[1])));
   if(square.every(k=>previous.has(k))){for(const k of square)cells.add(k);continue;}
  }
  const line=A.length<B.length?A:B;
  // Erase a single section. Over a shoulder or a widened area cut only
  // the current brush span, with the same cursor bias as paint.
  if(line.length<=4)for(const k of line)cells.add(k);
  else{
   const axis=line===A?0:1, sorted=line.map(k=>tileAB(map,k)[axis]).sort((l,r)=>l-r);
   const start=Math.max(sorted[0],Math.min((axis?b:a)-1,sorted.at(-1)+1-width));
   for(let q=start;q<start+width;q++)cells.add(axis?at(a,q):at(q,b));
  }
 }
 return {cells,outside};
}
export function planStroke(map,chain,erase,occupied,verify,width=4){
 if(width!==3&&width!==4)throw Error("请选择 3×3 或 4×4 的深渊笔刷。");
 const prior=new Set(map.terrainTheme.abyssCells??[]);
 const {cells,outside}=target(map,chain,erase,prior,width);
 const changes=new Map(),next=new Set(prior);
 const reject=error=>({cells,changes:new Map(),error,label:''});
 if(outside)return reject('深渊笔触超出地图，请向内移。');
 for(const i of cells){
  const tile=map.tiles[i];
  if(!tile||tile.elevation||tile.grade||tile.isRamp||tile.surface||tile.soil||tile.blocksSight)
   return reject('深渊只允许画在 0 px 平雪地，不能经过高崖或坡口。');
  if(erase){
   if(prior.has(i)){changes.set(i,{...tile,type:'dirt'});next.delete(i);}
  }else if(!prior.has(i)){
   if(tile.type!=='dirt')return reject('此处已有冰湖，请移开深渊笔触。');
   changes.set(i,{...tile,type:'rock'});next.add(i);
  }
 }
 if(!changes.size)return reject(erase?'请指向深渊内要擦除的截面。':'此处已有深渊，可继续拖动。');
 const ids=[...next].sort((a,b)=>a-b);
 const reason=verify(changes,occupied)||gradeError(map,changes)||admissible(ids.map(i=>tileAB(map,i)),map.terrainTheme.seed);
 if(reason)return reject(reason);
 changes.abyssTheme=withAbyss(map.terrainTheme,ids);
 return {cells,changes,error:'',label:(erase?'擦除 ':'绘制 ')+changes.size+' 格 · 共 '+ids.length+' 格深渊'};
}

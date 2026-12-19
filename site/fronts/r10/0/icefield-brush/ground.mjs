// Optional paint layer, separate from tile type and any surface's walk mask.
export const groundTools=Object.freeze({
 'snow-wind':{name:'底雪（擦除）',value:0},
 'snow-packed':{name:'压实雪',value:1},
 'snow-schist':{name:'薄雪冻岩',value:2}
});
export function readGround(theme){
 if(!Object.hasOwn(theme,'iceGround'))return {};
 const s=theme.iceGround;
 if(typeof s!=='string'||!s.length||/[^012]/.test(s))throw Error('冰原地表编号无效。');
 return {iceGround:s};
}
export function checkGround(map){
 const {iceGround}=readGround(map.terrainTheme);
 if(iceGround!==undefined&&iceGround.length!==map.tiles.length)throw Error('冰原地表格数与地图不符。');
}
export function flat(t){
 return t?.type==='dirt' && !(t.elevation||t.isRamp||t.grade||t.rampDirection||t.rampSegment||t.surface||t.soil||t.blocksSight);
}
// Existing ground stays underneath a later cliff, ramp or water edit. Hidden
// paint is neither sampled nor changed by a fill until that cover is removed.
export function planGround(map,ids,key){
 const tool=groundTools[key], prior=map.terrainTheme.iceGround;
 const cells=new Set(),changes=new Map();
 let skip=0;
 for(const i of ids??map.tiles.keys()){
  const tile=map.tiles[i];
  if(!flat(tile)&&!plateau(tile,(tile?.elevation??0)*8)){skip++;continue;}
  cells.add(i);
  if((prior?prior.charCodeAt(i)-48:0)!==tool.value)changes.set(i,tile);
 }
 if(changes.size){
  const values=prior?prior.split(''):Array(map.tiles.length).fill('0');
  for(const i of changes.keys())values[i]=String(tool.value);
  const {iceGround,...base}=map.terrainTheme;
  const field=values.join('');
  changes.groundTheme=/[12]/.test(field)?{...base,iceGround:field}:base;
  changes.groundValue=tool.value;
 }
 return {changes,cells,skip,label:tool.name+' · '+changes.size+' 格将改变'+(skip?'，跳过 '+skip+' 格':''),
  error:cells.size?'':'请在 0、32 或 64 px 平雪面绘制，避开坡道、冰湖和深渊。'};
}
export function groundModel(map){
 const code=map.terrainTheme.iceGround;
 if(!code||!/[12]/.test(code))return null;
 const grid=Int8Array.from(map.tiles,(tile,i)=>flat(tile)?code.charCodeAt(i)-48:-1);
 const {width,height}=map;
 function cellAt(a,b){
  const row=a+b,col=a-Math.ceil(row/2);
  if(row<0||row>=height||col<0||col>=width)return -2;
  return grid[row*width+col];
 }
 return {grid,cellAt,seed:map.terrainTheme.seed};
}
const W=640,H=480;
// Enclose the inverse screen rectangle, including both signed AB axes,
// the cell half-width and the blend kernel's two-cell neighborhood.
export function groundKey(model,[ox,oy]){
 if(!model)return null;
 const a=(ox-32)/64+(oy-16)/32,b=(oy-16)/32-(ox-32)/64;
 let nonzero=false,key='';
 for(let j=Math.floor(b-W/64)-3;j<=Math.ceil(b+H/32)+3;j++){
  for(let i=Math.floor(a)-3;i<=Math.ceil(a+W/64+H/32)+3;i++){
   const id=model.cellAt(i,j);if(id>0)nonzero=true;
   key+=String.fromCharCode(50+id);
  }
 }
 return nonzero?['ice-ground-v1',model.seed,key]:null;
}
export function receiveGround(model,result,origin,atlas,paintGround){
 const {seed,cellAt,grid}=model,{data,depth,parts,owners}=result,[ox,oy]=origin;
 function protectedAt(wx,wy){
  const i=(wy-oy)*W+wx-ox;
  return parts[i]!==1||depth[i]!==wy+.5||!(grid[owners[i]]>=0)||!data[i*4+3];
 }
 return paintGround({data,width:W,height:H,origin,seed,atlas,cellAt,protectedAt});
}

// Keep each height's blend kernel separate. The approved brush receives
// projected world Y, while pixel tests use the original receiver and depth.
export function surfaceLayers(map){
 const codes=map.terrainTheme.iceGround
 if(!codes||!/[12]/.test(codes))return []
 const layers=[]
 for(const z of [32,64]){
  const field=Array.from(map.tiles,(t,i)=>plateau(t,z)?codes[i]:'0').join('')
  if(!/[12]/.test(field))continue
  const grid=Int8Array.from(map.tiles,(t,i)=>plateau(t,z)?Number(field[i]):-1)
  const cellAt=(a,b)=>{
   const row=a+b,col=a-Math.ceil(row/2)
   return row<0||row>=map.height||col<0||col>=map.width?-2:grid[row*map.width+col]
  }
  layers.push({z,grid,cellAt,seed:map.terrainTheme.seed})
 }
 return layers
}
export function plateau(t,z){
 return t?.type==='dirt'&&[32,64].includes(z)&&t.elevation*8===z&&
 !(t.grade||t.isRamp||t.rampDirection||t.rampSegment||t.surface||t.soil||t.blocksSight||t.obstacle)
}
export function upperKey(layers,[x,y]){
 return layers.map(q=>groundKey(q,[x,y+q.z]))
}
export function paintUpper(layers,result,[x,y],atlas,paintGround){
 const {parts,data,owners,depth}=result
 for(const layer of layers){
  const {seed,z,cellAt,grid}=layer,origin=[x,y+z]
  if(!groundKey(layer,origin))continue
  const protectedAt=(wx,wy)=>{
   const i=(wy-origin[1])*W+wx-x
   if(parts[i]!==2||depth[i]!==wy+z+.5||!(grid[owners[i]]>=0)||data[4*i+3]!==255)return true
   const u=(wx+.5-32)/64,v=(wy+.5-16)/32
   const a=Math.round(v+u),b=Math.round(v-u)
   return cellAt(a,b)<0
  }
  paintGround({data,width:W,height:H,origin,seed,atlas,cellAt,protectedAt})
 }
}

const directions=[[-1,0,1],[0,-1,2],[1,0,4],[0,1,8]];
const key=(a,b,elevation)=>a+','+b+','+elevation;

export function prepareRockfield(sites,image){
  if(!image)return null;
  const index=new Map(sites.map(site=>[key(site.a,site.b,site.elevation),site]));
  const members=new Map();
  // A three-by-three square in the two diamond axes is a genuine wide patch.
  // Every eligible extension must still have thickness on a real shared edge.
  for(const {a,b,elevation} of sites){
    const square=[];
    for(let y=-1;y<=1;y++)for(let x=-1;x<=1;x++){
      const site=index.get(key(a+x,b+y,elevation));
      if(site)square.push(site);
    }
    if(square.length!==9)continue;
    for(const site of square)members.set(site.id,site);
  }
  const core=new Set(members.keys());
  for(const {id,a,b,elevation} of sites){
    if(core.has(id))continue;
    extension:
    for(const dx of [-1,0])for(const dy of [-1,0]){
      const block=[[0,0],[1,0],[0,1],[1,1]].map(([x,y])=>index.get(key(a+dx+x,b+dy+y,elevation)));
      if(block.every(Boolean)&&block.filter(site=>core.has(site.id)).length>=2){
        members.set(id,{id,a,b,elevation});break extension;
      }
    }
  }
  const resolved=new Map();
  for(const {id,a,b,elevation} of members.values()){
    let edges=0;
    for(const [da,db,bit] of directions){
      const other=index.get(key(a+da,b+db,elevation));
      if(other&&members.has(other.id))edges|=bit;
    }
    resolved.set(id,{edges});
  }
  return {sites:resolved,image};
}

const axisScale=32/Math.sqrt(1.25);
function wrap(n,period){return (n%period+period)%period;}

export function applyRockfield(rgb,offset,x,y,u,v,elevation,site,image){
  // The inset only follows the actual edge of the pack. Internal cell borders
  // have no sampling or lighting restart, including at renderer chunk edges.
  const a=(u-32)/64+(v-16)/32,b=(v-16)/32-(u-32)/64;
  const sides=[.5+a,.5+b,.5-a,.5-b];
  let weight=1;
  for(let i=0;i<sides.length;i++){
    if(site.edges&(1<<i))continue;
    const t=Math.max(0,Math.min(1,(sides[i]*axisScale-1)/9));
    weight=Math.min(weight,t*t*(3-2*t));
  }
  if(!weight)return 0;
  const sx=wrap(Math.floor(x)+67,image.width);
  const sy=wrap(Math.floor(y+elevation)+139,image.height);
  const texel=(sy*image.width+sx)*4;
  for(let c=0;c<3;c++)rgb[offset+c]+=weight*(image.data[texel+c]-rgb[offset+c]);
  return Math.round(weight*255);
}

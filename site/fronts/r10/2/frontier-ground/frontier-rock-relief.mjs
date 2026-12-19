const unit=1/Math.sqrt(5);
const axes=[
  {id:'axisA',da:1,db:0,tx:2*unit,ty:unit,nx:-unit,ny:2*unit},
  {id:'axisB',da:0,db:1,tx:-2*unit,ty:unit,nx:unit,ny:2*unit},
];
const step=Math.hypot(32,16);
const minimumRun=5,fadeLength=26,phasePeriod=512;
const edges=[[-1,0,1],[0,-1,2],[1,0,4],[0,1,8]];
const radius=32;
const smooth=value=>{
  const clamped=Math.max(0,Math.min(1,value));
  return clamped*clamped*(3-2*clamped);
};
const modulo=(n,period)=>((n%period)+period)%period;

export function prepareRockRelief(sites,profiles){
  const key=(a,b)=>a+','+b;
  const byCoordinate=new Map(sites.map(site=>[key(site.a,site.b),site]));
  const center=(site,ax,ay)=>(site.left+32)*ax+(site.top+16)*ay;
  const ownRails=new Map(),rails=[];
  function repeatOn(site,axis,step){
    const adjacent=byCoordinate.get(key(site.a+step*axis.da,site.b+step*axis.db));
    return adjacent?.elevation===site.elevation?adjacent:undefined;
  }
  for(const axis of axes){
    for(const first of sites){
      if(repeatOn(first,axis,-1))continue;
      const members=[];
      for(let cursor=first;cursor;cursor=repeatOn(cursor,axis,1))members.push(cursor);
      if(members.length<minimumRun)continue;
      const {tx,ty,nx,ny}=axis,cross=axis.da?first.b:first.a;
      const rail={axis:axis.id,members:members.map(site=>site.id),tx,ty,nx,ny,
        v:center(first,nx,ny),start:center(first,tx,ty)-step/2,end:center(members.at(-1),tx,ty)+step/2,
        phase:(Math.imul(cross,0x6b89d)^Math.imul(first.elevation,0x2d31)^(axis.da?0x394:0x51a))&(phasePeriod-1),
        elevation:first.elevation};
      rails.push(rail);
      for(const site of members){
        const list=ownRails.get(site.id);
        if(list)list.push(rail);
        else ownRails.set(site.id,[rail]);
      }
    }
  }
  const locals=new Map();
  for(const site of sites){
    const own=ownRails.get(site.id);
    if(!own)continue;
    // At a junction the perpendicular rail has the same reach in both
    // cells. It contributes only to receivers already on a long run.
    const vicinity=new Set(own);
    for(const neighbor of site.sharedRock)
      for(const rail of ownRails.get(neighbor)??[])vicinity.add(rail);
    const visible=[...vicinity].filter(rail=>{
      const c=center(site,rail.tx,rail.ty);
      return c+radius>rail.start&&c-radius<rail.end;
    });
    visible.sort((l,r)=>l.axis.localeCompare(r.axis)||l.v-r.v||l.start-r.start);
    const signature=visible.map(rail=>{
      const c=center(site,rail.tx,rail.ty);
      return [rail.axis,rail.v,rail.phase,rail.start+fadeLength>c-radius?rail.start:null,
        rail.end-fadeLength<c+radius?rail.end:null];
    });
    let continuedEdges=0;
    for(const [da,db,bit] of edges){
      const peer=byCoordinate.get(key(site.a+da,site.b+db));
      if(peer?.elevation===site.elevation&&ownRails.get(peer.id)?.some(rail=>own.includes(rail)))
        continuedEdges|=bit;
    }
    if(visible.length)locals.set(site.id,{visible,signature:[continuedEdges,signature],continuedEdges});
  }
  return {rails,locals,profiles};
}

export function addRockRelief(data,offset,x,y,u,v,alpha,receiver,profiles){
  const {continuedEdges,visible:support}=receiver;
  // Keep parent edge colors on uncovered edges. A real shared edge with the
  // same long rail evaluates the same world-space field on both sides.
  let edgeDistance=Infinity;
  if(!(continuedEdges&1))edgeDistance=Math.min(edgeDistance,(u+2*v-32)*unit);
  if(!(continuedEdges&2))edgeDistance=Math.min(edgeDistance,(-u+2*v+32)*unit);
  if(!(continuedEdges&4))edgeDistance=Math.min(edgeDistance,(-u-2*v+96)*unit);
  if(!(continuedEdges&8))edgeDistance=Math.min(edgeDistance,(u-2*v+32)*unit);
  const exterior=smooth((edgeDistance-1.01)/2.6)*alpha;
  if(!exterior)return false;
  let weightSum=0,red=0,green=0,blue=0;
  for(const rail of support){
    const u=x*rail.tx+y*rail.ty;
    const v=x*rail.nx+y*rail.ny-rail.v;
    if(Math.abs(v)>=24||u<=rail.start||u>=rail.end)continue;
    const weight=smooth((u-rail.start)/fadeLength)*smooth((rail.end-u)/fadeLength)*
                 (1-smooth((Math.abs(v)-12)/12));
    if(!weight)continue;
    const image=profiles[rail.axis].data,s=modulo(u+rail.phase,phasePeriod),t=v+24;
    const u0=Math.floor(s),v0=Math.floor(t),dx=s-u0,dy=t-v0,u1=(u0+1)%phasePeriod;
    const p00=(v0*phasePeriod+u0)*4,p01=(v0*phasePeriod+u1)*4;
    const p10=p00+phasePeriod*4,p11=p01+phasePeriod*4;
    const left=(1-dx)*weight,right=dx*weight,up=1-dy,down=dy;
    red+=(image[p00]*left+image[p01]*right)*up+(image[p10]*left+image[p11]*right)*down-128*weight;
    green+=(image[p00+1]*left+image[p01+1]*right)*up+(image[p10+1]*left+image[p11+1]*right)*down-128*weight;
    blue+=(image[p00+2]*left+image[p01+2]*right)*up+(image[p10+2]*left+image[p11+2]*right)*down-128*weight;
    weightSum+=weight;
  }
  if(!weightSum)return false;
  const gain=exterior/Math.max(1,weightSum);
  const r=data[offset],g=data[offset+1],b=data[offset+2];
  data[offset]=r+gain*red;data[offset+1]=g+gain*green;data[offset+2]=b+gain*blue;
  return r!==data[offset]||g!==data[offset+1]||b!==data[offset+2];
}

// Preserves the authored R7/R10 corner order and lattice phase at real same-height joins.
const center = (a,b) => [32*(a-b)+32,16*(a+b)+16];
const groupFor = types => {
  const set = new Set(types);
  if (set.size === 3) return 'junction/'+types.map(t=>t[0]).join('');
  const first = set.has('rock') ? 'rock' : 'grass';
  const second = first==='rock' && !set.has('dirt') ? 'grass' : 'dirt';
  const mask = types.reduce((value,t,i)=>value+(t===first ? 1<<i : 0),0);
  return first+'-'+second+'/'+mask;
};
const nativeGroup = { rock:'rock-dirt/15', grass:'grass-dirt/15', dirt:'grass-dirt/0' };
const seed = (a,b) => (Math.imul(a,73856093)^Math.imul(b,19349663))>>>0;
export function sampleSurfaceTile(image,x,y) {
  const modulo=(n,size)=>(n%size+size)%size;
  const x0=Math.floor(x),y0=Math.floor(y),dx=x-x0,dy=y-y0;
  const offset=(a,b)=>(modulo(b,image.height)*image.width+modulo(a,image.width))*4;
  const a=offset(x0,y0),b=offset(x0+1,y0),c=offset(x0,y0+1),d=offset(x0+1,y0+1),p=image.data;
  return [0,1,2].map(i=>(p[a+i]*(1-dx)+p[b+i]*dx)*(1-dy)+(p[c+i]*(1-dx)+p[d+i]*dx)*dy);
}
const mix=(a,b,strength)=>a.map((v,i)=>v+(b[i]-v)*strength);
const rockCurve=value=>{
  const f=Math.max(0,Math.min(1,(value-.2)/.6));return f*f*(3-2*f);
};

export function authoredGround(sections, images, paintedRock) {
  const atlases=Object.fromEntries(Object.entries(sections).map(([level,section])=>{
    const image=images.get(section.route);
    const groups=new Map();
    for(const [key,sprite] of Object.entries(section.sprites)){
      const group=key.split('/').slice(2,-1).join('/');
      const slots=groups.get(group)??[];
      slots[sprite.variant]=sprite.crops['1'];
      groups.set(group,slots);
    }
    if(!image||image.width!==section.size[0]||image.height!==section.size[1])throw Error('Author atlas dimensions '+level);
    return [level,{image,groups}];
  }));
  const build=(level,kind,a,b,shift)=>{
    const {image,groups}=atlases[level], slots=groups.get(kind);
    if(!slots?.length)throw Error('Missing authored ground join '+level+'/'+kind);
    const rect=slots[seed(a,b)%slots.length], [x,y]=center(a+shift,b+shift);
    return {image,rect,x,y};
  };
  function sample(sprite,x,y,base) {
    const {image,rect}=sprite;
    let dx=x-sprite.x,dy=y-sprite.y;
    if(!base){
      // An authored diamond can overhang its logical projection at a shaped crown.
      const ratio=Math.abs(dx)/32+Math.abs(dy)/16;
      if(ratio>.94){dx*=.94/ratio;dy*=.94/ratio;}
    }
    const u=Math.floor(dx+32),v=Math.floor(dy+16);
    if(u<0||u>=64||v<0||v>=32)return base;
    const i=((rect[1]+v)*image.width+rect[0]+u)*4, d=image.data;
    if(!base)return [d[i],d[i+1],d[i+2]];
    const a=d[i+3]/255;
    return a===0?base:a===1?[d[i],d[i+1],d[i+2]]:[0,1,2].map(c=>base[c]+(d[i+c]-base[c])*a);
  }
  return (map,halo)=>{
    const base=new Map(), joins=new Map();
    const slot=(a,b)=>{
      const row=a+b,x=a-Math.ceil(row/2);
      if(x>=0&&x<map.width&&row>=0&&row<map.height)return map.tiles[row*map.width+x];
      const ext=halo?.atStorage(x,row);
      return ext&&{type:ext.type,elevation:ext.height/8};
    };
    const flat=t=>t&&!t.grade&&!t.isRamp&&!t.rampDirection&&!t.rampSegment&&nativeGroup[t.type];
    function place(id,t,a,b){
      if(!flat(t))return;
      const z=t.elevation??0,level=z?'high':'low';
      const image=t.type==='rock'?paintedRock?.[level]:undefined;
      const under=build(level,image?nativeGroup.dirt:nativeGroup[t.type],a,b,0);
      base.set(id,{...under,level,elevation:z,rock:image});
      const corners=[t,slot(a+1,b),slot(a+1,b+1),slot(a,b+1)];
      if(corners.some(c=>!flat(c)||(c.elevation??0)!==z)||corners.every(c=>c.type===t.type))return;
      let types=corners.map(c=>c.type),rock;
      if(paintedRock?.[level]&&types.includes('rock')){
        rock=types.map(kind=>Number(kind==='rock'));
        const original=types;
        // Keep the original Dirt/Grass pair as the substrate. The new rock
        // art contributes only the matching corner weights at this height.
        types=original.map((type,i)=>{
          if(type!=='rock')return type;
          return [1,3,2].map(d=>original[(i+d)%4]).find(q=>q!=='rock');
        });
      }
      joins.set(a+','+b,{...build(level,types.every(k=>k===types[0])?nativeGroup[types[0]]:groupFor(types),a,b,.5),elevation:z,rock});
    }
    for(const [id,t] of map.tiles.entries()){
      const row=Math.floor(id/map.width),a=id%map.width+Math.ceil(row/2);
      place(id,t,a,row-a);
    }
    for(const c of halo?.cells??[])place(c.id,{type:c.type,elevation:c.height/8},c.a,c.b);
    function read(id,[x,y]){
      const pure=base.get(id);
      if(!pure)return undefined;
      const a0=((x-32)/32+(y-16)/16)/2,b0=((y-16)/16-(x-32)/32)/2;
      const a=Math.floor(a0),b=Math.floor(b0);
      const join=joins.get(a+','+b), original=sample(pure,x,y);
      if(join?.elevation===pure.elevation){
        const ground=sample(join,x,y,original);
        if(!join.rock)return ground;
        const [nw,ne,se,sw]=join.rock,u=a0-a,v=b0-b;
        const weight=rockCurve((nw*(1-u)+ne*u)*(1-v)+(sw*(1-u)+se*u)*v);
        return weight===0?ground:mix(ground,sampleSurfaceTile(paintedRock[pure.level],x,y),weight);
      }
      return pure.rock?sampleSurfaceTile(pure.rock,x,y):original;
    }
    read.dependency=(id,vertices)=>{
      const pure=base.get(id);
      if(!pure)return null;
      const aa=vertices.map(([x,y])=>((x-32)/32+(y-16)/16)/2);
      const bb=vertices.map(([x,y])=>((y-16)/16-(x-32)/32)/2);
      const min=axis=>Math.floor(Math.min(...axis)-1e-6);
      const max=axis=>Math.floor(Math.max(...axis)+1e-6);
      const selected=[];
      for(let a=min(aa);a<=max(aa);a++)
        for(let b=min(bb);b<=max(bb);b++){
          const join=joins.get(a+','+b);
          if(join?.elevation===pure.elevation)selected.push([a,b,join.rect,join.rock]);
        }
      return [id,pure.elevation,pure.rect,Boolean(pure.rock),selected];
    };
    const greens=new Map();
    read.highSamples=(a,b,x,y)=>{
     const key=a*16384+b;
     if(!greens.has(key))greens.set(key,build('high',nativeGroup.grass,a,b,0));
     return [sample(greens.get(key),x,y),sampleSurfaceTile(paintedRock.high,x,y)];
    };
    return read;
  };
}

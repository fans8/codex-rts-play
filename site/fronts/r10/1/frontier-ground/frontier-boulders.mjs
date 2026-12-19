import {addRockRelief,prepareRockRelief} from './frontier-rock-relief.mjs';
import {prepareRockfield,applyRockfield} from './frontier-rockfield.mjs';

const tileWidth=64, tileHeight=32;
const chunkWidth=640, chunkHeight=480;
const diamondSides=[[-1,0,1],[0,-1,2],[1,0,4],[0,1,8]];
function boulderPhase(mask,a,b){
  // Keep the parent's isolated crest assignment so each isolated stone
  // uses the matching alpha and contact shading.
  if(mask===0)return ((a+3*b)%4+4)%4;
  // Real diamond axes and the local edge mask give a stable world seed.
  // Adding or removing a distant stone cannot reseed the connected group.
  let key=Math.imul(a,0x9e3779b1)^Math.imul(b,0x85ebca77)^Math.imul(mask,0xc2b2ae3d)^0x31f45a9b;
  key=Math.imul(key^(key>>>16),0x7feb352d);
  key=Math.imul(key^(key>>>15),0x846ca68b);
  return (key^(key>>>16))>>>29;
}

function axes(x,y){
  const a=x+Math.ceil(y/2);
  return [a,y-a];
}

function connectedRock(map,a,b,elevation){
  const y=a+b, x=a-Math.ceil(y/2);
  if(x<0||x>=map.width||y<0||y>=map.height)return null;
  const id=y*map.width+x,tile=map.tiles[id];
  return isPaintedObstacle(tile)&&(tile.elevation??0)*8===elevation?id:null;
}

function isPaintedObstacle(tile){
  return tile?.type==='rock'&&(tile.elevation??0)===4&&!tile.surface&&!tile.grade&&!tile.isRamp&&!tile.rampDirection&&!tile.rampSegment;
}

export function prepareBoulders(map,phases,profiles,rockfield){
  const sites=[], byChunk=new Map();
  for(const [id,tile] of map.tiles.entries()){
    if(!isPaintedObstacle(tile))continue;
    const y=Math.floor(id/map.width),x=id%map.width,[a,b]=axes(x,y);
    const elevation=(tile.elevation??0)*8;
    let mask=0;
    const sharedRock=[];
    for(const [da,db,bit] of diamondSides){
      const neighbor=connectedRock(map,a+da,b+db,elevation);
      if(neighbor===null)continue;
      mask|=bit;
      sharedRock.push(neighbor);
    }
    // Use the world-local phase for this mask, independent of traversal order.
    const phase=boulderPhase(mask,a,b);
    const image=phases[phase][mask];
    const left=64*x+32*(y%2),top=16*y-elevation;
    const site={id,a,b,elevation,left,top,mask,phase,image,sharedRock};
    sites.push(site);
    for(let cy=Math.floor(top/chunkHeight);cy<=Math.floor((top+tileHeight-1)/chunkHeight);cy++)
      for(let cx=Math.floor(left/chunkWidth);cx<=Math.floor((left+tileWidth-1)/chunkWidth);cx++){
        const key=(cx*chunkWidth)+','+(cy*chunkHeight);
        const list=byChunk.get(key);
        if(list)list.push(site);
        else byChunk.set(key,[site]);
      }
  }
  const relief=prepareRockRelief(sites,profiles);
  const field=prepareRockfield(sites,rockfield);
  const listAt=origin=>byChunk.get(origin.join(','))??[];
  // A seam change can repaint the Rock across a chunk boundary even when its
  // own logical tile and mesh do not change. Bind the resolved per-site variant.
  const signature=origin=>JSON.stringify(listAt(origin).map(({id,mask,phase,elevation})=>[id,mask,phase,elevation,relief.locals.get(id)?.signature??null,field?.sites.get(id)?.edges??null]));
  function apply(frame,origin,{chunk=false,inspect=false}={}){
    const [ox,oy]=origin,{result,mask:material}=frame;
    const {parts,owners,depth,data}=result;
    const applied=inspect?new Uint8Array(parts.length):null;
    const marked=inspect?new Uint8Array(parts.length):null;
    const fieldMask=inspect?new Uint8Array(parts.length):null;
    const visible=chunk?listAt(origin):sites;
    for(const {id,elevation,left,top,image,sharedRock} of visible){
      const receiver=relief.locals.get(id);
      const fieldSite=field?.sites.get(id);
      const x0=Math.max(0,Math.floor(left-ox)),x1=Math.min(chunkWidth,Math.ceil(left+tileWidth-ox));
      const y0=Math.max(0,Math.floor(top-oy)),y1=Math.min(chunkHeight,Math.ceil(top+tileHeight-oy));
      for(let y=y0;y<y1;y++){
        const v=oy+y+.5-top, iy=Math.floor(v);
        if(iy<0||iy>=tileHeight)continue;
        for(let x=x0;x<x1;x++){
          const i=y*chunkWidth+x;
          // Raised deck triangles can straddle the logical isometric edge.
          // A connected, same-height Rock may take its neighbor's color at
          // that edge, while ownership and all real walkable pixels stay fixed.
          if(frame.g3Deck?.[i])continue; if(owners[i]!==id&&!sharedRock.includes(owners[i]))continue;
          const layer=material[i*4];
          if((parts[i]!==1||layer!==9)&&(parts[i]!==2||layer!==1))continue;
          if(Math.abs((depth[i]-(oy+y+.5))/2-elevation)>0.001)continue;
          const u=ox+x+.5-left,ix=Math.floor(u);
          if(ix<0||ix>=tileWidth||Math.abs(u-32)/32+Math.abs(v-16)/16>1)continue;
          const src=(iy*tileWidth+ix)*4,dst=i*4;
          const alpha=image.data[src+3];
          const strength=alpha/255;
          for(let channel=0;channel<3;channel++)
            data[dst+channel]+=strength*(image.data[src+channel]-data[dst+channel]);
          if(alpha&&receiver&&addRockRelief(data,dst,ox+x+.5,oy+y+.5,u,v,strength,receiver,relief.profiles)&&marked)
            marked[i]=1;
          if(fieldSite&&field.sites.has(owners[i])){
            const blend=applyRockfield(data,dst,ox+x+.5,oy+y+.5,u,v,elevation,fieldSite,field.image);
            if(fieldMask&&blend)fieldMask[i]=blend;
          }
          if(applied&&alpha)applied[i]=alpha;
        }
      }
    }
    if(applied)frame.boulderEvidence={alpha:applied,reliefMask:marked,
      reliefRails:relief.rails,fieldMask,sites:visible.map(({image,...site})=>({...site,reliefEdges:relief.locals.get(site.id)?.continuedEdges??0,fieldEdges:field?.sites.get(site.id)?.edges??null}))};
    return frame;
  }
  return {apply,signature};
}

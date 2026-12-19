import {terrainFetch as fetch,decodeLossless,mode,transfer} from '/codex-rts-play/fronts/r10/1/lossless/transport.mjs';
import {appearanceSeed,combine} from "/codex-rts-play/fronts/r10/1/cliff-seed/choice.mjs";
import {decodeApprovedPng} from '/codex-rts-play/fronts/r10/1/frontier-relief/straight-png.mjs';
import {geometricRuns,historicalDirection,profiles} from './wide-ramp.mjs';
import {overlaySignature,paintFlat,paintSoil,soilBoundarySignature} from './catalogue-runtime.mjs';

const WIDTH=640,HEIGHT=480;
const mod=(x,n)=>(x%n+n)%n;
const xy=([a,b,z])=>[32+32*(a-b),16+16*(a+b)-z];
const tilt=[[0,-1],[1,0],[0,1],[-1,0]];
const name=['NE','SE','SW','NW'];
const key=([a,b])=>a+','+b;
function center(map,id){
 const a=id%map.width,b=Math.floor(id/map.width);
 return [a+Math.ceil(b/2),Math.floor(b/2)-a];
}
function hash(a,b,salt){
 let x=Math.imul(a+1024,0x9e3779b1)^Math.imul(b+1024,0x85ebca6b)^salt;
 x=Math.imul(x^(x>>>16),0x7feb352d);return (x^(x>>>15))>>>0;
}
const retain=new WeakMap();
export async function fetchVisual(manifestURL,packURL,extra){
 const pending=extra?fetchVisual(...extra):null;
 const [manifest,pack]=await Promise.all([fetch(manifestURL),fetch(packURL)]);
 if(!manifest.ok||!pack.ok)throw Error('已核准的沙海 V3 图元无法加载。');
 const [metadata,bytes]=await Promise.all([manifest.json(),pack.arrayBuffer()]);
 const sum=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),v=>v.toString(16).padStart(2,'0')).join('');
 if(sum!==metadata.packSHA256||bytes.byteLength!==metadata.packBytes)throw Error('沙海 V3 图包数据长度不符。');
 return {metadata,bytes,supplement:await pending};
}
async function decodeParts({metadata,bytes},images){
 const decoded=new Map();
 function load(ref){
  if(!decoded.has(ref.sha256)){
   const {offset,bytes:length}=metadata.packing[ref.sha256];
   decoded.set(ref.sha256,decodeApprovedPng(bytes.slice(offset,offset+length)));
  }
  return decoded.get(ref.sha256);
 }
 await Promise.all(Object.values(metadata.parts).map(async p=>{
  const [color,order]=await Promise.all([load(p.color),load(p.order)]);
  if(color.width!==p.size[0]||color.height!==p.size[1]||order.width!==color.width||order.height!==color.height||images.has(p.id))throw Error('沙海图元尺寸或编号不符 '+p.id);
  images.set(p.id,{...p,color:color.data,order:order.data});
 }));
}
function gradeOwner(map,a,b){
 const row=a+b,col=a-Math.ceil(row/2);
 return row>=0&&row<map.height&&col>=0&&col<map.width?row*map.width+col:-1;
}
function addV2Road(map,include,road,set,images){
 const {stamp,crest,across,down,width,rows}=road,h=stamp.rise;
 const [a,b]=crest;
 const outerCrest=[a+across[0]*width,b+across[1]*width,h],toe=[a+down[0]*rows,b+down[1]*rows,0];
 const anchors={crest:[a,b,h],outerCrest,toe};
 const gradeIds=new Set(),curbs=[[],[]];
 for(let row=0;row<rows;row++)for(let lane=0;lane<width;lane++){
  const id=gradeOwner(map,...crest.map((v,k)=>v+down[k]*(row+.5)+across[k]*(lane+.5)));
  if(!map.tiles[id]?.grade)throw Error('沙海坡面与地图高程不一致');
  gradeIds.add(id);
  if(!lane)curbs[0][row]=id;
  if(lane===width-1)curbs[1][row]=id;
 }
 const v2={id:h+set.f+'-'+width,gradeIds,curbs,alongX:set.alongX,alongY:set.alongY,extent:2*h,h};
 include('apron',[toe[0]+across[0]*width/2+down[0]*1.5,toe[1]+across[1]*width/2+down[1]*1.5,0],1,null,{road});
 for(const id of set.jobs){
  const p=images.get(id);
  include(id,anchors[p.anchor],p.level,null,{road,v2});
 }
}
export async function createVisual({metadata,bytes,supplement,decoded}){
 const image=decoded??new Map();
 if(!decoded){await decodeParts({metadata,bytes},image);if(supplement)await decodeParts(supplement,image);}
 const variants=supplement?.metadata.sets;
 const refs=new Map(metadata.groups.map(g=>[g.id,g]));
 function scene(map){
  const prior=retain.get(map);
  const seed=appearanceSeed(map);
  if(prior?.version===map.terrainVersion&&prior.seed===seed)return prior;
  const rows=new Map,roads=geometricRuns(map.terrainTheme),mouths=new Set;
  for(const {crest,across,down,width} of roads){
   const edge=name[tilt.findIndex(([a,b])=>a===down[0]&&b===down[1])];
   for(let j=0;j<width;j++)mouths.add(key(crest.map((n,i)=>n-down[i]*.5+across[i]*(j+.5)))+':'+edge);
  }
  for(const [id,t] of map.tiles.entries()){
   const h=(t.elevation??0)*8;
   if(t.grade||!(h===32||h===64))continue;
   rows.set(key(center(map,id)),{center:center(map,id),id,h});
  }
  const jobs=[],edges=new Map,turns=new Map;
  const include=(id,anchor,level,owner,opts={})=>{
   const sprite=image.get(id);
   if(!sprite)throw Error('Missing authorized Sand Sea part '+id);
   const [left,top]=xy(anchor).map((v,i)=>v+sprite.offset[i]);
   if(!Number.isInteger(left)||!Number.isInteger(top))throw Error('Non-integer Sand Sea anchor '+id);
   jobs.push({sprite,anchor,anchorPixel:xy(anchor),left,top,right:left+sprite.size[0],bottom:top+sprite.size[1],level,owner,...opts});
  };
  const get=(a,b,h)=>{const r=rows.get(key([a,b]));return r?.h===h?r:null;};
  for(const {center:[a,b],h,id} of rows.values()){
   let variant=hash(a,b,563)%6;
   if(variant===3&&tilt.some(([da,db])=>get(a+da,b+db,h)&&hash(a+da,b+db,563)%6===3))variant=4;
   let appearance;
   if(seed!==undefined){
    const choose=(a,b)=>combine(seed,a,b,563)%6;
    let style=choose(a,b);
    if(style===3&&tilt.some(([da,db])=>get(a+da,b+db,h)&&choose(a+da,b+db)===3))style=4;
    appearance=image.get('plate'+style);
   }
   include('plate'+variant,[a-.5,b-.5,h],3,id,{appearance});
   for(const [va,vb] of [[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]])turns.set([a+va,b+vb,h].join(','),[a+va,b+vb,h]);
   for(const [i,[da,db]] of tilt.entries()){
    if(get(a+da,b+db,h))continue;
    const side=name[i],tx=a-.5+(da>0?1:0),ty=b-.5+(db>0?1:0),e=side==='NE'||side==='SW',idPrefix=h+(e?'E':'W');
    if(mouths.has(key([a,b])+':'+side))continue;
    if(da+db<0){include(idPrefix+'rim',[tx,ty,h],4,id);continue;}
    const along=e?tx:ty,line=e?ty:tx;
    edges.set([h,side,line,along].join(','),{h,side,idPrefix,along,line,id,e});
   }
  }
  for(const [a,b,h] of turns.values()){
   const around=[get(a-.5,b-.5,h),get(a+.5,b-.5,h),get(a+.5,b+.5,h),get(a-.5,b+.5,h)];
   const mask=around.reduce((n,p,i)=>n+(p?2**i:0),0);
   const id=h+'-joint-'+mask;
   if(image.has(id))include(id,[a,b,h],6.35,around.find(Boolean).id);
  }
  for(const edge of edges.values()){
   const {h,side,e,line,idPrefix,along}=edge;
   const at=i=>edges.get([h,side,line,i].join(','));
   if(at(along-1))continue;
   let end=along;while(at(end))end++;
   let previous=null;
   const startPoint=(i,z)=>e?[i,line,z]:[line,i,z];
   for(let i=along;i<end;){
    const [a,b]=startPoint(i,0),random=hash(a|0,b|0,563),size=Math.min(end-i,1+random%3);
    let v=hash(a|0,b|0,649)%2;
    if(previous===idPrefix+'-'+size+'-'+v)v=1-v;
    const g=refs.get(previous=idPrefix+'-'+size+'-'+v),ids=[];
    for(let step=0;step<size;step++)ids.push(at(i+step).id);
    const base=startPoint(i,h);
    const recolor=seed===undefined?null:refs.get(idPrefix+'-'+size+'-'+(combine(seed,a,b,649)%2));
    include(g.parts[0],base,5,ids[0],{owners:ids,appearance:recolor&&image.get(recolor.parts[0])});
    include(g.parts[1],base,6.3,ids[0],{owners:ids,appearance:recolor&&image.get(recolor.parts[1])});
    const approach=startPoint(i,h);
    if(i!==along||!image.has(h+'-joint-'+(function(){
     const [a,b]=approach;return [[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]].reduce((n,[da,db],k)=>n+(get(a+da,b+db,h)?2**k:0),0);
    })())) include(g.post,approach,6,ids[0]);
    for(let j=0;j<size;j++)include(g.shadow,startPoint(i+j,0),2,ids[j]);
    if(size>1||random%3===1)include(g.bank,startPoint(i+(size===3&&v===1?1:0),0),6.5,ids[0],{height:h});
    i+=size;
   }
   const final=startPoint(end,h);
   const [a,b]=final, mask=[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]].reduce((n,[da,db],i)=>n+(get(a+da,b+db,h)?2**i:0),0);
   if(!image.has(h+'-joint-'+mask))include(idPrefix+'pier',final,6,at(end-1).id);
  }
  const boundary=jobs.length;
  for(const road of roads){
   const {stamp,crest,across,down,width,rows}=road,h=stamp.rise;
   if(stamp.direction!==historicalDirection(h)){
    const set=variants?.[h+profiles[stamp.direction].label+'-'+width];
    if(!set)throw Error('沙海坡向缺少核准图元');
    addV2Road(map,include,road,set,image);
    continue;
   }
   const offset=(base,n,z)=>[base[0]+across[0]*n,base[1]+across[1]*n,z];
   const toe=[crest[0]+down[0]*rows,crest[1]+down[1]*rows,0], tail=width-3;
   const colors=metadata.crestLanes?.[h]?.[width];
   if(width===5&&colors?.length!==width)throw Error('沙海独立五格坡缺少核准图元');
   include('apron',offset([toe[0]+1.5,toe[1]+1.5,0],tail/2,0),1,null,{road});
   for(let lane=0;lane<width;lane++){
    const left=lane===0,right=lane===width-1;
    const id=colors?.[lane]??('grade'+h+'-lane'+(left?0:right?2:1));
    include(id,offset(crest,left?0:right?tail:lane-1,h),7,null,{road});
   }
   include('cheek'+h+'-0',offset(crest,0,h),6,null,{road});
   include('cheek'+h+'-96',offset(crest,tail,h),8,null,{road});
   include('skirt'+h,offset(crest,tail,h),8.2,null,{road});
   for(let i=0;i<width-2;i++)include('drift'+h,offset(toe,i,0),8,null,{road});
  }
  if(seed!==undefined){
   const ramps=jobs.slice(boundary);
   for(const j of jobs)if(j.appearance){
    const a=j.appearance,s=j.sprite;
    if(a.id===s.id||a.size.join()!==s.size.join()||a.offset.join()!==s.offset.join()||
       ramps.some(r=>r.left<j.right&&j.left<r.right&&r.top<j.bottom&&j.top<r.bottom))delete j.appearance;
   }
  }
  jobs.sort((a,b)=>a.level-b.level);
  const cached={version:map.terrainVersion,seed,jobs};
  retain.set(map,cached);return cached;
 }
 const winds=Array.from({length:9},(_,i)=>image.get('wind'+Math.floor(i/3)+i%3));
 const blend=(data,q,c,p,a)=>{for(let cIndex=0;cIndex<3;cIndex++)data[q+cIndex]=Math.round((c[p+cIndex]*a+data[q+cIndex]*(255-a))/255);};
 function paintSandApron(result,map,[ox,oy]){
  const extentX=64*map.width+32,extentY=16*map.height+16;
  if(ox>=64&&oy>=32&&ox+WIDTH<=extentX-64&&oy+HEIGHT<=extentY-32)return 0;
  const {data,parts}=result;
  const left=Math.max(ox,-128),right=Math.min(ox+WIDTH,extentX+128);
  const top=Math.max(oy,-128),bottom=Math.min(oy+HEIGHT,extentY+128);
  let written=0;
  for(let y=top;y<bottom;y++){
   const inMiddle=y>=32&&y<extentY-32,v=mod(y,480),row=v%160*256,band=Math.floor(v/160);
   for(let x=left;x<right;x++){
    if(inMiddle&&x>=64&&x<extentX-64){x=extentX-65;continue;}
    const i=(y-oy)*WIDTH+x-ox;
    if(parts[i]||data[i*4+3])continue;
    const u=(x+.5-32)/64,w=(y+.5-16)/32;
    const a=Math.floor(w+u+.5),b=Math.floor(w-u+.5),tileY=a+b,tileX=a-Math.ceil(tileY/2);
    if(tileX>=0&&tileY>=0&&tileX<map.width&&tileY<map.height)continue;
    const p=mod(x,768),wind=winds[Math.floor(p/256)*3+band];
    blend(data,i*4,wind.color,(row+p%256)*4,255);
    data[i*4+3]=255;
    // Same presentation-only part as Frontier. Owner and depth remain invalid.
    parts[i]=7;
    written++;
   }
  }
  return written;
 }
 function paint(frame,map,origin){
  const {result,mask}=frame,{data,depth,owners,parts}=result,[ox,oy]=origin;
  const decorations=new Uint8Array(parts.length),toeAlpha=new Uint8Array(parts.length),toeRGB=new Uint8ClampedArray(parts.length*4);
  const written={ground:0,deck:0,wall:0,route:0,shoulder:0,toe:0};
  const newRamps={};
  for(let y=0,i=0;y<HEIGHT;y++){
   const sy=oy+y, yBucket=mod(sy,480),v=Math.floor(yBucket/160), r=(yBucket%160)*256;
   for(let x=0;x<WIDTH;x++,i++){
    if(parts[i]!==1||owners[i]<0)continue;
    const sx=ox+x,u=mod(sx,768),wind=winds[Math.floor(u/256)*3+v];
    blend(data,i*4,wind.color,(r+u%256)*4,255);
    paintSoil(data,i*4,map,owners[i],sx,sy);
    written.ground++;
   }
  }
  const jobs=scene(map).jobs.filter(j=>j.left<ox+WIDTH&&j.top<oy+HEIGHT&&j.right>ox&&j.bottom>oy);
  for(const {left,top,bottom,right,sprite:s} of jobs.filter(j=>j.sprite.role==='toe transition')){
   const [w]=s.size;
   for(let y=Math.max(top,oy);y<Math.min(bottom,oy+HEIGHT);y++)
    for(let x=Math.max(left,ox);x<Math.min(right,ox+WIDTH);x++){
     const i=(y-oy)*WIDTH+x-ox,p=((y-top)*w+x-left)*4,a=s.color[p+3];
     if(parts[i]!==1||a<=toeAlpha[i])continue;
     toeAlpha[i]=a;toeRGB.set(s.color.subarray(p,p+3),i*4);
    }
  }
  let toePlaced=false;
  for(const job of jobs){
   if(job.left>=ox+WIDTH||job.top>=oy+HEIGHT||job.right<=ox||job.bottom<=oy)continue;
   const {sprite:s,anchor,anchorPixel,left,top,road,v2}=job,{role,color,order,size:[w]}=s;
   const record=v2?(newRamps[v2.id]??={bed:0,bedCandidates:0,shoulder:0,bank:0,cast:0}):null;
   if(role==='toe transition'){
    if(!toePlaced){
     for(let i=0;i<parts.length;i++)if(toeAlpha[i]&&parts[i]===1){blend(data,i*4,toeRGB,i*4,toeAlpha[i]);written.toe++;}
     toePlaced=true;
    }
    continue;
   }
   for(let y=Math.max(top,oy);y<Math.min(job.bottom,oy+HEIGHT);y++){
    let i=(y-oy)*WIDTH+Math.max(0,left-ox);
    for(let x=Math.max(left,ox);x<Math.min(job.right,ox+WIDTH);x++,i++){
     const p=((y-top)*w+x-left)*4;let alpha=color[p+3];if(!alpha)continue;
     const owner=owners[i],part=parts[i],grade=owner>=0&&map.tiles[owner]?.grade;
     const actual=(depth[i]-y-.5)/2;
     const h=road?.stamp.rise??job.height??anchor[2];
     let z=Math.max(0,Math.min(h,order[p]/2));
     const g=order[p+1];
     if(v2){
      let receiver,body=false;
      if(role==='route'){
       if(g!==8||!v2.gradeIds.has(owner)||part!==2)continue;
       record.bedCandidates++;
       if(Math.abs(actual-z)>.26)continue;
       record.bed++;
      }else if(role==='shadow'){
       if(g!==7||part!==1||actual>.02||decorations[i]>=alpha)continue;
       const old=decorations[i];decorations[i]=alpha;alpha=Math.round(255*(alpha-old)/(255-old));record.cast++;
      }else{
       const d=v2.alongX*(x+.5-anchorPixel[0]);
       const v=y+.5-anchorPixel[1]-v2.alongY*d;
       if(d<0||d>=v2.extent)continue;
       receiver=v2.curbs[s.anchor==='outerCrest'?1:0][Math.floor(d/32)];
       if(role==='shoulder'){
        if(g!==9||part!==1&&(part!==3||owner!==receiver))continue;
        z=h-d/2-Math.max(0,v);
        if(z<0||actual>z+.01)continue;
        body=alpha>=128;record.shoulder++;
       }else{
        if(g!==5||!(part===1&&actual<=.02||part===3&&owner===receiver&&actual<=z+.26))continue;
        record.bank++;
       }
      }
      blend(data,i*4,color,p,alpha);
      if(body){
       depth[i]=Math.fround(y+.5+2*z);owners[i]=receiver;parts[i]=3;mask[i*4]=1;
      }
      continue;
     }
     if(role==='deck'||role==='back'||role==='rear drift')z=h;
     if(role==='shadow'){
      if(part!==1||actual>.02)continue;
      const max=decorations;
      if(max[i]>=alpha)continue;
      const old=max[i];max[i]=alpha;alpha=Math.round(255*(alpha-old)/(255-old));
     }else if(role==='worn sand'){
      if(part!==1||actual>.02)continue;
     }else if(role==='deck'){
      if(grade||part!==2||owner!==job.owner||Math.abs(actual-h)>.08)continue;
      written.deck++;
     }else if(role==='route'){
      if(!grade||part!==2||Math.abs(actual-z)>2.5)continue;
      written.route++;
     }else if(role==='shoulder'){
      // The two actual ramp lanes at the outside remain support surfaces.
      if(grade&&part===2)continue;
      const shift=s.id.endsWith('-96')?96:0, sign=h===64?-1:1;
      z=Math.max(0,Math.min(z,h-(shift-sign*(x+.5-xy(anchor)[0]))*.5));
      if(actual>z+5)continue;
      written.shoulder++;
     }else if(role==='wind deposit'||role==='shoulder sand'||role==='rear drift'){
      if(grade||actual>z+6)continue;
     }else{
      if(grade&&part===2)continue;
      if(actual>z+(g===3?9:g===6?5:.5))continue;
      if(part>=3&&owner!==job.owner&&!job.owners?.includes(owner)&&Math.abs(actual-z)>4)continue;
      written.wall++;
     }
     const alt=job.appearance;
     // Keep the original alpha, exact order and ownership writes.
     const same=alt&&part!==1&&!grade&&alt.color[p+3]===color[p+3]&&
      alt.order[p]===order[p]&&alt.order[p+1]===g&&alt.order[p+2]===order[p+2];
     blend(data,i*4,same?alt.color:color,p,alpha);
     if((role==='wall'||role==='fascia'||role==='back'||role==='pillar'||role==='joint'||role==='shoulder')&&alpha>=128&&z>=actual&&part){
      depth[i]=y+.5+2*z;
      if(job.owner!==null)owners[i]=job.owner;
      parts[i]=role==='back'?4:3;mask[i*4]=1;
     }
    }
   }
  }
  paintFlat(result,map,origin);
  written.apron=paintSandApron(result,map,origin);
  result.sandV3=written;result.sandRampV2=newRamps;return frame;
 }
 function signature(map,[ox,oy]){return JSON.stringify(scene(map).jobs.filter(j=>j.left<ox+WIDTH&&j.top<oy+HEIGHT&&j.right>ox&&j.bottom>oy).map(j=>j.appearance?[j.sprite.id,j.left,j.top,j.owner,j.owners,j.appearance.id]:[j.sprite.id,j.left,j.top,j.owner,j.owners]))+JSON.stringify(overlaySignature(map,[ox,oy]))+soilBoundarySignature(map,[ox,oy],WIDTH,HEIGHT);}
 return {paint,signature,packet:{metadata,supplement:supplement?{metadata:supplement.metadata}:null,decoded:image}};
}

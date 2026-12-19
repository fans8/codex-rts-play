// ART 11.59I R2. Pure geometry -> signed art jobs. Seed is terrainTheme.seed.
// Native integer vertex projections, shared by all translated strokes.
const tag = (a,b) => a+','+b;
function components(cells) {
  const left = new Map(cells.map(([a,b])=>[tag(a,b),[a,b]]));
  const parts = [];
  while(left.size) {
    const stack=[left.values().next().value],part=[];
    while(stack.length) {
      const [a,b]=stack.pop();
      if(!left.delete(tag(a,b))) continue;
      part.push([a,b]);
      for(const [i,j] of [[a-1,b],[a+1,b],[a,b-1],[a,b+1]]) {
        if(left.has(tag(i,j))) stack.push([i,j]);
      }
    }
    part.sort(([a,b],[c,d])=>a-c||b-d);
    parts.push(part);
  }
  return parts.sort((p,q)=>p[0][0]-q[0][0]||p[0][1]-q[0][1]);
}

export function classify(cells){
  if(!Array.isArray(cells)||cells.some(q=>!Array.isArray(q)||q.length!==2||!q.every(Number.isSafeInteger)))
    return {ok:false,reason:'需要整数格心',jobs:[]};
  const all=new Set(cells.map(([a,b])=>tag(a,b)));
  const covered=new Set();
  for(const [a,b] of cells){
    let whole=true;
    for(let x=0;x<3&&whole;x++) for(let y=0;y<3;y++)
      if(!all.has(tag(a+x,b+y))){whole=false;break}
    if(whole)for(let x=0;x<3;x++)for(let y=0;y<3;y++)covered.add(tag(a+x,b+y));
  }
  if(covered.size!==all.size)return {ok:false,jobs:[],reason:'每个剩余深渊格应至少属于一个完整的 3×3 区域。'};
  return {ok:true,groups:components(cells)};
}
// Reuse signed V3 long groups only at compatible short run lengths. All
// other bends, crossings, splits and islands use the exposed unit edges.
function occupiedBands(part,swap) {
  const columns=new Map();
  for (const [a,b] of part) {
    const x=swap?b:a,y=swap?a:b;
    const band=columns.get(x)||[y,y,0];
    band[0]=Math.min(band[0],y);
    band[1]=Math.max(band[1],y);
    band[2]++;
    columns.set(x,band);
  }
  const spans=[];
  for (const [x,[y,last,n]] of [...columns].sort((a,b)=>a[0]-b[0])) {
    if(n<4||n!==last-y+1) return null;
    const prev=spans.at(-1);
    if(prev && prev.y===y && prev.n===n) prev.w++;
    else spans.push({x,y,n,w:1});
  }
  return spans;
}
function topology(part) {
  for (const swap of [false,true]) {
    const bands=occupiedBands(part,swap);
    if(!bands) continue;
    const [l,m,r]=bands;
    if(bands.length===1&&l.w>=4&&l.n>=4&&Math.min(l.w,l.n)<=8)
      return {kind:'rectangle',bands,swap};
    if(bands.length===2){
      const [narrow,wide]=l.n<m.n?[l,m]:[m,l];
      const level=narrow.y===wide.y||narrow.y+4===wide.y+wide.n;
      if(level && narrow.n===4 && wide.n>4 && (wide.w===4 || (wide.w>=4&&wide.n<=8)))
        return {kind:'turn',bands,swap};
    }
    if(bands.length===3 && l.y===r.y && l.n===4 && r.n===4 && m.w>=4 &&
      m.n>=5 && m.n<=8 && (m.y===l.y || m.y+m.n===l.y+4)) return {kind:'bay',bands,swap};
  }
  return null;
}

function lengths(total){
  if(total<0||total===1)return null;
  const items=[];
  while(total){
    const n=total===2||total===4?2:3;
    items.push(n);
    total-=n;
  }
  return items;
}
function longSections(geometry) {
  const {bands,swap,kind}=geometry;
  if(swap)return null;
  const [l,m,r]=bands;
  const result=[];
  const emit=(id,a,b)=>result.push({id,x:32+32*(a-b),y:16*(a+b)});
  function fill(x,y,segments){
    for(const n of segments){
      emit('A-w4-s'+n,x,y);
      x+=n;
    }
  }
  if(kind==='rectangle' && l.n===4){
    const seq=lengths(l.w-5);
    if(!seq)return null;
    emit('A-w4-west',l.x,l.y);
    fill(l.x+3,l.y,seq);
    emit('A-w4-east',l.x+l.w-2,l.y);
  }else if(kind==='rectangle' && l.w===4 && l.n===6){
    emit('B-w4-north',l.x,l.y);
    emit('B-w4-stem',l.x,l.y+2);
    emit('B-w4-south',l.x,l.y+4);
  }else if(kind==='turn' && l.n===4 && m.w===4 && m.n===10 && m.y+6===l.y){
    const left=lengths(l.w-6);
    if(!left)return null;
    emit('A-w4-west',l.x,l.y);
    fill(l.x+3,l.y,left);
    emit('elbow-w4-elbow',m.x-3,l.y);
    emit('elbow-w4-north',m.x,l.y-3);
  }else if(kind==='bay' && m.n===8 && m.w===5 && m.y+4===l.y){
    const left=lengths(l.w-4),right=lengths(r.w-3);
    if(!left||!right)return null;
    emit('A-w4-west',l.x,l.y);
    fill(l.x+3,l.y,left);
    emit('bay-w4-bay',m.x-1,l.y);
    fill(r.x+1,l.y,right);
    emit('A-w4-east',r.x+r.w-2,l.y);
  }else return null;
  return result;
}

function signedLayout(g) {
  const t=topology(g);
  if(!t||t.swap)return null;
  const [l,m,r]=t.bands;
  if(t.kind==='rectangle' && (l.n===4&&[8,10].includes(l.w) || l.w===4&&l.n===6))return longSections(t);
  if(t.kind==='turn'&&l.w===9&&m.w===4)return longSections(t);
  if(t.kind==='bay'&&[4,7].includes(l.w)&&r.w===5)return longSections(t);
  return null;
}
function mix(u,v,seed) {
  let x=Math.imul(u,0x85ebca6b)^Math.imul(v,0xc2b2ae35)^(seed|0);
  x=Math.imul(x^(x>>>16),0x7feb352d);x=Math.imul(x^(x>>>15),0x846ca68b);
  return (x^(x>>>16))>>>0;
}
function edges(group){
  const occ=new Set(group.map(p=>tag(...p)));
  const by=new Map(),tips=new Map();
  function put(i,j,s,role){
    const u=i-j,v=i+j;
    if(!by.has(u))by.set(u,[]);
    by.get(u).push({u,v,s,role});
    for(const end of [0,1]){
      const at=tag(u+end,v+end*s);
      if(!tips.has(at))tips.set(at,{});
      tips.get(at)[role+end]=s;
    }
  }
  for(const [a,b] of group){
    if(!occ.has(tag(a,b-1)))put(a,b,1,'F');
    if(!occ.has(tag(a-1,b)))put(a,b+1,-1,'F');
    if(!occ.has(tag(a,b+1)))put(a,b+1,1,'N');
    if(!occ.has(tag(a+1,b)))put(a+1,b+1,-1,'N');
  }
  return {by,tips};
}
function compose(group,seed){
  const {by,tips}=edges(group);
  const anchorU=group[0][0]-group[0][1],anchorV=group[0][0]+group[0][1];
  const out=[];
  const closed=new Map();
  for(const [u,list] of by){
    list.sort((p,q)=>2*(p.v-q.v)+p.s-q.s);
    for(let i=0;i<list.length;i+=2){
      const f=list[i],n=list[i+1];
      if(!n)continue;
      // Even a short dry slit ends at a real projected terminal. Keep the two surfaces of the point together.
      for(const end of [0,1]){
        if(f.v+end*f.s!==n.v+end*n.s)continue;
        const z=u+1-end;
        if(tips.get(tag(z,f.v+(1-end)*f.s))['F'+end]!==f.s ||
           tips.get(tag(z,n.v+(1-end)*n.s))['N'+end]!==n.s)continue;
        const cap=end?'E':'W';
        for(const e of [n,f])closed.set(e.role+tag(z,e.v+(1-end)*e.s),cap);
      }
    }
  }
  function choose(e,end){
    const u=e.u+end,v=e.v+end*e.s;
    const t=tips.get(tag(u,v));
    if(closed.has(e.role+tag(u,v))){
      const mark=closed.get(e.role+tag(u,v));
      if(mark==='W' && end===0 && (e.role==='F')===(e.s===-1))return mark;
      if(mark==='E' && end===1 && (e.role==='F')===(e.s===1))return mark;
    }
    const other=t[e.role+(1-end)];
    if(other===-e.s)return end? (e.s===1?'I':'C'):(e.s===1?'C':'I');
    if(other===undefined)return end?'R':'L';
    // Irregular short runs along each face, with a common sample at both
    // ends of two consecutive strips. Relative coordinates survive translation.
    const a=u-anchorU, b=v-anchorV-e.s*a;
    const k=Math.floor((a+mix(0,b,seed)%3)/3);
    const r=mix(k,b,seed+(e.role==='F'?0:617));
    // Alternate source reaches for repeated cold faces.
    return String(((r%7)+a%7+7)%7);
  }
  for(const [u,list] of [...by].sort((a,b)=>a[0]-b[0])){
    list.sort((p,q)=>2*(p.v-q.v)+p.s-q.s);
    for(let k=0;k<list.length;k+=2){
      const f=list[k],n=list[k+1];
      if(!n||f.role!=='F'||n.role!=='N')return null;
      const m=(n.v-f.v)>>1,d=m+(n.s-f.s)/2;
      const x=32+32*u;
      if(n.s===1&&tips.get(tag(u,n.v)).N1===-1)out.push({id:'snowTip',x,y:16*n.v});
      if(d===0&&closed.get('F'+tag(u,f.v))!=='E'&&tips.get(tag(u,f.v)).F1===1)
        out.push({id:'shoulder1',x,y:16*f.v});
      if(m===0&&closed.get('F'+tag(u+1,f.v-1))!=='W'&&tips.get(tag(u+1,f.v-1)).F0===-1)
        out.push({id:'shoulder-1',x:x+32,y:16*(f.v-1)});
      if(m===0){out.push({id:'tipL',x,y:16*f.v});continue}
      if(d===0){out.push({id:'tipR',x:x+32,y:16*(f.v+f.s)});continue}
      for(const e of [f,n]){
        const left=choose(e,0),right=choose(e,1);
        const band=e===f?(Math.min(m,d)>=4?'D':m+'_'+n.s):(Math.min(m,d)>=1?'D':m+'_'+f.s);
        out.push({id:[e.role,e.s,left,right,band].join(':'),x,y:16*e.v});
      }
      for(const end of [0,1]){
        const vv=f.v+end*f.s;
        if(tips.get(tag(u+end,vv))['N'+end]!==undefined && (end?d:m)>0){
          out.push({id:end?'ledgeR':'ledgeL',x:x+end*32,y:16*vv});
        }
      }
    }
  }
  for(const [a,b] of group)out.push({id:'floor'+((seed&2)+((a+b-anchorV)&1)),x:32+32*(a-b),y:16*(a+b)});
  return out;
}
export function select(cells,registration,seed=0){
  const state=classify(cells);
  if(!state.ok)return state;
  const jobs=[];
  for(const part of state.groups){
    const [a,b]=part[0];
    const isSquare=part.length===16&&part.every(([i,j])=>i>=a&&i<a+4&&j>=b&&j<b+4);
    const layout=isSquare ? registration.start4.map(id=>({id,x:32+32*(a-b),y:16*(a+b)}))
      : signedLayout(part)||compose(part,seed);
    if(!layout)return {ok:false,jobs:[],reason:'轮廓未闭合'};
    for(const p of layout){
      const id=registration.lookup[p.id],record=registration.pieces[id];
      if(!record)return {ok:false,jobs:[],reason:'未签端口 '+p.id};
      jobs.push({id,x:p.x+record.offset[0],y:p.y+record.offset[1]});
    }
  }
  return {ok:true,jobs};
}

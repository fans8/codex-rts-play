// Portable selector for the approved native 1x cliff studies. All coordinates are world coordinates.
const iv = [0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
const permutations = [
  '0123456789abcdef','ea489fd61c02b753','b8c052fdae367194','7931dcbe265a40f8',
  '905724afe1bc683d','2c6a0b834d75fe19','c51fed4a0763928b','db7ec13950f4862a',
  '6fe9b308c2d714a5','a2847615fb9e3cd0',
].map(row => [...row].map(hex => parseInt(hex, 16)));
const rotateRight = (n, k) => (n >>> k) | (n << (32-k));
const mod = (n, period) => ((n % period) + period) % period;

// The reviewed Python selector used a four-byte BLAKE2s digest of a short ASCII tuple.
function registryHash(seed, tag, a, b, kind) {
  const fmt = value => typeof value === 'string' ? "'" + value + "'" : String(value);
  const input = '(' + [seed,tag,a,b,kind].map(fmt).join(', ') + ')';
  const words = new Uint32Array(16);
  if (input.length > 64) throw new RangeError('registry input exceeds one BLAKE2s block');
  for (let i=0;i<input.length;i++) words[i>>2] |= input.charCodeAt(i) << (8*(i%4));
  const initial = [...iv];
  initial[0] ^= 0x01010004;
  const v = [...initial,...iv];
  v[12] ^= input.length;
  v[14] ^= 0xffffffff;
  function mix(a,b,c,d,x,y) {
    v[a] = (v[a]+v[b]+x) >>> 0;
    v[d] = rotateRight(v[d]^v[a],16);
    v[c] = (v[c]+v[d]) >>> 0;
    v[b] = rotateRight(v[b]^v[c],12);
    v[a] = (v[a]+v[b]+y) >>> 0;
    v[d] = rotateRight(v[d]^v[a],8);
    v[c] = (v[c]+v[d]) >>> 0;
    v[b] = rotateRight(v[b]^v[c],7);
  }
  for (const s of permutations) {
    mix(0,4,8,12, words[s[0]],words[s[1]]); mix(1,5,9,13, words[s[2]],words[s[3]]);
    mix(2,6,10,14,words[s[4]],words[s[5]]); mix(3,7,11,15,words[s[6]],words[s[7]]);
    mix(0,5,10,15,words[s[8]],words[s[9]]); mix(1,6,11,12,words[s[10]],words[s[11]]);
    mix(2,7,8,13,words[s[12]],words[s[13]]); mix(3,4,9,14,words[s[14]],words[s[15]]);
  }
  const h = initial[0]^v[0]^v[8];
  return ((h<<24)|((h&0xff00)<<8)|((h>>>8)&0xff00)|(h>>>24)) >>> 0;
}

const quadrants = [[-1,-1],[0,-1],[0,0],[-1,0]];
// From screen-left to screen-right. Quadrant indices and corresponding exposed faces.
const rays = [
  ['UL',-1,0,0,3,'SW','NE'], ['DL',0,1,3,2,'SE','NW'],
  ['UR',0,-1,0,1,'SE','NW'], ['DR',1,0,1,2,'SW','NE'],
];
const straight = new Set([3,6,9,12]);
const convex = new Set([1,2,4,8]);
const abKey = (a,b) => a+','+b;
const abOrder = (p,q) => p[0]-q[0] || p[1]-q[1];

export function selectCliffs(cells, height, seed) {
  if (height!==32 && height!==64) throw new RangeError('unsupported height');
  if (!Number.isSafeInteger(seed) || seed<0 || seed>0xffffffff) throw new RangeError('requires uint32 seed');
  const occupied = new Map(), vertices = new Map(), masks = new Map();
  for (const pair of cells) {
    if (!Array.isArray(pair) || pair.length!==2 || !pair.every(Number.isSafeInteger)) throw new TypeError('integer cell centres [A,B] required');
    const [a,b]=pair;
    occupied.set(abKey(a,b),[a,b]);
    for (const i of [a,a+1]) for (const j of [b,b+1]) vertices.set(abKey(i,j),[i,j]);
  }
  const orderedVertices = [...vertices.values()].sort(abOrder);
  for (const [i,j] of orderedVertices) {
    let mask = 0;
    quadrants.forEach(([da,db],bit) => { if (occupied.has(abKey(i+da,j+db))) mask |= 1<<bit; });
    if (mask===5 || mask===10) throw new RangeError('unsupported point-contact at '+abKey(i,j)+' mask '+mask);
    masks.set(abKey(i,j),mask);
  }
  const jobs = [];
  for (const [a,b] of [...occupied.values()].sort(abOrder)) {
    const u=mod(a-b+2*(seed%3),6), v=mod(a+b,6);
    jobs.push({key:'h'+height+'-deck-'+u+'-'+v,anchorABZ:[a,b,height],role:'level-top'});
  }
  const pick = (tag,a,b,mask) => registryHash(seed,tag,mod(a,24),mod(b,24),mask);
  function emit(group,mask,role) {
    const [a,b] = group[0];
    const exposed = rays.filter(([, , ,p,q]) => ((mask>>p)^(mask>>q))&1);
    const ports = exposed.map(([ray,da,db,p,q,near,far],idx) => {
      const [i,j]=group[idx===0 ? 0 : group.length-1];
      const ab2=[2*i-1+da,2*j-1+db];
      const face=(mask&(1<<p)) ? near : far;
      const style=registryHash(seed,'port',mod(ab2[0],48),mod(ab2[1],48),face)%2;
      return {ab2,ray,face,style,z:[height,0]};
    });
    const variant=pick('structure',a,b,mask)%2;
    const key='h'+height+'-q'+mask+'-n'+group.length+'-v'+variant+'-p'+ports.map(p=>p.style).join('');
    jobs.push({key,mask,role,vertices:group,ports,anchorABZ:[a-.5,b-.5,height]});
  }
  for (const [i,j] of orderedVertices) {
    const mask=masks.get(abKey(i,j));
    if (mask===15) continue;
    if (!straight.has(mask)) {
      emit([[i,j]],mask,convex.has(mask) ? 'convex' : 'concave');
      continue;
    }
    const [da,db]=mask===3 || mask===12 ? [1,0] : [0,-1];
    if (masks.get(abKey(i-da,j-db))===mask) continue;
    const run=[];
    for (let a=i,b=j;masks.get(abKey(a,b))===mask;a+=da,b+=db) run.push([a,b]);
    for (let offset=0;offset<run.length;) {
      const [a,b]=run[offset];
      const length=Math.min(run.length-offset,1+pick('span',a,b,mask)%3);
      emit(run.slice(offset,offset+length),mask,'straight');
      offset+=length;
    }
  }
  return jobs;
}

export function prepareBrushLibrary(library) {
  return new Map(Object.values(library.sprites).flat().map(row=>[row.key,row]));
}
export function locateJob(job,libraryByKey) {
  const piece=libraryByKey.get(job.key);
  if (!piece) throw new RangeError('missing native piece '+job.key);
  const [a,b,z]=job.anchorABZ;
  return {rect:piece.rect, worldXYWH:[32+32*(a-b)+piece.offset[0],
    16+16*(a+b)-z+piece.offset[1],...piece.size]};
}
export function texelRank(r,g,b) { return 8*r+(b===255 ? 0 : g<=2 ? 2 : 1); }
export function compareJobTies(u,v) {
  const [a,b]=u.anchorABZ, [c,d]=v.anchorABZ;
  return (a+b)-(c+d) || a-c || (u.key<v.key ? -1 : u.key>v.key ? 1 : 0);
}


// Mixed-height offline ART registration, V1. The terrain renderer owns the receiver.
// Prefix is the hash-locked 58202 native selector. Retain its port and variant phases.
const S={quadrants,rays,selectCliffs,compareJobTies,registryHash};
const assert=(x)=>{if(!x)throw Error('invalid mixed-height socket')};
assert.equal=(a,b)=>assert(a===b);
export function topology(cells,seed){
 if(!Number.isInteger(seed)||seed<0||seed>4294967295)throw RangeError('uint32 seed required');
 const z=new Map(),corners=new Map(),live=[];
 for(const cell of cells){
   if(!Array.isArray(cell)||cell.length!==3||!cell.every(Number.isSafeInteger)||![0,32,64].includes(cell[2]))throw RangeError('integer [A,B,0|32|64] required');
   const [a,b,h]=cell;
   if(z.has(a+','+b))throw RangeError('duplicate ground cell');
   z.set(a+','+b,h);if(!h)continue;
   live.push(cell);
   for(let i=a;i<=a+1;i++)for(let j=b;j<=b+1;j++)corners.set(i+','+j,[i,j])
 }
 const vertices=[];
 for(const [i,j]of corners.values()){
  const q=quadrants.map(([a,b])=>z.get((i+a)+','+(j+b))||0);
  const levels=[...new Set(q)].sort((a,b)=>a-b);if(levels.length<2)continue;
  const at=h=>q.reduce((m,v,b)=>v>=h?m|(1<<b):m,0),lo=at(32),hi=at(64);
  if(lo===5||lo===10||hi===5||hi===10)throw RangeError('unsupported point-contact '+i+','+j);
  const ports=[];
  for(let [ray,da,db,u,v,front,back]of rays){
   if(q[u]===q[v])continue;
   const face=q[u]>q[v]?front:back,ab2=[2*i-1+da,2*j-1+db];
   const style=registryHash(seed,'port',mod(ab2[0],48),mod(ab2[1],48),face)%2;
   ports.push({ray,face,ab2,style,z:[Math.max(q[u],q[v]),Math.min(q[u],q[v])]})
  }
  if(ports.length!==levels.length)throw RangeError('unsupported four-arm junction '+i+','+j);
  vertices.push({i,j,z:q,levels,hi,lo,ports})
 }
 return {seed,vertices,cells:live}
}
function donor(t,h,mask,seed,span=1,end=t){
 const p=S.rays.filter(([r,i,j,a,b])=>((mask>>a)^(mask>>b))&1).map(([ray],i)=>(i?end:t).ports.find(k=>k.ray===ray));
 assert.equal(p.length,2);assert(p.every(Boolean));
 const variant=S.registryHash(seed,'structure',(t.i%24+24)%24,(t.j%24+24)%24,mask)%2;
 return {key:'h'+h+'-q'+mask+'-n'+span+'-v'+variant+'-p'+p.map(q=>q.style).join(''),p};
}
const byPort=(t,a,b)=>t.ports.find(v=>v.z[0]===a&&v.z[1]===b);
function structure(f) {
 const rows=[],vertices=new Map(f.vertices.map(t=>[t.i+','+t.j,t])),byCorner=q=>vertices.get(q.join());
 const U=f.cells.filter(c=>c[2]===64).map(c=>c.slice(0,2)),L=f.cells.map(c=>c.slice(0,2));
 const z=new Map(f.cells.map(([a,b,z])=>[a+','+b,z]));
 for(const h of [32,64])for(const job of S.selectCliffs(h===32?L:U,h,f.seed)){
  if(job.role==='level-top'){
   if(z.get(job.anchorABZ.slice(0,2).join())===h)rows.push({...job,high:h,low:h,basis:h,vertices:[],ports:[]});
   continue;
  }
  for(let i=0;i<job.vertices.length;){
   const v=byCorner(job.vertices[i]),H=v.levels.at(-1),l=v.levels[0];
   if(v.levels.length!==2||H!==h){i++;continue}
   let j=i+1;
   while(j<job.vertices.length&&byCorner(job.vertices[j]).z.join()===v.z.join())j++;
   const nodes=job.vertices.slice(i,j),last=byCorner(nodes.at(-1)),basis=h-l;
   const {key,p}=donor(v,basis,job.mask,f.seed,nodes.length,last);
   if(nodes.length===job.vertices.length&&l===0)assert.equal(key,job.key);
   rows.push({key,mask:job.mask,role:job.role,vertices:nodes,ports:p,basis,high:h,low:l,anchorABZ:[v.i-.5,v.j-.5,h]});i=j
  }
 }
 for(const t of f.vertices.filter(q=>q.levels.length===3)){
  const keys=[donor(t,64,t.hi,f.seed).key,donor(t,32,t.hi,f.seed).key,donor(t,32,t.lo,f.seed).key];
  const key='fork-'+t.z.map(x=>x/32).join('')+'-'+keys.map(s=>s.slice(-5)).join('-');
  rows.push({key,role:'fork',vertices:[[t.i,t.j]],ports:t.ports,anchorABZ:[t.i-.5,t.j-.5,64],basis:0,high:64,low:0,keys,q:t.z});
 }
 return rows.sort(S.compareJobTies)
}

export function mixedGroups(cells,seed){return structure(topology(cells,seed))}
export function selectMixed(cells,seed,kit,library){
 const groups=mixedGroups(cells,seed),result=[];
 const place=(job,id,course,page,rect,offset)=>{
  const [a,b,h]=job.anchorABZ;
  const mask=job.mask??(job.q?job.q.reduce((m,t,j)=>t===64?m|(1<<j):m,0):0);
  let ownerAB=[a,b];
  if(job.role!=='level-top'){
    const [i,j]=job.vertices[0],u=quadrants.findIndex((_,bit)=>mask&(1<<bit));
    ownerAB=[i+quadrants[u][0],j+quadrants[u][1]]
  }
  const worldXYWH=[32+32*(a-b)+offset[0],16+16*(a+b)-h+offset[1],rect[2],rect[3]];
  result.push({...job,mask,ownerAB,page,course,rect,offset,worldXYWH,sourceKey:job.key,key:id,order:result.length})
 };
 for(const job of groups){
  if(job.role!=='fork'&&!(job.high===64&&job.low===32)){
   const p=library.get(job.key);if(!p)throw RangeError('missing signed parent '+job.key);
   place(job,job.key,job.role==='level-top'?'support':'bank',job.basis,p.rect,p.offset)
  }else{
   const id=[job.high,job.low,job.key].join('/'),family=kit.groups[id];
   if(!family)throw RangeError('missing mixed family '+id);
   for(let [course,index,dx,dy]of family){
    const r=kit.rects[index];if(!r)throw RangeError('missing atlas rectangle');
    place(job,id+'/'+course,course,'mixed',r,[dx,dy])
   }
  }
 }
 return result
}


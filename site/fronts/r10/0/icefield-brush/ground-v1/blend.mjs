// ART 11.59I • Icefield ground pigments, private V1.
// The input must be freshly reconstructed wind snow. No state is shared between calls.
const clamp = x => Math.max(0, Math.min(1, x))
const byte = x => Math.max(0, Math.min(255, Math.round(x)))
const ease = x => x*x*(3-2*x)
const smooth = (lo, hi, x) => ease(clamp((x-lo)/(hi-lo)))
const lerp = (a,b,t) => a+(b-a)*t
function grain(x,y,o,seed) {
  let p = Math.imul(x,0x9e3779b1)^Math.imul(y,0x85ebca6b)^Math.imul(o,0x27d4eb2f)^seed
  p = Math.imul(p^(p>>>16),0x7feb352d)
  p = Math.imul(p^(p>>>15),0x846ca68b)
  return ((p^(p>>>16))>>>0)/2147483648-1
}
function noise(x,y,k,seed) {
  const i=Math.floor(x), j=Math.floor(y), u=ease(x-i), v=ease(y-j)
  return lerp(lerp(grain(i,j,k,seed),grain(i+1,j,k,seed),u),
    lerp(grain(i,j+1,k,seed),grain(i+1,j+1,k,seed),u),v)
}
// Byte address of an unfiltered source sample. Winding is relative to the signed world.
export function texel(id,x,y) {
  if(id!==1 && id!==2) throw new RangeError('expected packed or schist')
  const v=y+(id===1?213:193), u=x+(id===1?97:347)+384*Math.floor(v/512)
  return 4*((u&1023)+1024*((v&511)+(id===1?0:512)))
}
function patch(a,b,cellAt) {
  const ids=new Int8Array(25)
  let flags=0
  for(let j=-2,k=0;j<=2;j++) for(let i=-2;i<=2;i++,k++){
    const id=cellAt(a+i,b+j)
    if(!Number.isInteger(id)||id< -2||id>2) throw new RangeError('invalid ice ground id')
    ids[k]=id
    if(id>=0) flags|=1<<id
  }
  return {ids,flags}
}
// Continuous quadratic weights around a warped world coordinate. Ignore absent or
// non-receiving neighbours. Only the centre's unwarped cell grants permission.
function weights(ids,a,b,out) {
  const i=Math.floor(a+.5), j=Math.floor(b+.5)
  const u=a-i, v=b-j
  const l=.5*(.5-u)*(.5-u), m=.75-u*u, r=1-l-m
  const t=.5*(.5-v)*(.5-v), c=.75-v*v, d=1-t-c
  const h=6+i+j*5
  out[0]=out[1]=out[2]=out[3]=out[4]=0
  out[ids[h]+2]+=t*l;    out[ids[h+1]+2]+=t*m;  out[ids[h+2]+2]+=t*r
  out[ids[h+5]+2]+=c*l;  out[ids[h+6]+2]+=c*m;  out[ids[h+7]+2]+=c*r
  out[ids[h+10]+2]+=d*l; out[ids[h+11]+2]+=d*m; out[ids[h+12]+2]+=d*r
  const sum=out[2]+out[3]+out[4]
  out[2]/=sum;out[3]/=sum;out[4]/=sum
}
function check(args){
  const {data,width,height,origin,atlas,seed,cellAt,protectedAt}=args
  if(!Number.isSafeInteger(width)||!Number.isSafeInteger(height)||width<1||height<1||
    !Number.isInteger(seed)||seed<0||seed>4294967295||origin.length!==2||
    !Number.isSafeInteger(origin[0])||!Number.isSafeInteger(origin[1])||
    atlas.width!==1024||atlas.height!==1024||atlas.data.BYTES_PER_ELEMENT!==1||
    atlas.data.length!==4194304||data.BYTES_PER_ELEMENT!==1||data.length!==4*width*height||
    typeof cellAt!=='function'||typeof protectedAt!=='function'||data.buffer===atlas.data.buffer)
      throw new TypeError('ice ground expects native RGBA8, integer XY, uint32 seed and both real receiver callbacks')
}
export function paintGround(args) {
  check(args)
  const {data,width,height,origin:[ox,oy],seed,atlas,cellAt,protectedAt}=args
  const ink=atlas.data, patches=new Map(), w=new Float64Array(5)
  const stride=3+Math.ceil(width/64+height/32)
  const a0=Math.floor((ox-32)/64+(oy-16)/32)
  const b0=Math.floor((oy-16)/32-(ox+width-32)/64)
  let last=-1, item, changed=0
  for(let j=0,p=0;j<height;j++){
    const y=oy+j, row=(y+.5-16)/32
    for(let i=0;i<width;i++,p+=4){
      const x=ox+i
      if(!data[p+3]||protectedAt(x,y)) continue
      const dx=(x+.5-32)/64, a=row+dx, b=row-dx
      const A=Math.floor(a+.5), B=Math.floor(b+.5), key=(A-a0)+(B-b0)*stride
      if(key!==last){
        item=patches.get(key)
        if(!item){ item=patch(A,B,cellAt);patches.set(key,item) }
        last=key
      }
      if(item.ids[12]<0||item.flags===1) continue
      const pack=texel(1,x,y), rock=texel(2,x,y), drift=data[p+1], v=y+.326*x
      const rough=noise(x/67,v/24,6,seed), mid=noise(x/26,v/8,9,seed)
      const speck=noise(x/6,v/2.9,73,seed), fine=grain(x,y,71,seed)
      let press=item.flags===2?1:0, stone=item.flags===4?1:0
      if(!(press||stone)){
        const du=.157*rough+.092*mid+.054*speck+.027*fine
        const dv=.17*noise(x/43,v/10,34,seed)+.084*noise(x/21,v/5,31,seed)-.046*speck+.02*fine
        weights(item.ids,a-A+du,b-B+dv,w)
        const s=w[2],p1=w[3],s2=w[4]
        // The two native pigments advance at different rates over ridges of drift snow.
        const pc=clamp(.50+.009*(148-ink[pack+1])+.008*(186-drift)+.18*mid+.10*speck+.055*fine)
        const rc=clamp(.52+.012*(141-ink[rock+1])+.008*(179-drift)+.26*rough+.2*mid+.16*speck+.06*fine)
        const f=s*s, g=p1*p1*(.32+1.42*pc), h=s2*s2*(.18+1.72*rc)
        const sum=f+g+h
        const q=smooth(.045,.945,f/sum), r=smooth(.045,.945,g/sum), t=smooth(.05,.94,h/sum)
        press=r/(q+r+t);stone=t/(q+r+t)
      }
      if(press+stone===0) continue
      let pressLight=0, stoneLight=0
      if(press>0){
        // Broken pressure striae change direction in world space, without a track per cell.
        const aMark=noise(x/35,(y-x*.5)/1.25,39,seed)
        const bMark=noise(x/27,(y+x*.5)/1.05,113,seed)
        const drag=lerp(aMark,bMark,smooth(-.6,.55,rough+.48*mid))
        const edge=4*press*(1-press)
        const grit=edge*(-34*smooth(.24,.65,noise(x/1.25,y/1.05,24,seed)*.64+fine*.42)
                           +13*smooth(.52,.98,grain(x,y+1,71,seed)))
        pressLight=3.5*rough+2*fine+9.5*drag+grit+9*edge*smooth(-.4,1,mid+speck*.48)
      }
      if(stone>0){
        const frost=clamp(.08+.16*noise(x/12,(x*.32+y)/3.4,88,seed)+.18*mid)*smooth(-4,9,drift-174)
        stone*=1-frost
        stoneLight=2*fine+6*rough+4+9*noise(x/21,v/4,212,seed)+5*speck+(smooth(132,182,ink[rock+1])-.4)*8
      }
      const snow=1-press-stone
      let diff=0
      for(let k=0;k<3;k++){
        const old=data[p+k]
        const val=byte(old*snow+(ink[pack+k]+pressLight+(k===2?2:0))*press+
          (ink[rock+k]+stoneLight+3-4*k)*stone)
        diff|=old^val;data[p+k]=val
      }
      if(diff)changed++
    }
  }
  return changed
}

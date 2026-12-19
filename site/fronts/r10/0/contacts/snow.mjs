import {book,artSheet} from '/codex-rts-play/fronts/r10/0/icefield-brush/seasonal.mjs'
import {pigment} from "./pigment.mjs"
const pins=[{"route":"/icefield-brush/contact-three-v1/edge.png","sha256":"3793cb7d2343a802adc5fc19373d5f07bbf3a9bfa7c16f02e886bea55d1cf6b7","bytes":16430},{"route":"/icefield-brush/contact-three-v1/registration.json","sha256":"f6086c7ed3cd084b8ab3d9902029001c26d0f81ca7b86603c3904fae5d806cb5","bytes":7393}];
const exactOwner=new Map(Object.entries({"/codex-rts-play/assets/rts/base-comsat-lifecycle/art-11-55b-v1/1x/base-healthy-idle-owner-mask.webp":[],"/codex-rts-play/assets/rts/base-comsat-lifecycle/art-11-55b-v1/2x/base-healthy-idle-owner-mask.webp":[76968,76974,76976,77353,77743,78507,78881,80034,80036,80037,80043,80047,80417,80421,80794,80799,81181,81189,81947,81957,82331,84241,84624,84633,84635,84637,85009,85013,85393,85396,85774,87307,88071,88079,88841,89220,90754,90755,97858,98235,99372,99379,99755,100515,100522,102791,103933,104307,104309,104311,105067,105070,106199,106948,107331,107337,107713,107722,108089,108462,108478,109232,109236,109982,109997,110670,110738,111059,111134,111446,111456,111458,111462,111503,111505,111513,111873,112201,112228,112231,112248,112259,112260,112267,112584,112611,112965,112966,112996,113009,113015,113027,113028,113352,113353,113733,113735,113750,114126,114162,114544],"/codex-rts-play/assets/rts/art/supply-depot-11-57s-water-tank-lifecycle-v1-1/1x/healthy-idle/owner-mask.webp":[],"/codex-rts-play/assets/rts/art/supply-depot-11-57s-water-tank-lifecycle-v1-1/2x/healthy-idle/owner-mask.webp":[],"/codex-rts-play/code-12-50m-barracks-hud-v1/barracks/healthy-idle-owner-1x.webp":[],"/codex-rts-play/code-12-50m-barracks-hud-v1/barracks/healthy-idle-owner-2x.webp":[]}).map(([k,v])=>[k,new Set(v)]));
import {decodeApprovedPng} from '/codex-rts-play/fronts/r10/0/frontier-relief/straight-png.mjs'
async function fetchPin(pin){
 const response=await fetch(pin.route)
 if(!response.ok)throw Error(pin.route)
 const payload=await response.arrayBuffer()
 const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',payload)),v=>v.toString(16).padStart(2,'0')).join('')
 if(hash!==pin.sha256||payload.byteLength!==pin.bytes)throw Error('Unverified ice contact')
 return payload
}
const [png,json]=await Promise.all(pins.map(fetchPin)),atlas=await decodeApprovedPng(png)
const {units}=JSON.parse(new TextDecoder().decode(json))
if(atlas.width!==489||atlas.height!==140)throw Error('Ice contact size')
const log=window.iceContactReadback={active:[],draws:0},cache=new Map()
let scene
export function invalidate(){reset64();reset32();scene=null}
export function begin(world,frames,generation,visible){
 if(scene?.world.mapData!==world.mapData)cache.clear()
 scene={world,frames,generation,visible}
 reset64();reset32();log.active=[]
}
function has(r,x,y){return r&&r[0]<=x&&r[1]<=y&&x<r[0]+r[2]&&y<r[1]+r[3]}
function supported(scene,x,y){
 const ox=Math.floor(x/640)*640,oy=Math.floor(y/480)*480
 const raster=scene.frames.find(f=>f.origin[0]===ox&&f.origin[1]===oy)?.raster
 if(!raster)return false
 const i=(y-oy)*640+x-ox,id=raster.owners[i],t=scene.world.mapData.tiles[id]
 return raster.parts[i]===1&&Math.abs(raster.depth[i]-y-.5)<.001&&t&&!t.elevation&&!t.grade&&!t.rampDirection&&!t.isRamp&&t.type!=='rock'&&t.surface!=='rock'&&(!scene.visible||scene.visible(id,x,y))
}
if(Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",atlas.data)),v=>v.toString(16).padStart(2,"0")).join("")!=="5a5a06ac1a002b0cc46f94764535e4c5cc596faaf7ca572557feed84ad05a901")throw Error("Unverified straight snow pixels");
// One read-only tap on the existing projector. Never draw to the shadow surface.
export function originalShadow(map,{jobs,legacyJobs,density}){
 if(scene?.world.mapData===map)scene.shadow={jobs:[...legacyJobs,...jobs],density}
}
function light(job,s,x,y){
 if(!job)return 1
 const u=x-job.x,v=y-job.y
 if(job.z!==0||u<0||u>=job.w||v<0||v>=job.h)return 1
 if(job.legacy){
  const q=4*(Math.floor(v)*job.w+Math.floor(u))+3
  return (1-job.legacy.contact[q]/255)*(1-job.legacy.cast[q]/255)
 }
 const i=Math.floor(s*v)+Math.floor(s/2),j=Math.floor(s*u)+Math.floor(s/2)
 return 1-job.coverage[i*job.w*s+j]
}

const fixedPins=[{"route":"/icefield-brush/contact-fixed-five-v1/edge.png","sha256":"f86bcafa1eea2ea764b2c62f7af06bdcd45e9bb5e78606179adf58fbfb034f3d","bytes":17205},{"route":"/icefield-brush/contact-fixed-five-v1/registration.json","sha256":"948ce80b35de641c89b395843460d873f45fbacabb5058f902b7f7f930be9a2f","bytes":11925}]
const [fixedPng,fixedMeta]=await Promise.all(fixedPins.map(fetchPin))
const fixedAtlas=await decodeApprovedPng(fixedPng)
const fixedUnits=JSON.parse(new TextDecoder().decode(fixedMeta)).units
if(fixedAtlas.width!==402||fixedAtlas.height!==188||
 Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',fixedAtlas.data)),v=>v.toString(16).padStart(2,'0')).join('')!=='bed455695a31e2878d2141e8f16cc2a92c7f062ac96e616d6b68f5e7c47303b1')throw Error('Unverified fixed snow pixels')
for(const [k,indices] of Object.entries({"/codex-rts-play/assets/rts/art/bunker-11-51a-gray-roof-v1/1x/healthy-idle-gray-roof-owner-mask-1x.png":[],"/codex-rts-play/assets/rts/art/bunker-11-51a-gray-roof-v1/2x/healthy-idle-gray-roof-owner-mask-2x.png":[],"/codex-rts-play/assets/rts/art/refinery-11-57h-lifecycle-v2/media/healthy-idle-1x-mask.webp":[],"/codex-rts-play/assets/rts/art/refinery-11-57h-lifecycle-v2/media/healthy-idle-2x-mask.webp":[],"/codex-rts-play/assets/rts/art/academy-11-57k-lifecycle-v1/media/healthy-idle-1x-mask.webp":[],"/codex-rts-play/assets/rts/art/academy-11-57k-lifecycle-v1/media/healthy-idle-2x-mask.webp":[],"/codex-rts-play/assets/rts/art/missile-turret-base-11-57m-lifecycle-v1/approved/1x/lower-mask.webp":[],"/codex-rts-play/assets/rts/art/missile-turret-base-11-57m-lifecycle-v1/approved/2x/lower-mask.webp":[],"/codex-rts-play/assets/rts/art/armory-11-57i-lifecycle-v1-2/media/healthy-idle-1x-mask.webp":[],"/codex-rts-play/assets/rts/art/armory-11-57i-lifecycle-v1-2/media/healthy-idle-2x-mask.webp":[]}))exactOwner.set(k,new Set(indices))


const flyingPins=[{"route":"/icefield-brush/contact-flying-four-v1/edge.png","sha256":"3158d5f875098db52220bbf7afb94459e9673f53f7ec98d3b8a34d24f7d081bc","bytes":17722},{"route":"/icefield-brush/contact-flying-four-v1/registration.json","sha256":"4c29561ac329c767d1fe20774490eae77339f2a4beb82780ef284aa875618cbc","bytes":13181}]
const [flyingPng,flyingMeta]=await Promise.all(flyingPins.map(fetchPin))
const flyingAtlas=await decodeApprovedPng(flyingPng)
const flyingUnits=JSON.parse(new TextDecoder().decode(flyingMeta)).units
if(flyingAtlas.width!==435||flyingAtlas.height!==218||
 Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',flyingAtlas.data)),v=>v.toString(16).padStart(2,'0')).join('')!=='26c863dede860e19cfd65ac4eaaf3ceaafa3483ec4bbc24b057e930ad5046a3a')throw Error('Unverified flying snow pixels')
for(const [k,indices] of Object.entries({"/codex-rts-play/assets/rts/art/engineering-bay-11-57j-lifecycle-v1/media/healthy-idle-1x-mask.webp":[],"/codex-rts-play/assets/rts/art/engineering-bay-11-57j-lifecycle-v1/media/healthy-idle-2x-mask.webp":[],"/codex-rts-play/assets/rts/art/factory-workshop-11-57e-v3/1x/factory/healthy-idle/owner-mask.webp":[],"/codex-rts-play/assets/rts/art/factory-workshop-11-57e-v3/2x/factory/healthy-idle/owner-mask.webp":[],"/codex-rts-play/assets/rts/art/starport-control-tower-11-57f-v1/1x/starport/healthy-idle/mask.webp":[],"/codex-rts-play/assets/rts/art/starport-control-tower-11-57f-v1/2x/starport/healthy-idle/mask.webp":[],"/codex-rts-play/assets/rts/art/science-facility-11-57q-lifecycle-v1/1x/healthy-idle-mask.webp":[],"/codex-rts-play/assets/rts/art/science-facility-11-57q-lifecycle-v1/2x/healthy-idle-mask.webp":[]}))exactOwner.set(k,new Set(indices))


const addonPins=[{"route":"/icefield-brush/contact-addon-six-v1/edge.png","sha256":"bffe6c3710d9bb2747a3c236787a983106b892461a72637295c43ba6c180a99d","bytes":20686},{"route":"/icefield-brush/contact-addon-six-v1/registration.json","sha256":"478cfe3d8250329cdd7f45d089473141e9740717f0731105e04a9ae0c4cc2715","bytes":16137}]
const [addonPng,addonMeta]=await Promise.all(addonPins.map(fetchPin))
const addonAtlas=await decodeApprovedPng(addonPng)
const addonUnits=JSON.parse(new TextDecoder().decode(addonMeta)).units
if(addonAtlas.width!==258||addonAtlas.height!==165||
 Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',addonAtlas.data)),v=>v.toString(16).padStart(2,'0')).join('')!=='991251d511118c855c19c228128fcab229dbed1945be73d35ab37b11839fb53f')throw Error('Unverified addon snow pixels')
for(const [k,indices] of Object.entries({"/codex-rts-play/assets/rts/art/factory-workshop-11-57e-v3/1x/workshop/healthy-idle/owner-mask.webp":[],"/codex-rts-play/assets/rts/art/factory-workshop-11-57e-v3/2x/workshop/healthy-idle/owner-mask.webp":[],"/codex-rts-play/assets/rts/art/control-tower-11-57r-lifecycle-v1/1x/healthy-idle/owner-mask.webp":[],"/codex-rts-play/assets/rts/art/control-tower-11-57r-lifecycle-v1/2x/healthy-idle/owner-mask.webp":[],"/codex-rts-play/assets/rts/base-comsat-lifecycle/art-11-55b-v1/1x/comsat-healthy-idle-owner-mask.webp":[],"/codex-rts-play/assets/rts/base-comsat-lifecycle/art-11-55b-v1/2x/comsat-healthy-idle-owner-mask.webp":[21828,22242,22655,22861,22867,22869,23078,23489,24190,24191,24619,24734,24741,24949,25037,25041,25044,25365,25459,25464,25568,25677,25884,26094,26195,26306,26398,26403,26516,26611,26728,26735,26810,26822,26945,27152,27154,27156,27229,27234,27235,27365,27641,27650,27653,27788,27853,27857,28006,28007,28055,28265,28271,28427,28473,28689,28874,29077,29271,29285,29515,29521,29697,29699,29704,29709,29915,29917,30122,30132],"/codex-rts-play/assets/rts/art/nuclear-r2/1x/healthy-idle-owner-mask.webp":[],"/codex-rts-play/assets/rts/art/nuclear-r2/2x/healthy-idle-owner-mask.webp":[23513,23518,23930,23939,24359,24568,24776,24779,24993,25192,25194,25822,25833,26673,26870,27192,27293,27299,27618,27716,28042,28135,28254,28464,28468,28469,28556,28900,28976,29112,29188,29390,29399,29608,29614,29748,29750,29759,29964,30024,30026,30186,30188,30631,30641,30656,30873,31045,31046,31048,31064,31072,31250,31256,31266,31501,31688,31892,31908,32111,32116,32126],"/codex-rts-play/assets/rts/art/physics-lab-11-57n-lifecycle-v1/1x/healthy-idle-mask.webp":[],"/codex-rts-play/assets/rts/art/physics-lab-11-57n-lifecycle-v1/2x/healthy-idle-mask.webp":[55158,55161,55464,55470,55770,56088,56406,57010,57019,57023,57630,57641,57643,58251,58562,59367,59368,59493,59497,60118,60123,60316,60628,60738,61053,61055,61258,61881,61978,62194,62196,62826,63144,63148,63448,63454,63530,63769,63776,63834,63839,64392,64397,64402,64454,64706,64707,65029,65031,65344,65388,65701,66316,66635,66636,66922,66941,67216,67852,67856,68158,68488,68789,68799],"/codex-rts-play/assets/rts/art/covert-ops-11-56c/1x/healthy-idle-owner-mask.webp":[],"/codex-rts-play/assets/rts/art/covert-ops-11-56c/2x/healthy-idle-owner-mask.webp":[]}))exactOwner.set(k,new Set(indices))

export function draw(ctx,b,stage,frame){
 if(stage!=="healthy-idle"&&book.states[b.type]?.[stage])return seasonal(ctx,b,stage,frame)
 const addon=addonUnits[b.type],flight=addon??flyingUnits[b.type],fixed=flight??fixedUnits[b.type],u=fixed??units[b.type],sheet=addon?addonAtlas:flight?flyingAtlas:fixed?fixedAtlas:atlas
 if(flight){
  const frameDensity=frame.density,reg=frameDensity===2?flight.two:flight.frame
  if(!Number.isFinite(frame.screenLeft)||!Number.isFinite(frame.screenTop))return
  // Recover the reference crop before rounding to world pixels. The owner mask stays at source density.
  frame={...frame,route:frame.route?.url??frame.route,maskRoute:frame.maskRoute?.url??frame.maskRoute,
   referenceLeft:frame.screenLeft+(reg.sourceAnchor[0]/frameDensity-flight.frame.sourceAnchor[0]),
   referenceTop:frame.screenTop+(reg.sourceAnchor[1]/frameDensity-flight.frame.sourceAnchor[1])}
 }
 if(!scene||!u||stage!==u.state||b.hp<=0||b.construction||b.flight&&b.flight.phase!=='grounded'||b.fogMemoryObservedAtSeconds!=null||ctx.globalAlpha!==1)return
 const {density:d,ownerImage:mask,route,maskRoute,referenceLeft,referenceTop}=frame
 if(fixed&&d!==1&&d!==2)return;const source=d===2?u.two:u.frame
 if(!mask||source.route!==route||maskRoute!==source.mask||mask.naturalWidth!==source.size[0]||mask.naturalHeight!==source.size[1])return
 const {world,frames,generation,shadow}=scene,{camera:cam,mapData:map}=world
 const X=addon?Math.round(frame.screenLeft+cam.cameraX+source.sourceAnchor[0]/d)-u.frame.anchor[0]:Math.round(referenceLeft+cam.cameraX)
 const Y=addon?Math.round(frame.screenTop+cam.cameraY+source.sourceAnchor[1]/d)-u.frame.anchor[1]:Math.round(referenceTop+cam.cameraY)
 const x=X+u.frame.anchor[0],y=Y+u.frame.anchor[1]
 if(b.type!=='supply-depot'&&scene.shadow?.jobs.some(j=>j.id===b.id&&j.z>0))return elevated(ctx,b,frame,u,sheet,x,y)
 if(b.type==='supply-depot'&&y===Math.round(b.y)-64)return contact64(ctx,b,frame,u,x,y)
 if(b.type==='supply-depot'&&Math.abs(b.y-y)>.5)return contact32(ctx,b,frame,u,x,y)
 if(addon){
  // Validate against the engine projection, never translate an already positioned sprite twice.
  const delta=frame.visualOffset?.(b,world.buildings)??{x:0,y:0}
  if(Math.abs(b.y+delta.y-y)>.501||Math.abs(b.x+delta.x-x)>.501)return
 }else if(Math.abs(b.y-y)>.5||Math.abs(b.x-x)>1)return
 const left=x+u.offsetFromGround[0],top=y+u.offsetFromGround[1],rects=[u.rects.wind,u.rects.packed,u.rects.rock],w=rects[0][2],h=rects[0][3]
 const job=shadow?.jobs.find(j=>j.id===b.id),sd=shadow?.density??1
 if(addon&&!job)return;let key=[b.type,x,y,d,stage,generation,map.terrainVersion,sd,job?.stage,job?.x,job?.y,...frames.map(f=>f.origin.join())].join('/')
 let entry=cache.get(b.id)
 if(entry?.key!==key){
  const maskPixels=exactOwner.get(maskRoute),canvas=document.createElement('canvas');canvas.width=w*d;canvas.height=h*d
  const c=canvas.getContext('2d'),img=c.createImageData(w*d,h*d)
  const accounts={id:b.id,type:b.type,left,top,body:[X,Y],screen:[frame.screenLeft,frame.screenTop],translate:[frame.translateX??0,frame.translateY??0],d,sd,shadow:job?.stage,pixels:0,guard:0,extended:0,blocked:0,mix:[0,0,0],mixed:0,dark:0}
  const start=rects.map(([sx,sy])=>4*(sy*sheet.width+sx)),ink=sheet.data
  const pigmentData=pigment(map,left,top,w,h,i=>!!ink[start[0]+((i%w+Math.floor(i/w)*sheet.width)*4)+3]||!!ink[start[1]+((i%w+Math.floor(i/w)*sheet.width)*4)+3]||!!ink[start[2]+((i%w+Math.floor(i/w)*sheet.width)*4)+3])
  const at=(a,v)=>light(job,sd,X+a,Y+v)
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
   const idx=(j*w+i)*4,p=pigmentData[idx],r=pigmentData[idx+2]
   const offset=(j*sheet.width+i)*4,s=start[0]+offset,t=start[1]+offset,f=start[2]+offset
   const sw=(255-p-r)*ink[s+3],sp=p*ink[t+3],sr=r*ink[f+3],sum=sw+sp+sr,alpha=Math.round(sum/255)
   if(!alpha)continue
   const a=left+i-X,v=top+j-Y
   if(u.guardsXYWH?.some(r=>has(r,a,v))||has(u.guardXYWH,a,v)||has(u.attachmentGuardXYWH,a,v)||!supported(scene,left+i,top+j)){accounts.blocked++;continue}
   const row=u.footYByX[a]
   let l
   if(row==null||row<0||v>row)l=at(a,v)
   else{
    const mid=at(a,row),side=q=>u.footYByX[q]!=null&&Math.abs(u.footYByX[q]-row)<=1?at(q,u.footYByX[q]):mid
    l=(side(a-1)+2*mid+side(a+1))*.25
   }
   const ch=k=>Math.round(Math.round((sw*ink[s+k]+sp*ink[t+k]+sr*ink[f+k])/(sum/255*255))*l)
   const color=[ch(0),ch(1),ch(2),alpha]
   for(let k=0;k<d;k++)for(let h2=0;h2<d;h2++){
    const xx=source.anchor[0]+(i+u.offsetFromGround[0])*d+h2,yy=source.anchor[1]+(j+u.offsetFromGround[1])*d+k
    if(addon&&d===2&&source.guardsXYWH?.some(r=>has(r,xx,yy))){accounts.guard++;continue}
    if(xx>=0&&yy>=0&&xx<mask.naturalWidth&&yy<mask.naturalHeight&&maskPixels.has(yy*mask.naturalWidth+xx)){accounts.guard++;continue}
    img.data.set(color,((j*d+k)*w*d+i*d+h2)*4)
    if(a<0||a>=u.frame.size[0]||v<0||v>=u.frame.size[1])accounts.extended++
    if(l<1)accounts.dark++
    if(Math.max(p,r,255-p-r)<255)accounts.mixed++
    accounts.mix[0]+=255-p-r;accounts.mix[1]+=p;accounts.mix[2]+=r
    accounts.pixels++
   }
  }
  if(sessionStorage.getItem("contactRefinementFixture")==="true"){const seen=window.snowProof??=new Map();seen.set(b.id,{rgba:img.data,accounts})}
  c.putImageData(img,0,0);entry={key,canvas,readback:accounts};cache.set(b.id,entry)
 }
 if(entry.readback.pixels){ctx.drawImage(entry.canvas,left-cam.cameraX-(frame.translateX??0),top-cam.cameraY-(frame.translateY??0),w,h);log.draws++;log.active.push(entry.readback)}
}

// ART 11.59I • separate elevated receiver. Only the source metadata is immutable.
// The scratch canvas is never displayed unless every current-frame test succeeds.
const scratch32=document.createElement('canvas')
scratch32.width=109;scratch32.height=37
const paint32=scratch32.getContext('2d'),image32=paint32.createImageData(109,37)
const pilot=window.pilot32={frames:0,draws:0,active:[],last:null}
function reset32(){pilot.frames++;pilot.active=[];pilot.last=null}
function contact32(ctx,b,frame,u,x,y){
 const {world,shadow,visible,frames}=scene,{mapData:m,camera:cam}=world
 const gx=Math.round(b.x),gy=Math.round(b.y)-32, X=gx-56,Y=gy-40
 const r=pilot.last={id:b.id,g:[gx,gy],ref:[x,y],reason:'host',pixels:0,extended:0,dark:0,ridge:0,taps:0,outsideTaps:0,substitute:0,guard:0}
 if(m.terrainTheme?.skin!=='icefield-free-brush-private-v1'||b.owner!=='player'||b.hp!==500||b.maxHp!==500||
 b.footprintWidth!==3||b.footprintHeight!==2||frame.density!==1||x!==gx||y!==gy||ctx.globalCompositeOperation!=='source-over')return
 const job=shadow?.jobs.find(j=>j.id===b.id)
 r.reason='shadow'
 if(!job||shadow.density!==1||job.owner!==b.owner||job.z!==32||job.key!=='supply-depot/full'||job.stage!=='healthy-idle'||
 job.x!==gx-61||job.y!==gy-20||job.w!==127||job.h!==57||job.coverage?.length!==127*57)return
 const A=(gx-32)/64+(gy+16)/32,B=(gy+16)/32-(gx-32)/64
 r.reason='interior'
 if(!Number.isInteger(A)||!Number.isInteger(B-.5))return
 const index=(a,v)=>{const row=a+v,col=a-Math.ceil(row/2);return row>=0&&row<m.height&&col>=0&&col<m.width?row*m.width+col:-1}
 const owners=new Set(),surface=new Set(),blocks=new Set()
 const nw=(m.tiles[index(A-2,B-.5)]?.elevation??0)===0
 const se=!nw&&(m.tiles[index(A+2,B-.5)]?.elevation??0)===0
 const rim=classifyRim(m,A,B,index,32)
 if(rim){
  if(b.x!==gx||b.y!==gy+32||!checkRim(m,A,B,index,owners,gx,gy,job,shadow,frames,visible,r,rim))return
 }else if(nw||se){
  if(b.x!==gx||b.y!==gy+32||!onStraight32(m,A,B,index,owners,gx,gy,job,shadow,frames,visible,r,se))return
 }else for(let a=A-2;a<=A+2;a++)for(let v=B-1.5;v<=B+1.5;v++){
  const id=index(a,v),t=m.tiles[id]
  if(!t||t.type!=='dirt'||t.elevation!==4||t.grade||t.isRamp||t.rampDirection||t.surface||t.object||t.obstacle||
   (m.terrainTheme.iceGround?.[id]??'0')!=='0')return
  if(Math.abs(a-A)<2&&Math.abs(v-B)<1)owners.add(id)
 }
 function supports(x,y){
  const ox=Math.floor(x/640)*640,oy=Math.floor(y/480)*480
  const raster=frames.find(f=>f.origin[0]===ox&&f.origin[1]===oy)?.raster
  if(!raster)return false
  const i=(y-oy)*640+x-ox,id=raster.owners[i],u=(x+.5-32)/64,v=(y+.5+16)/32
  if(!owners.has(id)||index(Math.round(v+u),Math.round(v-u))!==id||raster.parts[i]!==2||raster.depth[i]!==y+.5+64)return false
  if(visible&&(!visible(id,x,y+32)||!visible(id,32+32*(Math.round(v+u)-Math.round(v-u)),16+16*(Math.round(v+u)+Math.round(v-u)))))return false
  surface.add(id);blocks.add(ox+','+oy);return true
 }
 function transmission(a,v){
  const wx=X+a,wy=Y+v,i=wx-job.x,j=wy-job.y
  r.taps++
  if(a<2||a>=111)r.outsideTaps++
  if(i<0||i>=job.w||j<0||j>=job.h||!supports(wx,wy))return NaN
  return 1-job.coverage[j*job.w+i]
 }
 const mask=exactOwner.get(frame.maskRoute),ink=atlas.data,out=image32.data
 r.reason='surface'
 if(!mask)return
 out.fill(0)
 for(let j=0;j<37;j++)for(let i=0;i<109;i++){
  const src=((58+j)*489+1+i)*4,alpha=ink[src+3]
  if(!alpha)continue
  const a=i+2,v=j+35,line=u.footYByX[a]
  if(v>=67)r.extended++
  else if(mask.has(v*112+a)||has(u.guardXYWH,a,v)||has(u.attachmentGuardXYWH,a,v)){r.guard++;if(rim||nw||se)return;continue}
  if(!supports(X+a,Y+v))return
  let T
  if(v>line)T=transmission(a,v)
  else{
   const mid=transmission(a,line)
   const side=q=>{const h=u.footYByX[q];if(h==null||Math.abs(h-line)>1){r.substitute++;return mid}return transmission(q,h)}
   T=(side(a-1)+2*mid+side(a+1))/4;r.ridge++
  }
  if(!(T>=0&&T<=1))return
  const dest=4*(109*j+i)
  for(let k=0;k<3;k++)out[dest+k]=Math.round(ink[src+k]*T)
  out[dest+3]=alpha;r.pixels++;if(T<1)r.dark++
 }
 if(!r.pixels)return
 paint32.putImageData(image32,0,0)
 const left=gx-54,top=gy-5
 ctx.drawImage(scratch32,left-cam.cameraX-(frame.translateX??0),top-cam.cameraY-(frame.translateY??0),109,37)
 Object.assign(r,{reason:'draw',type:b.type,left,top,body:[X,Y],blocks:[...blocks],owners:[...surface]})
 pilot.draws++;pilot.active.push(r);log.draws++;log.active.push(r)
 if(sessionStorage.getItem('contactRefinementFixture')==='true')(window.snowProof??=new Map()).set(b.id,{rgba:out.slice(),accounts:r})
}

// ART 11.59I • separate elevated receiver. Only the source metadata is immutable.
// The scratch canvas is never displayed unless every current-frame test succeeds.
const scratch64=document.createElement('canvas')
scratch64.width=109;scratch64.height=37
const paint64=scratch64.getContext('2d'),image64=paint64.createImageData(109,37)
const pilotHigh=window.pilot64={frames:0,draws:0,active:[],last:null}
function reset64(){pilotHigh.frames++;pilotHigh.active=[];pilotHigh.last=null}
function contact64(ctx,b,frame,u,x,y){
 const {world,shadow,visible,frames}=scene,{mapData:m,camera:cam}=world
 const gx=Math.round(b.x),gy=Math.round(b.y)-64, X=gx-56,Y=gy-40
 const r=pilotHigh.last={height:64,depthOffset:128,part:2,extendedLight:[], id:b.id,g:[gx,gy],ref:[x,y],reason:'host',pixels:0,extended:0,dark:0,ridge:0,taps:0,outsideTaps:0,substitute:0,guard:0}
 if(m.terrainTheme?.skin!=='icefield-free-brush-private-v1'||b.owner!=='player'||b.hp!==500||b.maxHp!==500||
 b.footprintWidth!==3||b.footprintHeight!==2||frame.density!==1||x!==gx||y!==gy||ctx.globalCompositeOperation!=='source-over')return
 const job=shadow?.jobs.find(j=>j.id===b.id)
 r.reason='shadow'
 if(!job||shadow.density!==1||job.owner!==b.owner||job.z!==64||job.key!=='supply-depot/full'||job.stage!=='healthy-idle'||
 job.x!==gx-61||job.y!==gy-20||job.w!==127||job.h!==57||job.coverage?.length!==127*57)return
 const A=(gx-32)/64+(gy+48)/32,B=(gy+48)/32-(gx-32)/64
 r.shadow=[job.x,job.y,job.z];r.reason='interior'
 if(!Number.isInteger(A)||!Number.isInteger(B-.5))return
 const index=(a,v)=>{const row=a+v,col=a-Math.ceil(row/2);return row>=0&&row<m.height&&col>=0&&col<m.width?row*m.width+col:-1}
 const owners=new Set(),surface=new Set(),blocks=new Set()
 const nw=(m.tiles[index(A-2,B-.5)]?.elevation??0)===0
 const rim=classifyRim(m,A,B,index,64)
 if(rim){
  if(b.x!==gx||b.y!==gy+64||!checkRim(m,A,B,index,owners,gx,gy,job,shadow,frames,visible,r,rim))return
 }else if(nw){
  if(b.x!==gx||b.y!==gy+64||!onNorthwest64(m,A,B,index,owners,gx,gy,job,shadow,frames,visible,r))return
 }else for(let a=A-2;a<=A+2;a++)for(let v=B-1.5;v<=B+1.5;v++){
  const id=index(a,v),t=m.tiles[id]
  if(!t||t.type!=='dirt'||t.elevation!==8||t.grade||t.isRamp||t.rampDirection||t.surface||t.object||t.obstacle||
   (m.terrainTheme.iceGround?.[id]??'0')!=='0')return
  if(Math.abs(a-A)<2&&Math.abs(v-B)<1)owners.add(id)
 }
 function supports(x,y){
  const ox=Math.floor(x/640)*640,oy=Math.floor(y/480)*480
  const raster=frames.find(f=>f.origin[0]===ox&&f.origin[1]===oy)?.raster
  if(!raster)return false
  const i=(y-oy)*640+x-ox,id=raster.owners[i],u=(x+.5-32)/64,v=(y+.5+48)/32
  if(!owners.has(id)||index(Math.round(v+u),Math.round(v-u))!==id||raster.parts[i]!==2||raster.depth[i]!==y+.5+128)return false
  if(visible&&(!visible(id,x,y+64)||!visible(id,32+32*(Math.round(v+u)-Math.round(v-u)),16+16*(Math.round(v+u)+Math.round(v-u)))))return false
  surface.add(id);blocks.add(ox+','+oy);return true
 }
 function transmission(a,v){
  const wx=X+a,wy=Y+v,i=wx-job.x,j=wy-job.y
  r.taps++
  if(a<2||a>=111){r.outsideTaps++;r.extendedLight.push([wx,wy])}
  if(i<0||i>=job.w||j<0||j>=job.h||!supports(wx,wy))return NaN
  return 1-job.coverage[j*job.w+i]
 }
 const mask=exactOwner.get(frame.maskRoute),ink=atlas.data,out=image64.data
 r.reason='surface'
 if(!mask)return
 out.fill(0)
 for(let j=0;j<37;j++)for(let i=0;i<109;i++){
  const src=((58+j)*489+1+i)*4,alpha=ink[src+3]
  if(!alpha)continue
  const a=i+2,v=j+35,line=u.footYByX[a]
  if(v>=67)r.extended++
  else if(mask.has(v*112+a)||has(u.guardXYWH,a,v)||has(u.attachmentGuardXYWH,a,v)){r.guard++;if(rim||nw)return;continue}
  if(!supports(X+a,Y+v))return
  let T
  if(v>line)T=transmission(a,v)
  else{
   const mid=transmission(a,line)
   const side=q=>{const h=u.footYByX[q];if(h==null||Math.abs(h-line)>1){r.substitute++;return mid}return transmission(q,h)}
   T=(side(a-1)+2*mid+side(a+1))/4;r.ridge++
  }
  if(!(T>=0&&T<=1))return
  const dest=4*(109*j+i)
  for(let k=0;k<3;k++)out[dest+k]=Math.round(ink[src+k]*T)
  out[dest+3]=alpha;r.pixels++;if(T<1)r.dark++
 }
 if(!r.pixels)return
 paint64.putImageData(image64,0,0)
 const left=gx-54,top=gy-5
 ctx.drawImage(scratch64,left-cam.cameraX-(frame.translateX??0),top-cam.cameraY-(frame.translateY??0),109,37)
 Object.assign(r,{reason:'draw',type:b.type,left,top,body:[X,Y],blocks:[...blocks],owners:[...surface]})
 pilotHigh.draws++;pilotHigh.active.push(r);log.draws++;log.active.push(r)
 if(sessionStorage.getItem('contactRefinementFixture')==='true')(window.snowProof??=new Map()).set(b.id,{rgba:out.slice(),accounts:r})
}

// Only opposite straight edges share the 32 px receiver test.
function onStraight32(m,A,B,index,owners,gx,gy,job,shadow,frames,visible,r,se){
 if(!visible||!Number.isInteger(A)||!Number.isInteger(B-.5)||job.type!=='supply-depot'||
    shadow.jobs.filter(j=>j.id===job.id).length!==1)return
 const valid=new Set(),theme=m.terrainTheme
 for(let a=A-2;a<=A+2;a++)for(let v=B-1.5;v<=B+1.5;v++){
  const id=index(a,v),t=m.tiles[id],low=a===(se?A+2:A-2)
  if(id<0||!t||t.type!=='dirt'||(t.elevation??0)!==(low?0:4)||t.grade||t.isRamp||t.rampDirection||t.rampSegment||
     t.rampStyle||t.surface||t.soil||t.blocksSight||t.object||t.obstacle||theme.abyssCells?.includes(id)||
     (theme.iceGround?.[id]??'0')!=='0'||window.iceObjects.reserved(m,id))return
  if(!low)valid.add(id)
  if(Math.abs(a-A)<2&&Math.abs(v-B)<1)owners.add(id)
 }
 if(valid.size!==16||owners.size!==6)return
 r.branch=se?'se':'nw';r.reason='receiver'
 // Positive coverage must survive the native projector at the original pixel.
 // No shadow canvas is synthesized. Transparent padding may extend off the ledge.
 const lit=new Set(),other=shadow.jobs.filter(j=>j!==job&&j.x<job.x+job.w&&j.x+j.w>job.x&&j.y<job.y+job.h&&j.y+j.h>job.y)
 let raster,ox=-1,oy=-1,total=0
 for(let n=0;n<job.coverage.length;n++){
  const weight=job.coverage[n];if(weight===0)continue
  if(!(weight>0&&weight<=1))return
  const X=job.x+n%127,Y=job.y+Math.floor(n/127),cx=Math.floor(X/640)*640,cy=Math.floor(Y/480)*480
  if(cx!==ox||cy!==oy){
   ox=cx;oy=cy;raster=frames.find(f=>f.origin[0]===ox&&f.origin[1]===oy)?.raster
   if(!raster)return
   lit.add(ox+','+oy)
  }
  const k=(Y-oy)*640+X-ox,id=raster.owners[k],u=(X+.5-32)/64,v=(Y+.5+16)/32,a=Math.round(v+u),b=Math.round(v-u)
  if(!valid.has(id)||index(a,b)!==id||raster.parts[k]!==2||raster.depth[k]!==Y+.5+64||
    weight<=(raster.shade?.[k]??0)/255||!visible(id,X,Y+32)||!visible(id,32+32*(a-b),16+16*(a+b)))return
  for(const j of other)if(X>=j.x&&Y>=j.y&&X<j.x+j.w&&Y<j.y+j.h&&
     (j.legacy||!j.coverage||j.coverage[(Y-j.y)*j.w+X-j.x]>0))return
  total++
 }
 r.received=total;r.shadowBlocks=[...lit]
 return total>0
}

// NW only. The existing 64 px interior branch remains the sole interior renderer.
function onNorthwest64(m,A,B,index,owners,gx,gy,job,shadow,frames,visible,r){
 if(!visible||!Number.isInteger(A)||!Number.isInteger(B-.5)||job.type!=='supply-depot'||
    shadow.jobs.filter(j=>j.id===job.id).length!==1)return
 const valid=new Set(),theme=m.terrainTheme
 for(let a=A-2;a<=A+2;a++)for(let v=B-1.5;v<=B+1.5;v++){
  const id=index(a,v),t=m.tiles[id],low=a===A-2
  if(id<0||!t||t.type!=='dirt'||(t.elevation??0)!==(low?0:8)||t.grade||t.isRamp||t.rampDirection||t.rampSegment||
     t.rampStyle||t.surface||t.soil||t.blocksSight||t.object||t.obstacle||theme.abyssCells?.includes(id)||
     (theme.iceGround?.[id]??'0')!=='0'||window.iceObjects.reserved(m,id))return
  if(!low)valid.add(id)
  if(Math.abs(a-A)<2&&Math.abs(v-B)<1)owners.add(id)
 }
 if(valid.size!==16||owners.size!==6)return
 r.branch='nw';r.reason='receiver'
 // Positive coverage must survive the native projector at the original pixel.
 // No shadow canvas is synthesized. Transparent padding may extend off the ledge.
 const lit=new Set(),other=shadow.jobs.filter(j=>j!==job&&j.x<job.x+job.w&&j.x+j.w>job.x&&j.y<job.y+job.h&&j.y+j.h>job.y)
 let raster,ox=-1,oy=-1,total=0
 for(let n=0;n<job.coverage.length;n++){
  const weight=job.coverage[n];if(weight===0)continue
  if(!(weight>0&&weight<=1))return
  const X=job.x+n%127,Y=job.y+Math.floor(n/127),cx=Math.floor(X/640)*640,cy=Math.floor(Y/480)*480
  if(cx!==ox||cy!==oy){
   ox=cx;oy=cy;raster=frames.find(f=>f.origin[0]===ox&&f.origin[1]===oy)?.raster
   if(!raster)return
   lit.add(ox+','+oy)
  }
  const k=(Y-oy)*640+X-ox,id=raster.owners[k],u=(X+.5-32)/64,v=(Y+.5+48)/32,a=Math.round(v+u),b=Math.round(v-u)
  if(!valid.has(id)||index(a,b)!==id||raster.parts[k]!==2||raster.depth[k]!==Y+.5+128||
    weight<=(raster.shade?.[k]??0)/255||!visible(id,X,Y+64)||!visible(id,32+32*(a-b),16+16*(a+b)))return
  for(const j of other)if(X>=j.x&&Y>=j.y&&X<j.x+j.w&&Y<j.y+j.h&&
     (j.legacy||!j.coverage||j.coverage[(Y-j.y)*j.w+X-j.x]>0))return
  total++
 }
 r.received=total;r.shadowBlocks=[...lit]
 return total>0
}

function classifyRim(m,A,B,index,z){
 const low=(a,b)=>m.tiles[index(A+a,B+b)]?.elevation===0
 const nw=low(-2,-.5),se=low(2,-.5),ne=low(0,-1.5),sw=low(0,1.5)
 if((nw&&se)||(ne&&sw))return null
 const side=ne?(nw?'north':se?'east':'ne'):sw?(nw?'west':se?'south':'sw'):se&&z===64?'se':null
 return side?{side,nw,se,ne,sw}:null
}
function plain(m,id,elevation){
 const t=m.tiles[id],theme=m.terrainTheme
 return id>=0&&t&&t.type==='dirt'&&t.elevation===elevation&&!t.grade&&!t.isRamp&&!t.rampDirection&&!t.rampSegment&&
 !t.rampStyle&&!t.surface&&!t.soil&&!t.blocksSight&&!t.object&&!t.obstacle&&!theme.abyssCells?.includes(id)&&
 (theme.iceGround?.[id]??'0')==='0'&&!window.iceObjects.reserved(m,id)
}
function checkRim(m,A,B,index,owners,gx,gy,job,shadow,frames,visible,r,rim){
 const z=job.z
 if(!visible||job.type!=='supply-depot'||shadow.jobs.filter(j=>j.id===job.id).length!==1)return
 const valid=new Set(),outside=new Set()
 for(let a=A-2;a<=A+2;a++)for(let b=B-1.5;b<=B+1.5;b++){
  const id=index(a,b),low=rim.nw&&a===A-2||rim.se&&a===A+2||rim.ne&&b===B-1.5||rim.sw&&b===B+1.5
  if(!plain(m,id,low?0:z/8)||!visible(id,32+32*(a-b),16+16*(a+b)))return
  if(low)outside.add(id);else valid.add(id)
  if(Math.abs(a-A)<2&&Math.abs(b-B)<1)owners.add(id)
 }
 if(valid.size+outside.size!==20||owners.size!==6)return
 r.branch=rim.side;r.reason='receiver';r.border=outside.size
 const lit=new Set(),other=shadow.jobs.filter(j=>j!==job&&j.x<job.x+job.w&&j.x+j.w>job.x&&j.y<job.y+job.h&&j.y+j.h>job.y)
 let raster,ox=-1,oy=-1,total=0,filtered=0
 for(let n=0;n<job.coverage.length;n++){
  const weight=job.coverage[n];if(weight===0)continue
  if(!(weight>0&&weight<=1))return
  const X=job.x+n%127,Y=job.y+Math.floor(n/127),cx=Math.floor(X/640)*640,cy=Math.floor(Y/480)*480
  if(cx!==ox||cy!==oy){
   ox=cx;oy=cy;raster=frames.find(f=>f.origin[0]===ox&&f.origin[1]===oy)?.raster
   if(!raster)return
   lit.add(ox+','+oy)
  }
  for(const j of other)if(X>=j.x&&Y>=j.y&&X<j.x+j.w&&Y<j.y+j.h&&
     (j.legacy||!j.coverage||j.coverage[(Y-j.y)*j.w+X-j.x]>0))return
  const k=(Y-oy)*640+X-ox,id=raster.owners[k],u=(X+.5-32)/64,v=(Y+.5+z-16)/32,a=Math.round(v+u),b=Math.round(v-u)
  // Only the native shadow can reject a low receiver. Snow and light taps
  // still run through the independent, six-cell top-surface check.
  if(rim.ne&&outside.has(index(a,b))&&raster.parts[k]===1&&raster.depth[k]===Y+.5){
   const base=v-z/32,i=Math.round(base+u),j=Math.round(base-u)
   if(index(i,j)!==id||!plain(m,id,0)||!visible(id,X,Y)||!visible(id,32+32*(i-j),16+16*(i+j)))return
   filtered++;continue
  }
  if(!valid.has(id)||index(a,b)!==id||raster.parts[k]!==2||raster.depth[k]!==Y+.5+2*z||
    weight<=(raster.shade?.[k]??0)/255||!visible(id,X,Y+z)||!visible(id,32+32*(a-b),16+16*(a+b)))return
  total++
 }
 r.received=total;r.rejectedLow=filtered;r.shadowBlocks=[...lit]
 return total>0
}
const highHP={"academy":600,"missile-turret":200,"bunker":350,"armory":750,"base":1500,"barracks":1000,"engineering-bay":850,"factory":1250,"starport":1300,"science-facility":850,"refinery":750,"machine-shop":750,"control-tower":500,"comsat-station":500,"nuclear-silo":600,"physics-lab":600,"covert-ops":750}
// ART 11.59I A–D. Only the actual grounded body submission may submit its contact.
const highBuffers=new Map(),highBodies=new Map()
await Promise.all(Object.entries(addonUnits).map(async ([type,u])=>{
 const payload=await fetchPin(u.frame.body),img=await createImageBitmap(new Blob([payload]))
 const c=document.createElement('canvas'),[w,h]=u.frame.size
 if(img.width!==w||img.height!==h)throw Error(type)
 c.width=w;c.height=h
 const p=c.getContext('2d');p.drawImage(img,0,0);img.close()
 highBodies.set(type,p.getImageData(0,0,w,h).data)
}))
function healthyHigh(b){
 return b&&b.owner==='player'&&b.hp===highHP[b.type]&&b.maxHp===b.hp&&!b.construction&&
  (!b.flight||b.flight.phase==='grounded')&&b.fogMemoryObservedAtSeconds==null
}
function elevated(ctx,b,f,u,sheet,x,y){
 const {world,shadow,frames,visible}=scene,{mapData:m,camera:cam}=world
 const job=shadow.jobs.find(j=>j.id===b.id),z=job.z,id=b.id,type=b.type
 if((z!==32&&z!==64)||!healthyHigh(b)||f.density!==1||!visible||shadow.density!==1||
  ctx.globalCompositeOperation!=='source-over'||m.terrainTheme?.skin!=='icefield-free-brush-private-v1'||
  !world.buildings.includes(b)||log.active.some(r=>r.id===id))return
 const index=(a,v)=>{const row=a+v,col=a-Math.ceil(row/2);return row>=0&&row<m.height&&col>=0&&col<m.width?row*m.width+col:-1}
 const snow=i=>{const t=m.tiles[i];return t?.type==='dirt'&&t.elevation*8===z&&!t.grade&&!t.isRamp&&!t.rampDirection&&!t.surface&&!t.object&&!t.obstacle&&(m.terrainTheme.iceGround?.[i]??'0')==='0'}
 function inside(q){
  const a=q.tileX+Math.ceil(q.tileY/2),v=q.tileY-a
  for(let i=-1;i<=q.footprintWidth;i++)for(let j=-1;j<=q.footprintHeight;j++)if(!snow(index(a+i,v+j)))return false
  return true
 }
 function valid(q,j){
  return j&&j.z===z&&j.owner===q.owner&&j.type===q.type&&j.w>0&&j.h>0&&Number.isInteger(j.x)&&Number.isInteger(j.y)&&
    (j.legacy?j.stage==='g3'&&j.legacy.cast.length===4*j.w*j.h&&j.legacy.contact.length===4*j.w*j.h:
     j.stage==='healthy-idle'&&j.coverage?.length===j.w*j.h)
 }
 if(!valid(b,job))return
 // An intact interior still uses the original whole-window guard.
 // For a rim, verify the full ring, including all four diagonal cells.
 const authorized={"academy":{"32":["nw","ne","se","sw","north","east","south","west"],"64":["nw","ne","se","sw","north","east","south","west"]},"missile-turret":{"32":["nw","ne","se","sw","north","east","south","west"],"64":["nw","ne","se","sw","north","east","south","west"]},"bunker":{"32":["nw","ne","se","sw","north","east","south","west"],"64":["nw","ne","se","sw","north","east","south","west"]},"armory":{"32":["nw","ne","se","sw","north","east","south","west"],"64":["nw","ne","se","sw","north","east","south","west"]},"base":{"32":["nw","ne","se","sw","north","east","south","west"],"64":["nw","ne","se","sw","north","east","south","west"]},"factory":{"32":["nw","ne","se","sw","north","east","south","west"],"64":["nw","ne","se","sw","north","east","south","west"]},"starport":{"32":["nw","ne","se","sw","north","east","south","west"],"64":["nw","ne","se","sw","north","east","south","west"]},"science-facility":{"32":["nw","ne","se","sw","north","east","south","west"],"64":["nw","ne","se","sw","north","east","south","west"]},"refinery":{"32":["nw","ne","se","sw","north","east","south","west"],"64":["nw","ne","se","sw","north","east","south","west"]},"machine-shop":{"32":["ne","se","east"],"64":["ne","se","east"]},"control-tower":{"32":["ne","se","east"],"64":["ne","se","east"]},"comsat-station":{"32":["ne","se","east"],"64":["ne","se","east"]},"nuclear-silo":{"32":["ne","se","east"],"64":["ne","se","east"]},"physics-lab":{"32":["ne","se","east"],"64":["ne","se","east"]},"covert-ops":{"32":["ne","se","east"],"64":["ne","se","east"]}}
 function boundary(q){
  const W=q.footprintWidth,H=q.footprintHeight,A=q.tileX+Math.ceil(q.tileY/2),B=q.tileY-A
  const cell=(i,j)=>index(A+i,B+j),low=(i,j)=>plain(m,cell(i,j),0)
  const nw=low(-1,0),se=low(W,0),ne=low(0,-1),sw=low(0,H)
  if(!(nw||se||ne||sw)||(nw&&se)||(ne&&sw)||shadow.jobs.filter(j=>j.id===q.id).length!==1)return
  const side=ne?(nw?'north':se?'east':'ne'):sw?(nw?'west':se?'south':'sw'):nw?'nw':'se'
  if(!authorized[q.type]?.[z]?.includes(side))return
  for(let i=-1;i<=W;i++)for(let j=-1;j<=H;j++){
   const off=nw&&i===-1||se&&i===W||ne&&j===-1||sw&&j===H
   const k=cell(i,j)
   if(!plain(m,k,off?0:z/8)||(!off&&!visible(k,32+32*(A+i-B-j),16+16*(A+i+B+j))))return
  }
  return {batch:true,side}
 }
 let rim
 if(!inside(b)&&authorized[type]){
   rim=boundary(b)
   if(!rim)return
 }else if(!inside(b)){
  if((type!=='engineering-bay'&&type!=='barracks')||b.footprintWidth!==4||b.footprintHeight!==3||
     shadow.jobs.filter(q=>q.id===id).length!==1||!!job.legacy!==(type==='barracks'))return
  const A=b.tileX+Math.ceil(b.tileY/2),B=b.tileY-A
  const cell=(i,j)=>index(A+i,B+j),low=(i,j)=>plain(m,cell(i,j),0)
  const nw=low(-1,0),se=low(4,0),ne=low(0,-1),sw=low(0,3)
  if(!(nw||se||ne||sw)||(nw&&se)||(ne&&sw))return
  const top=new Set(),outside=new Set()
  for(let i=-1;i<=4;i++)for(let j=-1;j<=3;j++){
   const k=cell(i,j),off=nw&&i===-1||se&&i===4||ne&&j===-1||sw&&j===3
   if(!plain(m,k,off?0:z/8))return
   if(off)outside.add(k);else top.add(k)
  }
  if(top.size+outside.size!==30)return
  rim={top,outside,ne,se,side:ne?(nw?'north':se?'east':'ne'):sw?(nw?'west':se?'south':'sw'):nw?'nw':'se'}
 }
 const [dx,dy]=u.displayDelta??[0,0]
 if(x!==Math.round(b.x+dx)||y!==Math.round(b.y+dy-z))return
 if(u.host){const d=f.visualOffset?.(b,world.buildings);if(!d||Math.abs(d.x-dx)>.501||Math.abs(d.y-dy)>.501)return}
 if(type==='refinery'&&!world.resourceNodes?.some(n=>n.id===b.resourceNodeId&&n.type==='vespene-geyser'&&n.x===b.x&&n.y===b.y+16))return
 let pair=null
 if(u.host||b.addonBuildingId){
  const host=u.host?world.buildings.find(v=>v.id===b.parentBuildingId):b
  const child=u.host?b:world.buildings.find(v=>v.id===b.addonBuildingId)
  if(!healthyHigh(host)||!healthyHigh(child)||child.parentBuildingId!==host.id||host.addonBuildingId!==child.id||child.detachedByBuildingFlight)return
  const reg=addonUnits[child.type],other=u.host?host:child,second=shadow.jobs.find(j=>j.id===other.id)
  if(reg?.host!==host.type||child.x-host.x!==reg.logicalDeltaFromHost[0]||child.y-host.y!==reg.logicalDeltaFromHost[1]||
   !valid(other,second)||(!inside(other)&&!boundary(other)))return
  if(!u.host){
   const [a,d]=reg.displayDelta,cx=Math.round(child.x+a),cy=Math.round(child.y+d-z)
   const [w,h]=reg.frame.size,[sx,sy,sw,sh]=reg.rects.wind,mask=exactOwner.get(reg.frame.mask),pixels=highBodies.get(child.type)
   if(!mask||!pixels)return
   pair={second,hit(px,py){
    const ix=px-cx+reg.frame.anchor[0],iy=py-cy+reg.frame.anchor[1],i=iy*w+ix
    const X=px-cx-reg.offsetFromGround[0],Y=py-cy-reg.offsetFromGround[1]
    if(ix>=0&&iy>=0&&ix<w&&iy<h){
     if(mask.has(i))return 2
     if(pixels[i*4+3])return 1
    }
    return X>=0&&Y>=0&&X<sw&&Y<sh&&addonAtlas.data[((sy+Y)*addonAtlas.width+sx+X)*4+3]?1:0
   }}
  }
 }
 const [sx,sy,w,h]=u.rects.wind,[bw,bh]=u.frame.size,X=x-u.frame.anchor[0],Y=y-u.frame.anchor[1]
 const L=x+u.offsetFromGround[0],T=y+u.offsetFromGround[1],mask=exactOwner.get(f.maskRoute)
 if(!mask)return
 const r={id,type,height:z,g:[x,y],left:L,top:T,body:[X,Y],pixels:0,dark:0,guard:0,blocked:0,teamSubset:0,taps:0,outsideJob:0,uncovered:0,outsideWindow:0,substitute:0,shadowPixels:0,shared:0,extended:0,shadow:[job.x,job.y,job.z],reason:'draw'}
 let ox=-1,oy=-1,raster
 const ids=new Set()
 function supports(px,py){
  const a=Math.floor(px/640)*640,d=Math.floor(py/480)*480
  if(ox!==a||oy!==d){ox=a;oy=d;raster=frames.find(q=>q.origin[0]===a&&q.origin[1]===d)?.raster}
  if(!raster)return false
  const k=(py-oy)*640+px-ox,i=raster.owners[k],v=(py+.5+z-16)/32,t=(px+.5-32)/64,A=Math.round(v+t),B=Math.round(v-t)
  if(index(A,B)!==i||raster.parts[k]!==2||raster.depth[k]!==py+.5+2*z||!visible(i,px,py+z))return false
  if(rim?.batch&&!plain(m,i,z/8))return false
  if(rim&&!rim.batch&&!rim.top.has(i))return false
  if(ids.has(i))return true
  if(!snow(i)||!visible(i,32+32*(A-B),16+16*(A+B)))return false
  ids.add(i);return true
 }
 if(!rim){
  for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(!supports(L+i,T+j))return
 }else{
  // Only transparent padding may cross the rim. Check all light taps in sample().
  r.rim=rim.side;r.rejectedLow=0;r.rejectedWall=0
  if(rim.batch){r.clipped=0;r.rejectedShade=0}
  else
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
   if(sheet.data[4*((sy+j)*sheet.width+sx+i)+3]&&!supports(L+i,T+j))return
  }
 }
 function transmission(q,i){
  if(!q.legacy)return 1-q.coverage[i]
  const k=i*4+3
  return (1-q.legacy.contact[k]/255)*(1-q.legacy.cast[k]/255)
 }
 for(let i=0;i<job.w*job.h;i++){
  const t=transmission(job,i)
  if(!(t>=0&&t<=1))return
  if(t===1)continue
  const px=job.x+i%job.w,py=job.y+Math.floor(i/job.w)
  if(!supports(px,py)){
   // G3 rejects these samples by part and depth. Never relocate shadow or snow.
   if(!rim||!raster)return
   if(rim.batch){
    const k=(py-oy)*640+px-ox
    if(raster.parts[k]===3&&raster.depth[k]<py+.5+2*z){r.rejectedWall++;continue}
    if(raster.parts[k]===1&&raster.depth[k]===py+.5&&plain(m,raster.owners[k],0)){r.rejectedLow++;continue}
    return
   }
   if(!job.legacy)return
   const k=(py-oy)*640+px-ox,v=(py+.5+z-16)/32,u=(px+.5-32)/64
   if(!rim.outside.has(index(Math.round(v+u),Math.round(v-u))))return
   if(rim.se&&raster.parts[k]===3&&raster.depth[k]<py+.5+2*z){r.rejectedWall++;continue}
   if(rim.ne&&raster.parts[k]===1&&raster.depth[k]===py+.5&&plain(m,raster.owners[k],0)){
    r.rejectedLow++;continue
   }
   return
  }
  if(rim&&1-t<=(raster.shade?.[(py-oy)*640+px-ox]??0)/255){if(!rim.batch)return;r.rejectedShade++;continue}
  r.shadowPixels++
 }
 if(!r.shadowPixels)return
 function sample(i,j){
  const px=X+i,py=Y+j
  if(!supports(px,py))return NaN
  r.taps++
  if(px<L||py<T||px>=L+w||py>=T+h)r.outsideWindow++
  if(pair){
   const q=pair.second,a=px-q.x,d=py-q.y
   if(a>=0&&a<q.w&&d>=0&&d<q.h&&transmission(q,d*q.w+a)<1)r.shared++
  }
  const a=px-job.x,d=py-job.y
  if(a<0||d<0||a>=job.w||d>=job.h){r.outsideJob++;return rim&&!rim.batch?NaN:1}
  const t=transmission(job,d*job.w+a)
  if(t===1)r.uncovered++
  return t
 }
 if(!highBuffers.has(type)){
  const c=document.createElement('canvas');c.width=w;c.height=h
  const p=c.getContext('2d');highBuffers.set(type,{c,p,img:p.createImageData(w,h)})
 }
 const {c,p,img}=highBuffers.get(type),out=img.data
 out.fill(0)
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const src=4*((sy+j)*sheet.width+sx+i),alpha=sheet.data[src+3]
  if(!alpha)continue
  const a=L+i-X,d=T+j-Y,hit=pair?.hit(L+i,T+j)
  if(hit){r.blocked++;if(hit===2)r.teamSubset++;continue}
  const inBody=a>=0&&a<bw&&d>=0&&d<bh
  if(u.guardsXYWH?.some(v=>has(v,a,d))||has(u.guardXYWH,a,d)||has(u.attachmentGuardXYWH,a,d)||(inBody&&mask.has(d*bw+a))){r.guard++;continue}
  if(rim?.batch&&!supports(L+i,T+j)){r.clipped++;continue}
  if(!inBody)r.extended++
  const row=u.footYByX[a];let t
  if(row==null||row<0||d>row)t=sample(a,d)
  else{
   const mid=sample(a,row)
   const side=k=>{const v=u.footYByX[k];if(v==null||Math.abs(v-row)>1){r.substitute++;return mid}return sample(k,v)}
   t=(side(a-1)+2*mid+side(a+1))*.25
  }
  if(!(t>=0&&t<=1)){if(!rim?.batch)return;r.clipped++;continue}
  const dest=(j*w+i)*4
  for(let k=0;k<3;k++)out[dest+k]=Math.round(sheet.data[src+k]*t)
  out[dest+3]=alpha;r.pixels++;if(t<1)r.dark++
 }
 if(!r.pixels)return
 p.putImageData(img,0,0)
 if(rim?.batch){
  const m=ctx.getTransform()
  if(m.a!==1||m.d!==1||m.b||m.c)return
  ctx.save()
  ctx.imageSmoothingEnabled=false
  ctx.drawImage(c,Math.round(L-cam.cameraX-(f.translateX??0)+m.e)-m.e,Math.round(T-cam.cameraY-(f.translateY??0)+m.f)-m.f,w,h)
  ctx.restore()
 }else ctx.drawImage(c,L-cam.cameraX-(f.translateX??0),T-cam.cameraY-(f.translateY??0),w,h)
 log.draws++;log.active.push(r)
 if(sessionStorage.getItem('contactRefinementFixture')==='true')(window.snowProof??=new Map()).set(id,{rgba:out.slice(),accounts:r})
}

const extraBuffers=new Map()
function seasonal(ctx,b,stage,f){
 const table=book.states[b.type],d=table?.[stage]
 if(!scene||!table||!scene.world.buildings.includes(b)||stage==='healthy-idle'||!b.id)return
 const {world,shadow,frames,visible}=scene,{mapData:m,camera:cam}=world
 const path=v=>v?.url??v,route=path(f.route),maskRoute=path(f.maskRoute)
 const qa=sessionStorage.getItem('contactRefinementFixture')==='true'
 const info={stage,route,maskRoute,at:[f.screenLeft,f.screenTop],density:f.density,status:'frame'}
 if(qa)(window.artStateProbe??={})[b.id]=info
 if(!d||route!==d.body||maskRoute!==d.mask||!f.ownerImage||f.density!==1||
    ctx.globalAlpha!==1||ctx.globalCompositeOperation!=='source-over'||shadow?.density!==1||!visible||
    m.terrainTheme?.skin!=='icefield-free-brush-private-v1'||log.active.some(v=>v.id===b.id))return
 const valid=q=>q?.owner==='player'&&q.hp>0&&q.hp<=q.maxHp&&(!q.flight||q.flight.phase==='grounded')&&q.fogMemoryObservedAtSeconds==null
 const [lo,hi]=d.condition.bounds,ratio=b.hp/b.maxHp,prog=b.construction?.progress
 info.status='condition'
 if(!valid(b)||(d.condition.field==='progress'?(!b.construction||!Number.isFinite(prog)||prog<lo||prog>=hi):!!b.construction||ratio<=lo||ratio>hi))return
 const jobs=shadow.jobs.filter(q=>q.id===b.id),j=jobs[0],z=j?.z
 const legacy=(b.type==='base'||b.type==='barracks')&&!b.construction&&b.hp>=b.maxHp*.67
 info.status='shadow'
 if(jobs.length!==1||![0,32,64].includes(z)||j.owner!==b.owner||j.type!==b.type||!Number.isInteger(j.x)||!Number.isInteger(j.y)||
   (legacy?!j.legacy||j.stage!=='g3':!j.coverage||j.stage!==stage||j.key!==b.type+'/'+d.shadow.key||j.coverage.length!==j.w*j.h))return
 const gx=Math.round(b.x+d.displayDelta[0]),gy=Math.round(b.y-z+d.displayDelta[1])
 const bx=gx-Math.round(d.bodyAnchor[0]),by=gy-Math.round(d.bodyAnchor[1])
 info.status='anchor';info.delta=[f.screenLeft+cam.cameraX-bx,f.screenTop+cam.cameraY-by]
 if(info.delta.some(v=>!Number.isFinite(v)||Math.abs(v)>1.001))return
 const index=(a,v)=>{const y=a+v,x=a-Math.ceil(y/2);return x<0||x>=m.width||y<0||y>=m.height?-1:y*m.width+x}
 const checked=new Set()
 function pure(a,v){
  const i=index(a,v)
  if(checked.has(i))return true
  if(!plain(m,i,z/8)||!visible(i,32+32*(a-v),16+16*(a+v)))return false
  checked.add(i);return true
 }
 function footprint(q){
  const a=q.tileX+Math.ceil(q.tileY/2),v=q.tileY-a,W=q.footprintWidth,H=q.footprintHeight
  if(!(W&&H))return false
  const low=(x,y)=>plain(m,index(a+x,v+y),0),nw=z&&low(-1,0),se=z&&low(W,0),ne=z&&low(0,-1),sw=z&&low(0,H)
  if(nw&&se||ne&&sw)return false
  for(let x=-1;x<=W;x++)for(let y=-1;y<=H;y++){
   if(nw&&x===-1||se&&x===W||ne&&y===-1||sw&&y===H){if(!low(x,y))return false}
   else if(!plain(m,index(a+x,v+y),z/8))return false
  }
  return true
 }
 info.status='footprint'
 if(!footprint(b))return
 let avoid
 if(d.host||b.addonBuildingId){
  info.status='pair'
  const host=d.host?world.buildings.find(t=>t.id===b.parentBuildingId):b,child=d.host?b:world.buildings.find(t=>t.id===b.addonBuildingId)
  if(!valid(host)||!valid(child)||child.detachedByBuildingFlight||child.parentBuildingId!==host.id||host.addonBuildingId!==child.id)return
  const reg=addonUnits[child.type],peer=d.host?host:child,job=shadow.jobs.find(q=>q.id===peer.id)
  if(!reg||reg.host!==host.type||job?.z!==z||!footprint(peer)||child.x-host.x!==reg.logicalDeltaFromHost[0]||child.y-host.y!==reg.logicalDeltaFromHost[1])return
  if(!d.host){
   if(child.construction||child.hp!==child.maxHp)return
   const [a,v]=reg.displayDelta,X=Math.round(child.x+a),Y=Math.round(child.y+v-z),[w,h]=reg.frame.size
   const [s,t,r,l]=reg.rects.wind,body=highBodies.get(child.type),mask=exactOwner.get(reg.frame.mask)
   if(!mask||!body)return
   avoid=(x,y)=>{
    let i=x-X+reg.frame.anchor[0],k=y-Y+reg.frame.anchor[1]
    if(i>=0&&i<w&&k>=0&&k<h&&(mask.has(k*w+i)||body[(k*w+i)*4+3]))return true
    i=x-X-reg.offsetFromGround[0];k=y-Y-reg.offsetFromGround[1]
    return i>=0&&k>=0&&i<r&&k<l&&addonAtlas.data[((t+k)*addonAtlas.width+s+i)*4+3]
   }
  }
 }
 const [sx,sy,w,h]=d.rect,L=gx+d.offset[0],T=gy+d.offset[1]
 const r={id:b.id,type:b.type,stage,newArt:true,height:z,g:[gx,gy],body:[bx,by],left:L,top:T,job:[j.x,j.y,j.z,j.stage],pixels:0,taps:0,clipped:0,dark:0,outside:0,blocked:0,receiver:0}
 let missing=false
 function support(x,y){
  const ox=Math.floor(x/640)*640,oy=Math.floor(y/480)*480,t=frames.find(v=>v.origin[0]===ox&&v.origin[1]===oy)?.raster
  if(!t){missing=true;return false}
  const k=(y-oy)*640+x-ox,i=t.owners[k],u=(y+.5+z-16)/32,v=(x+.5-32)/64,a=Math.round(u+v),b=Math.round(u-v)
  return t.parts[k]===(z?2:1)&&t.depth[k]===y+.5+2*z&&i===index(a,b)&&pure(a,b)&&visible(i,x,y+z)
 }
 function sample(i,k){
  const x=gx+i,y=gy+k
  if(!support(x,y))return NaN
  const a=x-j.x,b=y-j.y;r.taps++
  if(a<0||a>=j.w||b<0||b>=j.h){r.outside++;return 1}
  const n=b*j.w+a,p=4*n+3,t=j.legacy?(1-j.legacy.contact[p]/255)*(1-j.legacy.cast[p]/255):1-j.coverage[n]
  if(t<1)r.receiver++
  return t
 }
 let buf=extraBuffers.get(d.id)
 if(!buf){const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;const pen=canvas.getContext('2d');buf={canvas,pen,img:pen.createImageData(w,h)};extraBuffers.set(d.id,buf)}
 const out=buf.img.data,ink=artSheet.data;out.fill(0)
 const foot=x=>d.footYFromG[x-d.footX0]
 for(let i=0;i<w;i++)for(let k=0;k<h;k++){
  const src=((sy+k)*artSheet.width+sx+i)*4,alpha=ink[src+3]
  if(!alpha)continue
  const x=i+d.offset[0],y=k+d.offset[1],f=foot(x)
  if(avoid?.(gx+x,gy+y)||d.guardsRelativeToG.some(v=>has(v,x,y))){r.blocked++;continue}
  if(!support(L+i,T+k)){r.clipped++;continue}
  let t
  if(f==null||y>f)t=sample(x,y)
  else{
   const mid=sample(x,f),side=u=>foot(u)==null||Math.abs(foot(u)-f)>1?mid:sample(u,foot(u))
   t=(side(x-1)+2*mid+side(x+1))/4
  }
  if(!(t>=0&&t<=1)){r.clipped++;continue}
  const dst=(k*w+i)*4
  for(let c=0;c<3;c++)out[dst+c]=Math.round(ink[src+c]*t)
  out[dst+3]=alpha;r.pixels++;if(t<1)r.dark++
 }
 info.status='support';info.tally=r
 if(missing||!r.pixels||!r.receiver)return
 const transform=ctx.getTransform()
 if(transform.a!==1||transform.d!==1||transform.b||transform.c)return
 buf.pen.putImageData(buf.img,0,0)
 ctx.save();ctx.imageSmoothingEnabled=false
 ctx.drawImage(buf.canvas,Math.round(L-cam.cameraX)-transform.e,Math.round(T-cam.cameraY)-transform.f)
 ctx.restore()
 info.status='draw';log.active.push(r);log.draws++
 if(qa)(window.snowProof??=new Map()).set(b.id,{rgba:out.slice(),accounts:r})
}

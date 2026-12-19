// ART 11.59I · Icefield upper ramp V2. Pure registration and receiver math.
// Integer centres in AB, integer world pixels in XY. Input heights are the
// mixed shelf without an opening. No camera, current chunk or occupancy ids.
const dirs = {
 'north-east-high':['NE',[0,-1],[1,0]], 'north-west-high':['NW',[-1,0],[0,1]],
 'east-high':['SE',[1,0],[0,1]], 'west-high':['SW',[0,1],[1,0]]
};
const project=([a,b,z])=>[32+32*(a-b),16+16*(a+b)-z];
export function selectUpper(stamp,pair,zAt,kit){
 if(!stamp || !Object.hasOwn(dirs,stamp.direction) || !Number.isInteger(stamp.a) ||
    !Number.isInteger(stamp.b) || stamp.rise!==32 || typeof zAt!=='function' ||
    kit?.schema!=='icefield-upper-v2' || !Array.isArray(pair) ||
    !(pair.length===1||pair.length===2) || !pair.every(v=>v===3||v===5))return null;
 const [dir,up,across]=dirs[stamp.direction], w=pair.reduce((a,b)=>a+b,0);
 if(w!==stamp.lanes)return null;
 const at=(u,j)=>[stamp.a+u*up[0]+j*across[0],stamp.b+u*up[1]+j*across[1]];
 for(let u=-1;u<=3;u++)for(let j=-1;j<=w;j++)
   if(zAt(...at(u,j))!==(u<2?32:64))return null;
 const joint=dir==='NE'&&(w===6||w===8);
 const outer=joint&&w===8?zAt(...at(1,w+1)):32;
 if(outer!=null&&outer!==0&&outer!==32&&outer!==64)return null;
 const edge=joint&&w===8&&(outer==null||outer===0);
 const key=dir+'-'+pair.join('')+(edge?'-edge':'');
 const rows=kit.layouts[key];
 if(!Array.isArray(rows))return null;
 const crest=[...at(1.5,-.5),64],toe=[...at(-.5,-.5),32];
 const crestW=[...at(1.5,w-.5),64],toeW=[...at(-.5,w-.5),32];
 const [X,Y]=project(crest),[x0,y0]=project(toe),band=[];
 let locked=0;
 for(const [role,id,dx,dy,j0,j1] of rows){
   const rect=kit.rects[id];if(!rect)return null;
   if(joint&&(role==='near'||role==='bank'+w)){
     const which=role==='near'?(w===6?'six':edge?'eightEdge':'eightWide'):'bank';
     if(id!==kit.neV2[which])return null;
     locked|=role==='near'?1:2;
   }
   const [sx,sy,width,height]=rect;
   band.push({role,id,x:X+dx,y:Y+dy,w:width,h:height,sx,sy,j0,j1});
 }
 if(joint&&locked!==3)return null;
 const dxu=(X-x0)*.5,dyu=(Y-y0)*.5,dxj=32*(across[0]-across[1]);
 return {key,dir,w,up,across,crest,crestW,toe,toeW,band,x0,y0,dxu,dyu,dxj,det:16*dxu-dyu*dxj};
}
export function upperCoord(run,wx,wy){
 const {x0,y0,dxu,dyu,dxj,det,w}=run, dx=wx+.5-x0,dy=wy+.5-y0;
 const u=(dx*16-dy*dxj)/det,j=(dy*dxu-dx*dyu)/det;
 if(u>=0&&u<2&&j>=0&&j<w)return {type:1,u,j,z:32+16*u};
 const v=(dx-dxj*w)/dxu,h=32+16*v-(dy-dyu*v-16*w);
 if(v>=0&&v<2&&h>=32&&h<=32+16*v)return {type:2,u:v,j:w-.001,z:h};
 return {type:0,u,j,z:0};
}
// part and Z must be sampled before any slope job writes. Ground, external
// walls at or below 32 and invalid receivers always reject. g,a,r are bytes.
export function upperAlpha(type,g,a,r,part,Z){
 const low=part===2&&Z===32,high=part===2&&Z===64,wall=part===3&&Z>32&&Z<=64;
 if(!a||!(low||wall||high))return 0;
 if(type===1)return g===8&&!high?a:0;
 if(g===8)return 0;
 if(type===2&&!high)return g===9||g===5?a:0;
 if(g===2)return high?a:0;
 if(g===1||g===6||g===13)return low?a:0;
 if(high)return 0;
 if(wall&&g===9&&Z>r*.5+.5)return Math.round(a*Math.max(0,Math.min(1,2-Z+r*.5)));
 return g===5||g===9?a:0;
}

const field='cliffAppearanceSeed';
export function input(value){
 if(!/^\d{1,10}$/.test(value))return null;
 const n=Number(value);
 return n<=0xffffffff?n:null;
}
export function themeFields(theme){
 if(!Object.hasOwn(theme,field))return {};
 const value=theme[field];
 if(!Number.isInteger(value)||value<0||value>0xffffffff||
    theme.id!=='frontier-editor-v1'||(theme.skin!==undefined&&theme.skin!=='sand-sea-graybox-v1'))
  throw Error('高崖外观种子必须为 0–4294967295 的整数，并用于沙海或 Frontier。');
 return {[field]:value};
}
export function appearanceSeed(map){return map.terrainTheme?.[field];}
export function combine(seed,a,b,salt){
 let x=seed^Math.imul(2*a,0x9e3779b1)^Math.imul(2*b,0x85ebca6b)^salt;
 x=Math.imul(x^(x>>>16),0x7feb352d);
 x=Math.imul(x^(x>>>15),0x846ca68b);
 return (x^(x>>>16))>>>0;
}

import {api} from "/codex-rts-play/fronts/r10/3/sand-shared/sand-terrain.mjs";
window.sandShared=api;
window.raiderShadow99Ready=new Promise((resolve,reject)=>{const image=new Image();image.onload=()=>resolve(image);image.onerror=()=>reject(Error("Pinned Raider ground-shadow atlas failed to load."));image.src="/raider-shadow/contact-ac500d8297aa87df8294.webp";});
await window.raiderShadow99Ready;
await import("/codex-rts-play/science/host/game.js");

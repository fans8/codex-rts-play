import * as cliffAppearanceChoice from "/codex-rts-play/fronts/r10/2/cliff-seed/choice.mjs";
window.cliffAppearance=cliffAppearanceChoice;
import {pilotSeed} from './seed.mjs';

window.raiderShadow99Ready = new Promise((resolve,reject)=>{ const image=new Image(); image.onload=()=>resolve(image); image.onerror=()=>reject(Error("Pinned Raider ground-shadow atlas failed to load.")); image.src="/raider-shadow/contact-ac500d8297aa87df8294.webp"; });

const seed=pilotSeed(new URLSearchParams("screeSeed=48271"));
globalThis.frontierPilotSeed=seed;
window.frontierPilotWorkerURL='/frontier-standard/frontier-standard-worker.mjs'+(seed===null?'':'?screeSeed='+seed);
const {renderFrontierTerrain}=await import('./frontier-standard-runtime.mjs');
window.frontierPrivateKernel=renderFrontierTerrain;
await window.raiderShadow99Ready;
await import('/codex-rts-play/science/host/game.js');

import {pilotSeed} from '/codex-rts-play/fronts/r10/3/frontier-standard/seed.mjs';
import {api as sand,configureVisual} from './sand-terrain.mjs';
import {fetchVisual,createVisual} from './v3-art.mjs';
import {fetchCatalogue,configureCatalogue} from './catalogue-runtime.mjs';
import {configureRampArtwork} from './wide-ramp.mjs';
window.sandShared=sand;const catalogue=fetchCatalogue();const v3=fetchVisual('/sand-shared/v3-materials.json','/sand-shared/v3-pack.bin', ['/sand-shared/ramp-v2-materials.json','/sand-shared/ramp-v2-pack.bin']);

window.raiderShadow99Ready = new Promise((resolve,reject)=>{ const image=new Image(); image.onload=()=>resolve(image); image.onerror=()=>reject(Error("Pinned Raider ground-shadow atlas failed to load.")); image.src="/raider-shadow/contact-ac500d8297aa87df8294.webp"; });

const seed=pilotSeed(new URLSearchParams("screeSeed=48271"));
globalThis.frontierPilotSeed=seed;
window.frontierPilotWorkerURL='/sand-shared/worker.mjs'+(seed===null?'':'?screeSeed='+seed);
const {renderFrontierTerrain}=await import('/codex-rts-play/fronts/r10/3/frontier-standard/frontier-standard-runtime.mjs');
window.frontierPrivateKernel=(map,origin,options)=>sand.enabled(map)?sand.draw(map,origin):renderFrontierTerrain(map,origin,options);
const [visual,cataloguePayload]=await Promise.all([v3,catalogue]);await configureCatalogue(cataloguePayload);configureRampArtwork(["32:north-east-high","32:north-west-high","32:west-high","32:east-high","64:north-east-high","64:north-west-high","64:west-high","64:east-high"]);configureVisual(await createVisual(visual));const init=window.initFrontierG3Worker;window.initFrontierG3Worker=worker=>{init(worker);worker.postMessage({sandV3:visual,catalogue:cataloguePayload});};
await window.raiderShadow99Ready;
await import('/codex-rts-play/science/host/game.js');

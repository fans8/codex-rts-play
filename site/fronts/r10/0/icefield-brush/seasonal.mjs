import {decodeApprovedPng} from '/codex-rts-play/fronts/r10/0/frontier-relief/straight-png.mjs'
const [json,png]=await Promise.all([{"bytes":511530,"sha256":"b40eea9794cb85c352b4c08bcf799b32f7a830855d73a6be5fc7dbd41990f707","route":"/icefield-new-art-1159i-v2/registration.json"},{"bytes":236343,"sha256":"b5fea6ccdc7b3c20144d6a55a3c78c19d9f4ebe13ee5bfc15b2a20c3c127c2fe","route":"/icefield-new-art-1159i-v2/unlit.png"}].map(async v=>{
 const f=await globalThis.fetch(v.route),data=await f.arrayBuffer()
 const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data)),n=>n.toString(16).padStart(2,'0')).join('')
 if(!f.ok||data.byteLength!==v.bytes||digest!==v.sha256)throw Error('Unverified icefield private art')
 return data
}))
export const book=JSON.parse(new TextDecoder().decode(json)),artSheet=await decodeApprovedPng(png)
if(book.reviewId!=='fea5820c98a36109df53c9032cf1fc7c8e421d5784b58d2a072d6e7dbee52e34'||artSheet.width!==1024||artSheet.height!==748)throw Error('Private registration mismatch')

// Pure topology and placement helpers for the private consumer. A mismatch leaves the job unbound.
export function project([a,b,z]) {
  return [32+32*(a-b),16+16*(a+b)-z];
}
export function translated(abz, [da,db]) {
  return [abz[0]+da,abz[1]+db,abz[2]];
}
export function anchorPiece(piece, shiftAB) {
  const at=translated(piece.anchorABZ,shiftAB);
  const [x,y]=project(at);
  return {...piece,anchorABZ:at,worldXY:[x+piece.offset[0],y+piece.offset[1]]};
}
function wholeCells(shift) {
  return Array.isArray(shift) && shift.length===2 && shift.every(Number.isInteger);
}
function equal(a,b) {
  return a.length===b.length && a.every((v,i)=>v===b[i]);
}
function movePort(p,shift) {
  return {...p,fromABZ:translated(p.fromABZ,shift),toABZ:translated(p.toABZ,shift)};
}
// heightBefore includes the current cell as low even when reconstructing the state after a save.
// hostOriginAB is the resolved coherent plateau chart's world translation; it is not a camera offset.
// sourceIds are the verified local donor placements of that chart, not merely downloaded atlas ids.
export function chooseSingleCell(kit,{height,lowHeight,cell,hostOriginAB,sourceIds,heightBefore}) {
  if (lowHeight!==0 || !wholeCells(hostOriginAB) || !wholeCells(cell)) return null;
  const edit=kit.cellEdits.find(e=>e.height===height && equal(translated(e.tileAnchorABZ,hostOriginAB).slice(0,2),cell));
  if (!edit || !edit.expectedSourceContext.every(id=>sourceIds.has(id))) return null;
  if (!edit.requiredHeightNeighbourhood.every(([i,j,high])=>heightBefore(cell[0]+i,cell[1]+j)===(high?height:0))) return null;
  return {key:edit.key,variant:0,cell,
    remove:edit.remove.map(p=>movePort(p,hostOriginAB)),expose:edit.expose.map(p=>movePort(p,hostOriginAB)),
    parts:edit.parts.map(p=>anchorPiece(p,hostOriginAB))};
}
// Pass all four native ABZ sockets computed from the actual stamp. Host socket id is the
// resolved original mouth family belonging to the matching translated plateau-side layout.
export function chooseW3(kit,{height,lowHeight,dir,width,hostOriginAB,socketId,crest,toe,crestW,toeW}) {
  if (lowHeight!==0 || width!==3 || !wholeCells(hostOriginAB)) return null;
  const r=kit.ramps.find(x=>x.height===height && x.highSide===dir);
  if (!r || socketId!==r.stripToRemove) return null;
  for (const [key,p] of Object.entries({crest,toe,crestW,toeW})) {
    if (!Array.isArray(p) || !equal(translated(r[key],hostOriginAB),p)) return null;
  }
  return {key:r.key,variant:0,omitStrip:r.stripToRemove,
    front:kit.plateByHeight[height].front[dir].map(p=>anchorPiece(p,hostOriginAB)),
    baseline:r.baseline.map(p=>anchorPiece(p,hostOriginAB)),bank:r.bank.map(p=>anchorPiece(p,hostOriginAB))};
}


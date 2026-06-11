// =====================================================================
// PIECES
// =====================================================================
function makePieces() {
  const list = [];
  for (let i = 0; i < 8; i++) {
    const col = i + 2, x = sqX(col);
    list.push({ type: BACK_ROW[i], color: 'white', x, y: sqY(13), facing: -Math.PI / 2, fallen: false, falling: false, lastVel: null });
    list.push({ type: 'P',         color: 'white', x, y: sqY(12), facing: -Math.PI / 2, fallen: false, falling: false, lastVel: null });
    list.push({ type: BACK_ROW[i], color: 'black', x, y: sqY(0),  facing:  Math.PI / 2, fallen: false, falling: false, lastVel: null });
    list.push({ type: 'P',         color: 'black', x, y: sqY(1),  facing:  Math.PI / 2, fallen: false, falling: false, lastVel: null });
  }
  return list;
}

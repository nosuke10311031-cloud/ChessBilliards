// =====================================================================
// SELECTION ACTIONS
// =====================================================================
function selectPiece(piece) {
  selectedPiece = piece;
  highlights    = computeHighlights(piece);
  gameState     = STATE.SELECTED;
}

function deselectPiece() {
  selectedPiece = null;
  highlights    = [];
  gameState     = STATE.IDLE;
}

function startCue(piece, angle, dist) {
  highlights    = [];
  cueState      = { piece, angle, dist, startTime: performance.now() };
  gameState     = STATE.CUEING;
}

function startKnightFlight(piece, endX, endY) {
  highlights = [];
  piece.body.isSensor = true;                       // pass-through during flight
  Sleeping.set(piece.body, false);
  MBody.setVelocity(piece.body, { x: 0, y: 0 });
  const angle = Math.atan2(endY - piece.y, endX - piece.x);
  knightFlight = {
    piece, angle,
    startX: piece.x, startY: piece.y,
    endX, endY,
    startTime: performance.now(),
  };
  gameState = STATE.KNIGHT_FLYING;
}

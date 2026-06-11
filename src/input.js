// =====================================================================
// CANVAS CLICK HANDLER
// =====================================================================
canvas.addEventListener('click', e => {
  if (gameState === STATE.CUEING || gameState === STATE.PHYSICS
      || gameState === STATE.GAMEOVER || gameState === STATE.KNIGHT_FLYING) return;

  // Convert click → physics coordinates
  const rect = canvas.getBoundingClientRect();
  const px   = (e.clientX - rect.left) * (canvas.width  / rect.width)  - MARGIN;
  const py   = (e.clientY - rect.top)  * (canvas.height / rect.height) - MARGIN;

  if (gameState === STATE.SELECTED) {
    // Find nearest highlight
    let bestH = null, bestD = Infinity;
    for (const h of highlights) {
      const d = Math.hypot(px - h.x, py - h.y);
      if (d < bestD) { bestD = d; bestH = h; }
    }
    if (bestH && bestD <= BALL_R * 1.1) {
      if (selectedPiece.type === 'N') {
        startKnightFlight(selectedPiece, bestH.x, bestH.y);
      } else {
        startCue(selectedPiece, bestH.angle, bestH.dist);
      }
      return;
    }

    // Re-select another own piece, or deselect
    for (const piece of pieces) {
      if (piece.fallen || piece.color !== currentTurn) continue;
      if (Math.hypot(px - piece.x, py - piece.y) <= BALL_R) {
        if (piece === selectedPiece) { deselectPiece(); return; }
        selectPiece(piece); return;
      }
    }
    deselectPiece();
    return;
  }

  if (gameState === STATE.IDLE) {
    for (const piece of pieces) {
      if (piece.fallen || piece.color !== currentTurn) continue;
      if (Math.hypot(px - piece.x, py - piece.y) <= BALL_R) {
        selectPiece(piece); return;
      }
    }
  }
});

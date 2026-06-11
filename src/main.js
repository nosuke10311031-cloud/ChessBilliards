// =====================================================================
// INIT / RESET
// =====================================================================
function init() {
  gameState     = STATE.IDLE;
  currentTurn   = 'white';
  selectedPiece = null;
  highlights    = [];
  cueState      = null;
  stopCounter   = 0;
  gameResult    = null;
  knightFlight  = null;
  physicsAcc    = 0;
  physicsLastTime = 0;
  pieces        = makePieces();
  initPhysics();
  document.getElementById('turnDisplay').textContent = '白の番';
}

// =====================================================================
// STARTUP
// =====================================================================
calibrate();
init();
requestAnimationFrame(tick);

document.getElementById('resetBtn').addEventListener('click', init);

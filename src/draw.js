// =====================================================================
// DRAW BOARD
// =====================================================================
let boardCacheCanvas = null;
function ensureBoardCache() {
  if (boardCacheCanvas) return;
  boardCacheCanvas = document.createElement('canvas');
  boardCacheCanvas.width  = CW;
  boardCacheCanvas.height = CH;
  drawBoardFresh(boardCacheCanvas.getContext('2d'));
}

function drawBoard() {
  ensureBoardCache();
  ctx.drawImage(boardCacheCanvas, 0, 0);
}

function drawBoardFresh(ctx) {
  const ox = MARGIN, oy = MARGIN, bw = BW, bh = BH;
  const gap = CORNER_GAP * UNIT;

  // Thin UI margin around the board — blend with body bg
  ctx.fillStyle = '#0d1117';
  ctx.fillRect(0, 0, CW, CH);

  ctx.fillStyle = '#1b5e20';
  ctx.fillRect(ox, oy, bw, bh);

  for (let c = 0; c < BOARD_W; c++) {
    for (let r = 0; r < BOARD_H; r++) {
      if ((c + r) % 2 === 0) {
        ctx.fillStyle = 'rgba(0,0,0,0.08)';
        ctx.fillRect(ox + c * UNIT, oy + r * UNIT, UNIT, UNIT);
      }
    }
  }

  ctx.strokeStyle = 'rgba(255,255,255,0.09)';
  ctx.lineWidth   = 0.5;
  for (let c = 1; c < BOARD_W; c++) {
    ctx.beginPath(); ctx.moveTo(ox + c*UNIT, oy); ctx.lineTo(ox + c*UNIT, oy+bh); ctx.stroke();
  }
  for (let r = 1; r < BOARD_H; r++) {
    ctx.beginPath(); ctx.moveTo(ox, oy+r*UNIT); ctx.lineTo(ox+bw, oy+r*UNIT); ctx.stroke();
  }

  ctx.fillStyle = '#0d1117';
  ctx.fillRect(ox,            oy,            gap, gap);
  ctx.fillRect(ox + bw - gap, oy,            gap, gap);
  ctx.fillRect(ox,            oy + bh - gap, gap, gap);
  ctx.fillRect(ox + bw - gap, oy + bh - gap, gap, gap);

  for (const [px, py] of [
    [ox + gap/2,      oy + gap/2],
    [ox + bw - gap/2, oy + gap/2],
    [ox + gap/2,      oy + bh - gap/2],
    [ox + bw - gap/2, oy + bh - gap/2],
  ]) {
    const pr = gap * 0.42;
    const pg = ctx.createRadialGradient(px-pr*0.25, py-pr*0.25, pr*0.05, px, py, pr);
    pg.addColorStop(0, '#1a1a1a'); pg.addColorStop(0.65, '#060606'); pg.addColorStop(1, '#2d2d2d');
    ctx.beginPath(); ctx.arc(px, py, pr, 0, Math.PI*2);
    ctx.fillStyle = pg; ctx.fill();
    ctx.strokeStyle = '#3a3a3a'; ctx.lineWidth = 1.5; ctx.stroke();
  }

  ctx.strokeStyle = '#6d4c41'; ctx.lineWidth = 8; ctx.lineCap = 'butt';
  ctx.beginPath(); ctx.moveTo(ox+gap, oy);       ctx.lineTo(ox+bw-gap, oy);       ctx.stroke();
  ctx.beginPath(); ctx.moveTo(ox+gap, oy+bh);    ctx.lineTo(ox+bw-gap, oy+bh);    ctx.stroke();
  ctx.beginPath(); ctx.moveTo(ox, oy+gap);        ctx.lineTo(ox, oy+bh-gap);       ctx.stroke();
  ctx.beginPath(); ctx.moveTo(ox+bw, oy+gap);     ctx.lineTo(ox+bw, oy+bh-gap);    ctx.stroke();

  ctx.fillStyle = '#6d4c41';
  const hw = 4;
  for (const [ex, ey] of [
    [ox+gap, oy], [ox+bw-gap, oy], [ox+gap, oy+bh], [ox+bw-gap, oy+bh],
    [ox, oy+gap], [ox, oy+bh-gap], [ox+bw, oy+gap], [ox+bw, oy+bh-gap],
  ]) { ctx.fillRect(ex-hw, ey-hw, hw*2, hw*2); }

  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.font = '13px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('黒', ox+bw/2, oy-14);
  ctx.fillText('白', ox+bw/2, oy+bh+14);
}

// =====================================================================
// DRAW PIECE
// =====================================================================
function drawKnightShadow(p, scale) {
  // Larger scale (= higher in flight) → smaller, fainter shadow
  const cx = toC(p.x), cy = toC(p.y);
  const shadowR = BALL_R * (1.05 - (scale - 1) * 0.6);
  const alpha   = Math.max(0.1, 0.45 - (scale - 1) * 0.6);
  ctx.save();
  ctx.fillStyle = `rgba(0,0,0,${alpha})`;
  ctx.beginPath();
  ctx.ellipse(cx, cy + BALL_R * 0.15, shadowR, shadowR * 0.45, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawPiece(p, opacity = 1, scale = 1) {
  ctx.globalAlpha = opacity;
  const cx = toC(p.x), cy = toC(p.y), r = BALL_R * scale;
  const { color, type, facing } = p;

  const lx = cx - r*0.38, ly = cy - r*0.38;
  const grad = ctx.createRadialGradient(lx, ly, r*0.04, cx, cy, r*1.05);
  if (color === 'white') {
    grad.addColorStop(0.00, '#ffffff'); grad.addColorStop(0.40, '#e8e8e8');
    grad.addColorStop(0.72, '#adadad'); grad.addColorStop(1.00, '#707070');
  } else {
    grad.addColorStop(0.00, '#8a8a8a'); grad.addColorStop(0.35, '#4a4a4a');
    grad.addColorStop(0.70, '#222222'); grad.addColorStop(1.00, '#080808');
  }
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI*2);
  ctx.fillStyle = grad; ctx.fill();
  ctx.strokeStyle = color === 'white' ? '#505050' : '#b8b8b8';
  ctx.lineWidth = 1.5; ctx.stroke();

  // Specular highlight
  const hg = ctx.createRadialGradient(cx-r*0.32, cy-r*0.32, 0, cx-r*0.32, cy-r*0.32, r*0.3);
  hg.addColorStop(0, color === 'white' ? 'rgba(255,255,255,0.7)' : 'rgba(255,255,255,0.25)');
  hg.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI*2); ctx.fillStyle = hg; ctx.fill();

  // Symbol
  const fsize = Math.round(r * 1.08);
  ctx.fillStyle = color === 'white' ? '#1a1a1a' : '#f0f0f0';
  ctx.font = `bold ${fsize}px serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(SYMS[color][type], cx, cy + 1);

  // Direction marker triangle
  const perp  = facing + Math.PI/2;
  const tipX  = cx + Math.cos(facing) * (r + 5.5);
  const tipY  = cy + Math.sin(facing) * (r + 5.5);
  const baseX = cx + Math.cos(facing) * (r - 4.5);
  const baseY = cy + Math.sin(facing) * (r - 4.5);
  const hb = 4.5;
  ctx.beginPath();
  ctx.moveTo(tipX, tipY);
  ctx.lineTo(baseX + Math.cos(perp)*hb, baseY + Math.sin(perp)*hb);
  ctx.lineTo(baseX - Math.cos(perp)*hb, baseY - Math.sin(perp)*hb);
  ctx.closePath();
  ctx.fillStyle = color === 'white' ? '#ef4444' : '#fb923c';
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 0.5; ctx.stroke();
  ctx.globalAlpha = 1;
}

// =====================================================================
// DRAW SELECTED GLOW
// =====================================================================
function drawSelectedGlow(p) {
  const cx = toC(p.x), cy = toC(p.y);
  ctx.beginPath();
  ctx.arc(cx, cy, BALL_R + 5, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255, 230, 50, 0.8)';
  ctx.lineWidth   = 2.5;
  ctx.stroke();
  // Soft outer glow
  ctx.beginPath();
  ctx.arc(cx, cy, BALL_R + 9, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255, 230, 50, 0.2)';
  ctx.lineWidth   = 5;
  ctx.stroke();
}

// =====================================================================
// DRAW HIGHLIGHTS
// =====================================================================
function drawHighlights() {
  for (let i = 0; i < highlights.length; i++) {
    const h   = highlights[i];
    const hcx = toC(h.x), hcy = toC(h.y);

    // Fade farther highlights slightly
    const alpha = Math.max(0.35, 0.75 - h.dist * 0.03);

    ctx.beginPath();
    ctx.arc(hcx, hcy, HIGHLIGHT_R, 0, Math.PI * 2);
    ctx.fillStyle   = `rgba(255, 230, 50, ${alpha * 0.6})`;
    ctx.fill();
    ctx.strokeStyle = `rgba(255, 210, 20, ${alpha})`;
    ctx.lineWidth   = 1.5;
    ctx.stroke();
  }
}

// =====================================================================
// DRAW CUE ANIMATION
// =====================================================================
function drawCue(piece, angle, progress) {
  const cx = toC(piece.x), cy = toC(piece.y);

  // ease-in: cue accelerates into the ball
  const t       = progress * progress;
  const cueDir  = angle + Math.PI;   // opposite of firing direction
  const tipDist = BALL_R + (1 - t) * 2.5 * UNIT;  // tip: far → touches ball
  const cueLen  = 4.5 * UNIT;

  const tipX  = cx + Math.cos(cueDir) * tipDist;
  const tipY  = cy + Math.sin(cueDir) * tipDist;
  const tailX = cx + Math.cos(cueDir) * (tipDist + cueLen);
  const tailY = cy + Math.sin(cueDir) * (tipDist + cueLen);

  ctx.save();
  ctx.lineCap = 'round';

  // Butt (thick dark-brown end)
  ctx.beginPath();
  ctx.moveTo(tailX, tailY);
  ctx.lineTo(tipX, tipY);
  ctx.strokeStyle = '#7B4F2E';
  ctx.lineWidth   = 8;
  ctx.stroke();

  // Shaft (lighter, narrower, covers most of the stick)
  const shaftEndX = tipX  + Math.cos(cueDir) * cueLen * 0.55;
  const shaftEndY = tipY  + Math.sin(cueDir) * cueLen * 0.55;
  ctx.beginPath();
  ctx.moveTo(shaftEndX, shaftEndY);
  ctx.lineTo(tipX, tipY);
  ctx.strokeStyle = '#C9954A';
  ctx.lineWidth   = 5;
  ctx.stroke();

  // Tip (pale ferrule)
  const ferruleX = tipX + Math.cos(cueDir) * UNIT * 0.4;
  const ferruleY = tipY + Math.sin(cueDir) * UNIT * 0.4;
  ctx.beginPath();
  ctx.moveTo(tipX, tipY);
  ctx.lineTo(ferruleX, ferruleY);
  ctx.strokeStyle = '#E8D090';
  ctx.lineWidth   = 3;
  ctx.stroke();

  ctx.restore();
}

// =====================================================================
// CORNER-HOLE TEST (unified fall detection for all pieces)
// =====================================================================
function inCornerHole(x, y) {
  // Off-board counts as fallen too — knights can teleport off the board (spec 7.2.6).
  // Normal pieces can't physically reach off-board because of walls.
  if (x < 0 || x > BW || y < 0 || y > BH) return true;
  const g = CORNER_GAP * UNIT;
  return (x < g       && y < g)       || (x > BW - g && y < g)
      || (x < g       && y > BH - g)  || (x > BW - g && y > BH - g);
}

// =====================================================================
// KNIGHT STOMP — radial push on pieces touching the landed knight
// =====================================================================
function performStomp(knight, flightAngle) {
  const stompVel = KNIGHT_FORCE * velPerSquare + STOP_THRESHOLD;  // affine: travels exactly KNIGHT_FORCE squares
  for (const other of pieces) {
    if (other === knight || other.fallen || other.falling) continue;
    const dx = other.x - knight.x;
    const dy = other.y - knight.y;
    const d  = Math.hypot(dx, dy);
    if (d > 2 * BALL_R) continue;     // not in contact

    let dirX, dirY;
    if (d < 1e-6) {
      // centers coincide — push along the flight direction
      dirX = Math.cos(flightAngle);
      dirY = Math.sin(flightAngle);
    } else {
      dirX = dx / d;
      dirY = dy / d;
    }
    Sleeping.set(other.body, false);
    MBody.setVelocity(other.body, { x: stompVel * dirX, y: stompVel * dirY });
  }
}

// =====================================================================
// WIN CHECK
// =====================================================================
function checkWin() {
  const wFallen = pieces.some(p => p.type === 'K' && p.color === 'white' && p.fallen);
  const bFallen = pieces.some(p => p.type === 'K' && p.color === 'black' && p.fallen);
  if (wFallen && bFallen) return 'draw';
  if (wFallen)            return 'black';
  if (bFallen)            return 'white';
  return null;
}

// =====================================================================
// DRAW GAME OVER OVERLAY
// =====================================================================
function drawGameOver(result) {
  ctx.fillStyle = 'rgba(0,0,0,0.65)';
  ctx.fillRect(0, 0, CW, CH);

  const bw = 300, bh = 150;
  const bx = (CW - bw) / 2, by = (CH - bh) / 2;

  ctx.fillStyle = '#161b22';
  ctx.fillRect(bx, by, bw, bh);
  ctx.strokeStyle = result === 'draw' ? '#8b949e' : '#f0883e';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(bx, by, bw, bh);

  const headline = result === 'white' ? '白の勝ち！'
                 : result === 'black' ? '黒の勝ち！'
                 : '引き分け';
  ctx.fillStyle = '#e6edf3';
  ctx.font = 'bold 32px serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(headline, CW / 2, by + bh * 0.40);

  ctx.fillStyle = '#8b949e';
  ctx.font = '14px sans-serif';
  ctx.fillText('リセットボタンで再戦', CW / 2, by + bh * 0.72);
}

// =====================================================================
// RENDER
// =====================================================================
function render() {
  drawBoard();

  if (selectedPiece && gameState === STATE.SELECTED) {
    drawSelectedGlow(selectedPiece);
  }

  for (const p of pieces) {
    if (p.fallen) continue;
    let opacity = 1, scale = 1;
    if (p.falling) {
      opacity = Math.max(0, 1 - (performance.now() - p.fallStart) / FADE_DURATION);
    }
    if (knightFlight && p === knightFlight.piece) {
      const progress = Math.min(1, (performance.now() - knightFlight.startTime) / KNIGHT_FLIGHT_DURATION);
      scale = 1 + (KNIGHT_FLIGHT_PEAK - 1) * Math.sin(progress * Math.PI);
      drawKnightShadow(p, scale);
    }
    drawPiece(p, opacity, scale);
  }

  if (gameState === STATE.SELECTED) {
    drawHighlights();
  }

  if (gameState === STATE.CUEING && cueState) {
    const progress = Math.min(1, (performance.now() - cueState.startTime) / CUE_DURATION);
    drawCue(cueState.piece, cueState.angle, progress);
  }

  if (gameResult !== null) {
    drawGameOver(gameResult);
  }
}

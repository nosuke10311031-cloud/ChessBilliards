// =====================================================================
// HIGHLIGHT LOGIC  (Section 5)
// =====================================================================
function dirAngles(type, facing) {
  const F  = facing,             B  = facing + Math.PI;
  const R  = facing + Math.PI/2, L  = facing - Math.PI/2;
  const FR = facing + Math.PI/4, FL = facing - Math.PI/4;
  const BR = facing + 3*Math.PI/4, BL = facing - 3*Math.PI/4;
  switch (type) {
    case 'P': return [F];
    case 'R': return [F, B, L, R];
    case 'B': return [FR, FL, BR, BL];
    case 'Q': return [F, R, B, L, FR, BR, BL, FL];
    case 'K': return [F, R, B, L, FR, BR, BL, FL];
    default:  return [];  // N handled in a later step
  }
}

function computeHighlights(piece) {
  const { x, y, type, facing } = piece;
  const result  = [];

  if (type === 'N') {
    // Standard knight 8 moves in (forward, side) coordinates
    const baseMoves = [
      [+2, +1], [+2, -1], [-2, +1], [-2, -1],
      [+1, +2], [+1, -2], [-1, +2], [-1, -2],
    ];
    const fx = Math.cos(facing),            fy = Math.sin(facing);
    const sx = Math.cos(facing + Math.PI/2), sy = Math.sin(facing + Math.PI/2);
    for (const size of KNIGHT_SIZES) {
      for (const [f, s] of baseMoves) {
        const dxSq = f * size, dySq = s * size;
        const dx = dxSq * fx + dySq * sx;
        const dy = dxSq * fy + dySq * sy;
        const hx = x + dx * UNIT;
        const hy = y + dy * UNIT;
        // Off-board and corner-hole landings are intentionally allowed (self-destruct OK)
        const angle = Math.atan2(dy, dx);
        const dist  = Math.hypot(dx, dy);
        result.push({ x: hx, y: hy, angle, dist });
      }
    }
    return result;
  }

  const dirs    = dirAngles(type, facing);
  const maxDist = MAX_DIST[type] ?? 5;
  for (const angle of dirs) {
    for (let d = 1; d <= maxDist; d++) {
      // Reflection-traced endpoint after d squares of travel.
      // angle stored stays the ORIGINAL firing direction (physics reflects naturally).
      const end = tracePath(x, y, angle, d);
      result.push({ x: end.x, y: end.y, angle, dist: d });
    }
  }
  return result;
}

// Trace a ray from (sx, sy) at given angle for `squares` squares of length,
// reflecting off the 4 walls (excluding 1.5-square corner gaps).
// Terminates early if the ray enters any 1.5×1.5 corner-hole region.
function tracePath(sx, sy, angle, squares) {
  let posX = sx, posY = sy;
  let dx = Math.cos(angle), dy = Math.sin(angle);
  let remaining = squares * UNIT;
  const g = CORNER_GAP * UNIT;
  const corners = [
    [0, g, 0, g],            // TL
    [BW - g, BW, 0, g],      // TR
    [0, g, BH - g, BH],      // BL
    [BW - g, BW, BH - g, BH],// BR
  ];

  for (let iter = 0; iter < 16 && remaining > 1e-6; iter++) {
    let bestT = remaining;
    let bestType = null;   // 'wall_h' | 'wall_v' | 'hole'

    // Walls (only the wall segments outside the corner gaps)
    if (dy < 0) {
      const t = -posY / dy;
      if (t > 1e-6 && t < bestT) {
        const hx = posX + dx * t;
        if (hx >= g && hx <= BW - g) { bestT = t; bestType = 'wall_h'; }
      }
    }
    if (dy > 0) {
      const t = (BH - posY) / dy;
      if (t > 1e-6 && t < bestT) {
        const hx = posX + dx * t;
        if (hx >= g && hx <= BW - g) { bestT = t; bestType = 'wall_h'; }
      }
    }
    if (dx < 0) {
      const t = -posX / dx;
      if (t > 1e-6 && t < bestT) {
        const hy = posY + dy * t;
        if (hy >= g && hy <= BH - g) { bestT = t; bestType = 'wall_v'; }
      }
    }
    if (dx > 0) {
      const t = (BW - posX) / dx;
      if (t > 1e-6 && t < bestT) {
        const hy = posY + dy * t;
        if (hy >= g && hy <= BH - g) { bestT = t; bestType = 'wall_v'; }
      }
    }

    // Corner-hole entries (terminate path)
    for (const [x1, x2, y1, y2] of corners) {
      let tx1, tx2;
      if (Math.abs(dx) < 1e-9) {
        if (posX < x1 || posX > x2) continue;
        tx1 = -Infinity; tx2 = Infinity;
      } else {
        tx1 = (x1 - posX) / dx;
        tx2 = (x2 - posX) / dx;
        if (tx1 > tx2) { const tmp = tx1; tx1 = tx2; tx2 = tmp; }
      }
      let ty1, ty2;
      if (Math.abs(dy) < 1e-9) {
        if (posY < y1 || posY > y2) continue;
        ty1 = -Infinity; ty2 = Infinity;
      } else {
        ty1 = (y1 - posY) / dy;
        ty2 = (y2 - posY) / dy;
        if (ty1 > ty2) { const tmp = ty1; ty1 = ty2; ty2 = tmp; }
      }
      const tEnter = Math.max(tx1, ty1);
      const tExit  = Math.min(tx2, ty2);
      if (tEnter < tExit && tEnter > 1e-6 && tEnter < bestT) {
        bestT = tEnter; bestType = 'hole';
      }
    }

    posX += dx * bestT;
    posY += dy * bestT;
    remaining -= bestT;

    if (bestType === 'hole')   break;
    if (bestType === 'wall_v') dx = -dx;
    if (bestType === 'wall_h') dy = -dy;
    if (bestType === null)     break;   // no obstacle found within remaining
  }
  return { x: posX, y: posY };
}

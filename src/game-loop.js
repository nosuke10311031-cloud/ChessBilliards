// =====================================================================
// MAIN LOOP
// =====================================================================
function tick() {
  // ── Cueing: check if animation finished → fire ──
  if (gameState === STATE.CUEING && cueState) {
    const progress = (performance.now() - cueState.startTime) / CUE_DURATION;
    if (progress >= 1) {
      // Impact: sound + apply velocity (wake first — setVelocity alone won't wake a sleeping body)
      playKnock();
      const vel = cueState.dist * velPerSquare + STOP_THRESHOLD;  // affine: exact N-square travel
      Sleeping.set(cueState.piece.body, false);
      MBody.setVelocity(cueState.piece.body, {
        x: vel * Math.cos(cueState.angle),
        y: vel * Math.sin(cueState.angle),
      });
      selectedPiece = null;
      cueState      = null;
      gameState     = STATE.PHYSICS;
      physicsAcc    = 0;
      physicsLastTime = 0;
    }
  }

  // ── Knight flight: linear interpolation + stomp on landing ──
  if (gameState === STATE.KNIGHT_FLYING && knightFlight) {
    const k = knightFlight;
    const progress = Math.min(1, (performance.now() - k.startTime) / KNIGHT_FLIGHT_DURATION);

    const nx = k.startX + (k.endX - k.startX) * progress;
    const ny = k.startY + (k.endY - k.startY) * progress;
    k.piece.x = nx; k.piece.y = ny;
    MBody.setPosition(k.piece.body, { x: nx, y: ny });

    if (progress >= 1) {
      // Stomp first (sets contact pieces' velocities), then restore collisions
      // Fixed-facing variant: the knight keeps its original facing — it is NOT
      // re-pointed toward its flight direction.
      performStomp(k.piece, k.angle);
      k.piece.body.isSensor = false;
      MBody.setVelocity(k.piece.body, { x: 0, y: 0 });  // knight itself stays

      selectedPiece = null;
      knightFlight  = null;
      gameState     = STATE.PHYSICS;
      physicsAcc    = 0;
      physicsLastTime = 0;
      // If landed in a corner hole, the next PHYSICS frame's inCornerHole check
      // picks it up and routes through the unified fall pipeline.
    }
  }

  // ── Physics: step engine, sync positions, detect falls + stop ──
  if (gameState === STATE.PHYSICS) {
    // Real-time stepping: advance physics by accumulated wall-clock time,
    // capped at 4 substeps per frame to avoid spiral-of-death on slow frames.
    const nowMs = performance.now();
    if (physicsLastTime === 0) physicsLastTime = nowMs;
    physicsAcc += Math.min(nowMs - physicsLastTime, 100);   // cap delta to 100ms
    physicsLastTime = nowMs;

    let steps = 0;
    while (physicsAcc >= STEP_MS && steps < 4) {
      Engine.update(engine, STEP_MS);
      physicsAcc -= STEP_MS;
      steps++;
    }

    for (const piece of pieces) {
      if (!piece.body || piece.fallen || piece.falling) continue;
      piece.x = piece.body.position.x;
      piece.y = piece.body.position.y;

      // Track last non-zero velocity so facing can be updated at turn end
      const vx = piece.body.velocity.x, vy = piece.body.velocity.y;
      if (Math.hypot(vx, vy) > STOP_THRESHOLD) {
        piece.lastVel = { x: vx, y: vy };
      }

      if (inCornerHole(piece.x, piece.y)) {
        piece.falling   = true;
        piece.fallStart = performance.now();
        Composite.remove(world, piece.body);
        console.log(`[Fall] ${piece.color} ${piece.type}`);
      }
    }

    // Advance fade-out; mark fully gone when duration elapsed
    for (const piece of pieces) {
      if (piece.falling && !piece.fallen &&
          performance.now() - piece.fallStart >= FADE_DURATION) {
        piece.fallen = true;
      }
    }

    // Turn ends only after all physics AND all fade-outs are complete
    const allStopped = pieces.every(p => {
      if (p.fallen)  return true;
      if (p.falling) return false;   // still fading — keep waiting
      if (!p.body)   return true;
      return Math.hypot(p.body.velocity.x, p.body.velocity.y) < STOP_THRESHOLD;
    });

    if (allStopped) {
      stopCounter++;
      if (stopCounter >= STOP_FRAMES) {
        stopCounter = 0;
        // Fixed-facing variant: pieces keep their ORIGINAL facing for the whole
        // game. We still clear lastVel each turn, but never re-point facing.
        for (const piece of pieces) {
          if (!piece.fallen && piece.lastVel) {
            piece.lastVel = null;
          }
        }
        // Step 9: win check — fallen flags are final here (all fades completed)
        const result = checkWin();
        if (result !== null) {
          gameResult = result;
          gameState  = STATE.GAMEOVER;
        } else {
          currentTurn = currentTurn === 'white' ? 'black' : 'white';
          document.getElementById('turnDisplay').textContent =
            currentTurn === 'white' ? '白の番' : '黒の番';
          gameState = STATE.IDLE;
        }
      }
    } else {
      stopCounter = 0;
    }
  }

  render();
  requestAnimationFrame(tick);
}

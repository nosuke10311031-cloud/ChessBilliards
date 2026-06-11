// =====================================================================
// CALIBRATION  (Section 6.2)
// =====================================================================
function calibrate() {
  const testEng  = Engine.create({ gravity: { x: 0, y: 0 } });
  const testBody = Bodies.circle(50000, 50000, BALL_R, {
    frictionAir: FRICTION_AIR, friction: 0, frictionStatic: 0, restitution: 0,
  });
  MBody.setInertia(testBody, Infinity);
  Composite.add(testEng.world, testBody);

  const V0 = 1;
  MBody.setVelocity(testBody, { x: V0, y: 0 });

  let totalDist = 0, prevX = testBody.position.x;
  for (let i = 0; i < 10000; i++) {
    Engine.update(testEng, STEP_MS);
    totalDist += Math.abs(testBody.position.x - prevX);
    prevX = testBody.position.x;
    if (Math.hypot(testBody.velocity.x, testBody.velocity.y) < STOP_THRESHOLD) break;
  }

  // Affine correction: V0_fire(N) = N * velPerSquare + STOP_THRESHOLD
  // Derived from D = (V0 - T) / f and D_measured = (1 - T) / f
  // → velPerSquare = UNIT * (1 - T) / D_measured ; offset = T
  velPerSquare = UNIT * (1 - STOP_THRESHOLD) / totalDist;
  console.log(`[Calibration] D=${totalDist.toFixed(2)}px | velPerSquare=${velPerSquare.toFixed(6)} | offset=${STOP_THRESHOLD}`);
}

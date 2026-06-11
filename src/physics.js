// =====================================================================
// PHYSICS INIT
// =====================================================================
function initPhysics() {
  if (!engine) {
    engine = Engine.create();
    engine.gravity.x = 0;
    engine.gravity.y = 0;
    engine.enableSleeping = true;   // sleeping pieces skip physics → less CPU
    world = engine.world;
  } else {
    Composite.clear(world, false);
  }

  const gap = CORNER_GAP * UNIT, T = WALL_THICK;
  const wOpts = { isStatic: true, restitution: WALL_RESTITUTION,
                  friction: 0, frictionStatic: 0, frictionAir: 0, label: 'wall' };

  Composite.add(world, [
    Bodies.rectangle(BW / 2,     -T / 2,    BW - 2 * gap, T, wOpts),  // top
    Bodies.rectangle(BW / 2,  BH + T / 2,   BW - 2 * gap, T, wOpts),  // bottom
    Bodies.rectangle(-T / 2,    BH / 2,   T, BH - 2 * gap,   wOpts),  // left
    Bodies.rectangle(BW + T / 2, BH / 2,  T, BH - 2 * gap,   wOpts),  // right
  ]);

  for (const piece of pieces) {
    const body = Bodies.circle(piece.x, piece.y, BALL_R, {
      mass: MASS[piece.type], restitution: BALL_RESTITUTION,
      friction: 0, frictionStatic: 0, frictionAir: FRICTION_AIR,
      label: `${piece.type}_${piece.color}`,
    });
    MBody.setInertia(body, Infinity);
    piece.body   = body;
    piece.fallen = false;
    Composite.add(world, body);
  }
}

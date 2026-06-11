# Chess Billiards source map — 向き固定版 (fixed-facing variant)

This is a branch of the main app, loaded by `../index-fixed-facing.html`.

**Difference from the original (`../src/`, loaded by `../index.html`):**
In the original, a piece turns to face its direction of travel after being
pushed or moved. In *this* variant the facing direction never changes — every
piece keeps its **initial** facing for the entire game. The only edits are in
`game-loop.js`: the turn-end "Step 7" facing update and the knight-landing
`facing = angle` assignment are both removed. Everything else is identical.

The split source files are loaded in the order below.

- `styles.css`: Page layout and button/canvas styling.
- `config.js`: Constants, canvas setup, symbols, and shared game state.
- `audio.js`: Cue-hit sound effects.
- `calibration.js`: Velocity calibration for square-based movement.
- `pieces.js`: Initial chess piece placement.
- `physics.js`: Matter.js world, walls, and body setup.
- `moves.js`: Move highlight calculation, reflected paths, holes, knight stomp, and win checks.
- `actions.js`: Piece selection, cue start, and knight flight start.
- `input.js`: Canvas click handling.
- `draw.js`: Board, pieces, highlights, cue animation, and game-over rendering.
- `game-loop.js`: Animation loop, physics stepping, falls, and turns.
- `main.js`: Init/reset wiring and startup.

Backups from before the split are in `../backups/2026-06-10-before-split/`.

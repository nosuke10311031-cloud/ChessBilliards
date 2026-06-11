// =====================================================================
// CONSTANTS
// =====================================================================
const UNIT            = 40;
const BOARD_W         = 12;
const BOARD_H         = 14;
const BALL_DIAMETER   = 0.85;
const BALL_R          = (BALL_DIAMETER / 2) * UNIT;   // 17 px
const CORNER_GAP      = 1.5;
const MARGIN          = 40;   // small UI margin (highlights stay on-board via reflection)

const FRICTION_AIR     = 0.02;
const WALL_RESTITUTION = 1.0;    // fully elastic walls (no energy loss)
const BALL_RESTITUTION = 1.0;    // fully elastic ball-to-ball collisions
const STOP_THRESHOLD   = 0.15;   // px/step — raised 3x to cut the slow tail of exp. decay
const STOP_FRAMES      = 12;     // frames all pieces must be still before turn ends
const STEP_MS          = 1000 / 60;

const CUE_DURATION   = 400;      // ms for cue swing animation
const FADE_DURATION  = 400;      // ms for fallen-piece fade-out

const KNIGHT_SIZES           = [1, 2, 3, 4];   // L-shape sizes
const KNIGHT_FORCE           = 4;              // stomp force (squares)
const KNIGHT_FLIGHT_DURATION = 400;            // ms
const KNIGHT_FLIGHT_PEAK     = 1.3;            // peak sprite scale during flight
const HIGHLIGHT_R    = 9;        // visual radius of highlight dots (px)

// Derived
const BW = BOARD_W * UNIT;
const BH = BOARD_H * UNIT;
const CW = BW + MARGIN * 2;
const CH = BH + MARGIN * 2;
const WALL_THICK = 60;

const MASS    = { P: 1, N: 1.1, B: 1.1, R: 1.1, Q: 1.2, K: 1.2 };
const MAX_DIST = { P: 5, R: 10, B: 10, Q: 11, K: 5 };

const { Engine, Bodies, Composite, Body: MBody, Sleeping } = Matter;

// =====================================================================
// CANVAS
// =====================================================================
const canvas = document.getElementById('gameCanvas');
const ctx    = canvas.getContext('2d');
canvas.width  = CW;
canvas.height = CH;

const toC = v => v + MARGIN;     // physics coord → canvas coord
const sqX = col => (col + 0.5) * UNIT;
const sqY = row => (row + 0.5) * UNIT;

// =====================================================================
// SYMBOLS
// =====================================================================
const SYMS = {
  white: { K: '♔', Q: '♕', R: '♖', B: '♗', N: '♘', P: '♙' },
  black: { K: '♚', Q: '♛', R: '♜', B: '♝', N: '♞', P: '♟' },
};
const BACK_ROW = ['R', 'N', 'B', 'Q', 'K', 'B', 'N', 'R'];

// =====================================================================
// PHYSICS STATE
// =====================================================================
let engine = null;
let world  = null;
let velPerSquare = 0;   // px/step per desired square — set by calibrate()

// =====================================================================
// GAME STATE MACHINE
// =====================================================================
const STATE = { IDLE: 'idle', SELECTED: 'selected', CUEING: 'cueing', PHYSICS: 'physics', GAMEOVER: 'gameover', KNIGHT_FLYING: 'knight_flying' };

let gameState     = STATE.IDLE;
let currentTurn   = 'white';
let selectedPiece = null;
let highlights    = [];   // [{ x, y, angle, dist }]  — physics coords
let cueState      = null; // { piece, angle, dist, startTime }
let stopCounter   = 0;
let pieces        = [];
let gameResult    = null;  // 'white' | 'black' | 'draw' | null
let knightFlight  = null;  // { piece, startX, startY, endX, endY, startTime, angle }

// Real-time physics stepping
let physicsAcc      = 0;     // ms of unsimulated wall-clock time
let physicsLastTime = 0;     // performance.now() at last tick

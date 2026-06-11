// =====================================================================
// AUDIO — Web Audio API knock sound
// =====================================================================
let audioCtx = null;
function getAC() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  return audioCtx;
}

function playKnock() {
  const ac = getAC();
  const t  = ac.currentTime;

  // Low-frequency thud (body of cue hitting ball)
  const osc = ac.createOscillator();
  const og  = ac.createGain();
  osc.frequency.setValueAtTime(380, t);
  osc.frequency.exponentialRampToValueAtTime(90, t + 0.09);
  og.gain.setValueAtTime(0.55, t);
  og.gain.exponentialRampToValueAtTime(0.001, t + 0.11);
  osc.connect(og);
  og.connect(ac.destination);
  osc.start(t);
  osc.stop(t + 0.13);

  // High-frequency transient click
  const bufLen = Math.ceil(ac.sampleRate * 0.025);
  const buf    = ac.createBuffer(1, bufLen, ac.sampleRate);
  const data   = buf.getChannelData(0);
  for (let i = 0; i < bufLen; i++) data[i] = (Math.random() * 2 - 1);
  const src = ac.createBufferSource();
  const ng  = ac.createGain();
  src.buffer = buf;
  ng.gain.setValueAtTime(0.25, t);
  ng.gain.exponentialRampToValueAtTime(0.001, t + 0.025);
  src.connect(ng);
  ng.connect(ac.destination);
  src.start(t);
}

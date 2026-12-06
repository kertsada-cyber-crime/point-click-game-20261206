// Procedural WebAudio sounds for Gull Rock: no audio files, everything is
// synthesised when it is needed. The context is created on the first user
// gesture (browsers forbid sound before one) and every call is safe to make
// before that — it simply does nothing until the context exists.

let ctx = null;
let rainNodes = null;

export function ensureAudio() {
  if (ctx) return;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    startRain(ctx);
  } catch {
    ctx = null;
  }
}

function startRain(audioCtx) {
  // Rain is looped filtered noise, kept very quiet under everything else.
  const length = audioCtx.sampleRate * 2;
  const buffer = audioCtx.createBuffer(1, length, audioCtx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
  const source = audioCtx.createBufferSource();
  source.buffer = buffer;
  source.loop = true;
  const filter = audioCtx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 900;
  const gain = audioCtx.createGain();
  gain.gain.value = 0.035;
  source.connect(filter).connect(gain).connect(audioCtx.destination);
  source.start();
  rainNodes = { source, gain };
}

function tone(freq, dur, type, vol, when = 0, slideTo = null) {
  if (!ctx) return;
  const t0 = ctx.currentTime + when;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export function playClick() {
  tone(620, 0.07, 'triangle', 0.12);
}

export function playStep() {
  tone(140, 0.05, 'sine', 0.05);
}

export function playPickup() {
  tone(880, 0.09, 'sine', 0.14);
  tone(1318, 0.14, 'sine', 0.12, 0.07);
}

export function playPour() {
  // A short descending gurgle: three quick low blips.
  tone(320, 0.1, 'sine', 0.1, 0, 210);
  tone(280, 0.1, 'sine', 0.09, 0.12, 190);
  tone(240, 0.12, 'sine', 0.09, 0.24, 160);
}

export function playStrike() {
  tone(1900, 0.05, 'square', 0.05);
  tone(1200, 0.08, 'sawtooth', 0.04, 0.05);
  tone(660, 0.35, 'sine', 0.12, 0.12, 880);
}

export function playCreak() {
  // The lamp-room door: a slow low sawtooth slide with a wooden knock.
  tone(90, 0.7, 'sawtooth', 0.07, 0, 55);
  tone(180, 0.4, 'triangle', 0.05, 0.1, 120);
  tone(70, 0.12, 'sine', 0.14, 0.72);
}

export function playChime() {
  // The lamp wakes: a rising arpeggio, the game's one moment of triumph.
  const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
  notes.forEach((freq, i) => tone(freq, 0.5, 'sine', 0.13, i * 0.11));
  tone(261.6, 1.1, 'triangle', 0.06, 0.1);
}

export function playDenied() {
  tone(196, 0.12, 'square', 0.05);
  tone(155, 0.16, 'square', 0.05, 0.1);
}

export function setRainLouder(loud) {
  if (rainNodes) rainNodes.gain.gain.value = loud ? 0.06 : 0.035;
}

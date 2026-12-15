// audio.js — tiny WebAudio chimes, synthesized offline. The find chime
// climbs a pentatonic ladder with the combo, so a hot streak sounds hot.

let ctx = null;
let muted = false;
const LADDER = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51];

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function tone(freq, at, dur, type = "sine", gain = 0.16) {
  if (muted) return;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === "suspended") ctx.resume();
    const osc = ctx.createOscillator(), amp = ctx.createGain();
    osc.type = type; osc.frequency.value = freq;
    amp.gain.setValueAtTime(gain, ctx.currentTime + at);
    amp.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + at + dur);
    osc.connect(amp).connect(ctx.destination);
    osc.start(ctx.currentTime + at); osc.stop(ctx.currentTime + at + dur + 0.02);
  } catch { /* sound is decoration; never break the hunt */ }
}

export function playFind(combo) {
  const step = LADDER[Math.min(combo - 1, LADDER.length - 1)];
  tone(step, 0, 0.28); tone(step * 2, 0.06, 0.22, "sine", 0.07);
}
export function playMiss() { tone(146.83, 0, 0.22, "triangle", 0.14); tone(110, 0.05, 0.26, "triangle", 0.1); }
export function playHint() { tone(1567.98, 0, 0.3, "sine", 0.08); tone(2093, 0.12, 0.34, "sine", 0.06); }
export function playWin() { [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((f, i) => tone(f, i * 0.11, 0.42)); }
export function playLose() { [392, 329.63, 261.63].forEach((f, i) => tone(f, i * 0.16, 0.4, "triangle", 0.12)); }

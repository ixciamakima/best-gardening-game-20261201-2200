// audio.js — tiny WebAudio chimes synthesised in code (no audio files,
// no network): a splash for watering, a pop for harvest, a coin arpeggio
// for selling. Sound starts only after the first user gesture.
let ctx = null;

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, start, dur, type = 'sine', gain = 0.08) {
  const ac = ensureContext(); if (!ac) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type; osc.frequency.value = freq;
  amp.gain.setValueAtTime(gain, ac.currentTime + start);
  amp.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + start + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(ac.currentTime + start);
  osc.stop(ac.currentTime + start + dur);
}

export function playPlant() { tone(320, 0, 0.12, 'triangle'); tone(420, 0.07, 0.12, 'triangle'); }
export function playWater() { tone(700, 0, 0.18, 'sine', 0.05); tone(520, 0.08, 0.2, 'sine', 0.05); tone(380, 0.16, 0.22, 'sine', 0.04); }
export function playHarvest() { tone(520, 0, 0.1, 'square', 0.05); tone(780, 0.08, 0.16, 'square', 0.05); }
export function playCoins() { [660, 880, 990, 1320].forEach((f, i) => tone(f, i * 0.07, 0.14, 'triangle', 0.07)); }
export function playError() { tone(160, 0, 0.18, 'sawtooth', 0.05); }
export function playSleep() { [440, 392, 330, 262].forEach((f, i) => tone(f, i * 0.13, 0.2, 'sine', 0.06)); }

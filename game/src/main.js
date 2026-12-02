// main.js — boots Sunpatch Gardens, runs the render loop, wires input,
// and exposes the deterministic screenshot hook (?shot=<scene>&seed=n)
// plus window.__sunpatchReady for the capture script to wait on.
import { createGameState } from './state.js';
import { makeRng } from './random.js';
import { renderGame, VIEW_W, VIEW_H } from './render.js';
import { handleClick, handleKey, toCanvasCoords } from './input.js';
import { applyShotScene } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW_W;
canvas.height = VIEW_H;

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') ?? 7) || 7;
const state = createGameState(makeRng(seed * 7919 + 13));
if (params.get('shot')) applyShotScene(state, params.get('shot'));

const status = document.getElementById('status');
function announce() {
  if (status) status.textContent = state.log[0] ?? '';
}

canvas.addEventListener('pointerdown', (ev) => {
  const { x, y } = toCanvasCoords(canvas, ev.clientX, ev.clientY);
  handleClick(state, x, y);
  announce();
});
window.addEventListener('keydown', (ev) => {
  if (handleKey(state, ev.key)) { ev.preventDefault(); announce(); }
});

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (state.waterAnim) {
    state.waterAnim.t += dt * 1.6;
    if (state.waterAnim.t >= 1) state.waterAnim = null;
  }
  for (const f of state.floaters) f.t += dt * 0.9;
  state.floaters = state.floaters.filter((f) => f.t < 1);
  renderGame(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Screenshot / playtest hook: the scene is staged and the first frame is
// on its way, so a capture tool can photograph a settled garden.
window.__sunpatch = { state, version: 'sunpatch-1' };
requestAnimationFrame(() => { window.__sunpatchReady = true; });
announce();

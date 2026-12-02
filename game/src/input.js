// input.js — mouse and keyboard control. Clicking a bed applies the tool
// in hand (or double-click smart-acts); the panel regions come from
// render.js hitRegions so what you see is exactly what you can click.
import { CROP_ORDER, GRID_COLS, GRID_ROWS } from './config.js';
import { advanceDay, applyToolToBed, buySeed, buyUpgrade, sellAllHarvest, smartAction } from './garden.js';
import { bedIndex } from './state.js';
import { hitRegions, VIEW_W, VIEW_H } from './render.js';
import { playCoins, playError, playHarvest, playPlant, playSleep, playWater } from './audio.js';

function soundFor(state, before, index) {
  const bed = state.beds[index];
  if (state.floaters.length > before) playHarvest();
  else if (state.waterAnim) playWater();
  else if (bed && bed.crop) playPlant();
}

export function handleClick(state, canvasX, canvasY) {
  const region = [...hitRegions].reverse().find((r) => canvasX >= r.x && canvasX <= r.x + r.w && canvasY >= r.y && canvasY <= r.y + r.h);
  if (!region) return;
  if (region.kind === 'bed') {
    const index = Number(region.id);
    state.cursor = { col: index % GRID_COLS, row: Math.floor(index / GRID_COLS) };
    const before = state.floaters.length;
    const ok = applyToolToBed(state, index);
    if (ok) soundFor(state, before, index); else playError();
  } else if (region.kind === 'seed') {
    if (state.selectedSeed === region.id) { if (buySeed(state, region.id)) playCoins(); else playError(); }
    else { state.selectedSeed = region.id; state.tool = 'plant'; }
  } else if (region.kind === 'tool') {
    state.tool = region.id;
  } else if (region.kind === 'sell' || region.kind === 'sleep') {
    if (sellAllHarvest(state)) playCoins(); else playError();
  } else if (region.kind === 'sleepbtn') {
    advanceDay(state); playSleep();
  } else if (region.kind === 'upgrade') {
    buyCheapestUpgrade(state);
  }
}

function buyCheapestUpgrade(state) {
  const order = ['boots', 'bigcan', 'hoe'];
  for (const id of order) if (!state.upgrades[id]) { if (buyUpgrade(state, id)) playCoins(); else playError(); return; }
}

export function handleKey(state, key) {
  const cur = state.cursor;
  if (key === 'ArrowLeft') cur.col = Math.max(0, cur.col - 1);
  else if (key === 'ArrowRight') cur.col = Math.min(GRID_COLS - 1, cur.col + 1);
  else if (key === 'ArrowUp') cur.row = Math.max(0, cur.row - 1);
  else if (key === 'ArrowDown') cur.row = Math.min(GRID_ROWS - 1, cur.row + 1);
  else if (key === ' ') { const i = bedIndex(cur.col, cur.row); if (!smartAction(state, i)) playError(); }
  else if (key === 'q' || key === 'Q') state.tool = 'plant';
  else if (key === 'w' || key === 'W') state.tool = 'water';
  else if (key === 'e' || key === 'E') state.tool = 'harvest';
  else if (key === 'r' || key === 'R') state.tool = 'clear';
  else if (key === 'n' || key === 'N') { advanceDay(state); playSleep(); }
  else if (key === 'b' || key === 'B') { if (buySeed(state, state.selectedSeed)) playCoins(); else playError(); }
  else if (key === 's' || key === 'S') { if (sellAllHarvest(state)) playCoins(); else playError(); }
  else if (/^[1-6]$/.test(key)) { state.selectedSeed = CROP_ORDER[Number(key) - 1]; state.tool = 'plant'; }
  else return false;
  return true;
}

export function toCanvasCoords(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (clientX - rect.left) / rect.width * VIEW_W,
    y: (clientY - rect.top) / rect.height * VIEW_H,
  };
}

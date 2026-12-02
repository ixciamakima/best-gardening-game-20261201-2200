// render.js — all canvas drawing for Sunpatch Gardens: the beds are the
// hero on the left, a tidy always-visible panel on the right carries the
// season calendar, seed & harvest inventories, tools, quest and stall.
import { CROPS, CROP_ORDER, GRID_COLS, SEASONS, TOOLS, UPGRADES } from './config.js';
import { dayOfSeason, seasonIndexOf, stageOf } from './state.js';
import { cropStageLabel } from './garden.js';

export const VIEW_W = 1280;
export const VIEW_H = 800;
export const BED_X = 24, BED_Y = 148, BED_W = 134, BED_H = 128, BED_GAP = 10;
export const PANEL_X = 908;

// Clickable regions rebuilt every frame; input.js reads this list.
export const hitRegions = [];

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}
function text(ctx, str, x, y, size, color, align = 'left', weight = '700') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px Verdana, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}
function hit(kind, id, x, y, w, h) { hitRegions.push({ kind, id, x, y, w, h }); }

export function bedRect(index) {
  const col = index % GRID_COLS, row = Math.floor(index / GRID_COLS);
  return { x: BED_X + col * (BED_W + BED_GAP), y: BED_Y + row * (BED_H + BED_GAP), w: BED_W, h: BED_H, col, row };
}

export function renderGame(ctx, state) {
  hitRegions.length = 0;
  const season = SEASONS[seasonIndexOf(state)];
  drawMeadow(ctx, state, season);
  drawTopBar(ctx, state, season);
  drawBeds(ctx, state, season);
  drawGardener(ctx, state);
  drawPanel(ctx, state, season);
  drawFloaters(ctx, state);
}

// ---- scenery -------------------------------------------------------------
function drawMeadow(ctx, state, season) {
  ctx.fillStyle = season.grass; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = season.grassDark;
  for (let i = 0; i < 26; i++) { // mowed stripes + tufts
    const x = (i * 197) % 900, y = 120 + ((i * 131) % 640);
    ctx.fillRect(x, y, 26, 5);
  }
  // wooden fence along the top of the beds
  ctx.fillStyle = '#a4713a';
  ctx.fillRect(14, 116, 880, 10); ctx.fillRect(14, 132, 880, 8);
  for (let x = 22; x < 890; x += 44) ctx.fillRect(x, 106, 12, 42);
  if (season.id === 'Winter') { ctx.fillStyle = '#ffffff'; for (let x = 22; x < 890; x += 44) ctx.fillRect(x, 104, 12, 5); }
  // two fruit trees framing the garden
  drawTree(ctx, 848, 84, season); drawTree(ctx, 52, 84, season);
  // seasonal dressing: blossom, sun sparkles, falling leaves, snow
  ctx.fillStyle = season.accent;
  for (let i = 0; i < 14; i++) {
    const x = 30 + ((i * 173) % 850), y = 96 + ((i * 89) % 30);
    ctx.beginPath(); ctx.arc(x, y, season.id === 'Winter' ? 3 : 4, 0, 7); ctx.fill();
  }
  text(ctx, season.id === 'Winter' ? 'The greenhouse beds stay warm under glass cloches' : season.tip, 30, 762, 15, '#ffffff');
}

function drawTree(ctx, x, y, season) {
  ctx.fillStyle = '#7a4a21'; ctx.fillRect(x - 7, y, 14, 34);
  const crown = season.id === 'Autumn' ? '#e08a2e' : season.id === 'Winter' ? '#bcd8cc' : '#3f9142';
  ctx.fillStyle = crown;
  ctx.beginPath(); ctx.arc(x, y - 14, 30, 0, 7); ctx.arc(x - 24, y + 2, 20, 0, 7); ctx.arc(x + 24, y + 2, 20, 0, 7); ctx.fill();
  ctx.fillStyle = season.accent;
  for (const [dx, dy] of [[-14, -18], [10, -26], [18, 0], [-22, 4]]) { ctx.beginPath(); ctx.arc(x + dx, y + dy, 4, 0, 7); ctx.fill(); }
}

function drawTopBar(ctx, state, season) {
  ctx.fillStyle = '#5d3a1a'; ctx.fillRect(0, 0, VIEW_W, 68);
  ctx.fillStyle = '#6f4622'; ctx.fillRect(0, 60, VIEW_W, 8);
  text(ctx, 'SUNPATCH GARDENS', 22, 34, 30, '#ffd93b', 'left', '900');
  const weatherLabel = { sunny: 'Sunny day', cloudy: 'Cloudy day', rain: 'RAIN — all beds watered!' }[state.weather];
  text(ctx, `Day ${state.day}  •  ${season.id}  •  ${weatherLabel}`, 400, 34, 20, '#ffffff');
  // stamina pips
  text(ctx, 'Energy', 838, 22, 13, '#ffd9a8');
  const pipStep = state.maxStamina > 12 ? 13 : 17;
  for (let i = 0; i < state.maxStamina; i++) {
    ctx.fillStyle = i < state.stamina ? '#ffb703' : '#3d2c17';
    ctx.beginPath(); ctx.arc(846 + i * pipStep, 46, state.maxStamina > 12 ? 5 : 6, 0, 7); ctx.fill();
  }
  // coin purse
  rr(ctx, 1096, 12, 168, 44, 12); ctx.fillStyle = '#2e5e1e'; ctx.fill();
  ctx.strokeStyle = '#ffd93b'; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, `${state.coins} coins`, 1180, 34, 21, '#ffd93b', 'center', '900');
  text(ctx, `Harvested ${state.totalHarvested} crops • Earned ${state.totalEarned}c this year`, 400, 56, 11.5, '#ffd9a8');
}

// ---- beds & crops ----------------------------------------------------------
function drawBeds(ctx, state, season) {
  for (let i = 0; i < state.beds.length; i++) {
    const bed = state.beds[i];
    const { x, y, w, h } = bedRect(i);
    // soil bed: wet soil is a deep chocolate, dry soil a pale tan
    rr(ctx, x, y, w, h, 12);
    ctx.fillStyle = bed.watered ? '#5a3a22' : '#9a6b3f'; ctx.fill();
    ctx.strokeStyle = '#6f4622'; ctx.lineWidth = 4; ctx.stroke();
    ctx.strokeStyle = bed.watered ? '#4a2f1b' : '#8a5c33'; ctx.lineWidth = 2;
    for (let r = 1; r < 4; r++) { ctx.beginPath(); ctx.moveTo(x + 10, y + r * 30); ctx.lineTo(x + w - 10, y + r * 30); ctx.stroke(); }
    if (bed.crop) drawCrop(ctx, bed, x, y, w, h);
    if (bed.weed) drawWeeds(ctx, x, y, w, h);
    if (bed.pest && bed.crop) drawPests(ctx, x, y, w, h);
    if (stageOf(bed) === 3) { // mature crops glow gold and pulse READY
      ctx.strokeStyle = '#ffd93b'; ctx.lineWidth = 4;
      rr(ctx, x + 3, y + 3, w - 6, h - 6, 10); ctx.stroke();
      text(ctx, 'READY!', x + w / 2, y + 14, 14, '#ffd93b', 'center', '900');
    }
    if (!bed.crop && !bed.weed) text(ctx, 'empty', x + w / 2, y + h / 2, 14, 'rgba(255,255,255,0.55)', 'center');
    if (bed.watered) text(ctx, 'wet', x + w - 22, y + h - 13, 12, '#9fd8ff', 'center', '900');
    hit('bed', String(i), x, y, w, h);
  }
  // cursor highlight on the keyboard-selected bed
  const cur = state.cursor;
  const r = bedRect(cur.row * GRID_COLS + cur.col);
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.setLineDash([8, 6]);
  rr(ctx, r.x - 4, r.y - 4, r.w + 8, r.h + 8, 14); ctx.stroke(); ctx.setLineDash([]);
  const bed = state.beds[cur.row * GRID_COLS + cur.col];
  const label = bed.crop ? `${CROPS[bed.crop].name} — ${cropStageLabel(bed)}${bed.watered ? ' • watered' : ' • DRY'}` : bed.weed ? 'Weedy bed — hoe it (R)' : 'Empty bed — plant a seed (Q)';
  rr(ctx, 24, 712, 560, 34, 10); ctx.fillStyle = 'rgba(46,32,16,0.85)'; ctx.fill();
  text(ctx, label, 40, 729, 16, '#ffe9b0');
}

function drawCrop(ctx, bed, x, y, w, h) {
  const crop = CROPS[bed.crop];
  const stage = stageOf(bed);
  const cx = x + w / 2, base = y + h - 18;
  if (stage === 0) { // seed: three pale dots in a mound
    ctx.fillStyle = '#c9a06a'; ctx.beginPath(); ctx.ellipse(cx, base - 6, 26, 9, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#f5e6bd';
    for (const dx of [-12, 0, 12]) { ctx.beginPath(); ctx.arc(cx + dx, base - 8, 4, 0, 7); ctx.fill(); }
    text(ctx, 'seed', cx, y + 26, 12, '#ffe9b0', 'center', '900');
    return;
  }
  if (stage === 1) { // sprout: a stem with two baby leaves
    ctx.strokeStyle = crop.leaf; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(cx, base); ctx.lineTo(cx, base - 26); ctx.stroke();
    ctx.fillStyle = crop.leaf;
    ctx.beginPath(); ctx.ellipse(cx - 10, base - 28, 11, 6, -0.6, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx + 10, base - 28, 11, 6, 0.6, 0, 7); ctx.fill();
    text(ctx, 'sprout', cx, y + 26, 12, '#c9f2c0', 'center', '900');
    return;
  }
  const mature = stage === 3;
  const s = mature ? 1 : 0.62; // young plants are the same plant, smaller
  ctx.save(); ctx.translate(cx, base); ctx.scale(s, s);
  if (bed.crop === 'carrot') drawCarrot(ctx, crop, mature);
  else if (bed.crop === 'tomato') drawTomato(ctx, crop, mature);
  else if (bed.crop === 'sunflower') drawSunflower(ctx, crop, mature);
  else if (bed.crop === 'pumpkin') drawPumpkin(ctx, crop, mature);
  else if (bed.crop === 'grapes') drawGrapes(ctx, crop, mature);
  else drawSnowpea(ctx, crop, mature);
  ctx.restore();
  text(ctx, mature ? crop.name : `young ${crop.name}`, cx, y + 26, 12, mature ? '#ffffff' : '#d8ecc8', 'center', '900');
}

function leafy(ctx, color, points) {
  ctx.fillStyle = color;
  for (const [px, py, r] of points) { ctx.beginPath(); ctx.arc(px, py, r, 0, 7); ctx.fill(); }
}
function drawCarrot(ctx, crop, mature) {
  leafy(ctx, crop.leaf, [[-14, -44, 10], [0, -54, 12], [14, -44, 10], [-6, -34, 9], [8, -34, 9]]);
  if (mature) for (const dx of [-16, 0, 16]) {
    ctx.fillStyle = crop.color; ctx.beginPath();
    ctx.moveTo(dx - 8, -26); ctx.lineTo(dx + 8, -26); ctx.lineTo(dx, 2); ctx.closePath(); ctx.fill();
  }
}
function drawTomato(ctx, crop, mature) {
  leafy(ctx, crop.leaf, [[-20, -30, 13], [0, -44, 15], [20, -30, 13], [-10, -16, 11], [12, -16, 11]]);
  if (mature) { ctx.fillStyle = crop.color; for (const [px, py] of [[-16, -22], [2, -32], [16, -14], [-2, -12]]) { ctx.beginPath(); ctx.arc(px, py, 9, 0, 7); ctx.fill(); } }
}
function drawSunflower(ctx, crop, mature) {
  ctx.strokeStyle = crop.leaf; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -58); ctx.stroke();
  leafy(ctx, crop.leaf, [[-13, -26, 9], [13, -38, 9]]);
  if (mature) {
    ctx.fillStyle = crop.color;
    for (let a = 0; a < 10; a++) { const t = a / 10 * Math.PI * 2; ctx.beginPath(); ctx.ellipse(Math.cos(t) * 17, -66 + Math.sin(t) * 17, 9, 6, t, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#7a4a21'; ctx.beginPath(); ctx.arc(0, -66, 13, 0, 7); ctx.fill();
  } else { ctx.fillStyle = '#b7d94e'; ctx.beginPath(); ctx.arc(0, -60, 10, 0, 7); ctx.fill(); }
}
function drawPumpkin(ctx, crop, mature) {
  leafy(ctx, crop.leaf, [[-26, -18, 13], [0, -28, 15], [26, -18, 13], [-14, -8, 11], [16, -8, 11]]);
  if (mature) {
    ctx.fillStyle = crop.color; ctx.beginPath(); ctx.ellipse(0, -12, 30, 22, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#c85f00'; ctx.lineWidth = 3;
    for (const dx of [-16, 0, 16]) { ctx.beginPath(); ctx.ellipse(dx, -12, 10, 21, 0, 0, 7); ctx.stroke(); }
    ctx.fillStyle = '#35793f'; ctx.fillRect(-3, -40, 6, 9);
  }
}
function drawGrapes(ctx, crop, mature) {
  ctx.strokeStyle = '#8a5c33'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-28, 0); ctx.lineTo(-28, -56); ctx.moveTo(28, 0); ctx.lineTo(28, -56); ctx.moveTo(-28, -50); ctx.lineTo(28, -50); ctx.stroke();
  leafy(ctx, crop.leaf, [[-18, -44, 10], [4, -52, 11], [22, -40, 10]]);
  if (mature) { ctx.fillStyle = crop.color; for (const [px, py] of [[-8, -34], [4, -34], [-2, -24], [-8, -14], [4, -14], [-2, -4]]) { ctx.beginPath(); ctx.arc(px, py, 7, 0, 7); ctx.fill(); } }
}
function drawSnowpea(ctx, crop, mature) {
  ctx.strokeStyle = crop.leaf; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-14, 0); ctx.quadraticCurveTo(-6, -34, 2, -52); ctx.moveTo(14, 0); ctx.quadraticCurveTo(8, -28, 16, -44); ctx.stroke();
  leafy(ctx, crop.leaf, [[-10, -30, 9], [8, -44, 10], [16, -24, 8]]);
  if (mature) { ctx.fillStyle = crop.color; for (const [px, py] of [[-8, -20], [8, -30]]) { ctx.beginPath(); ctx.ellipse(px, py, 6, 13, 0.4, 0, 7); ctx.fill(); } }
}
function drawWeeds(ctx, x, y, w, h) {
  ctx.strokeStyle = '#5e7d2a'; ctx.lineWidth = 3;
  for (const dx of [22, 44, 96, 116]) {
    ctx.beginPath(); ctx.moveTo(x + dx, y + h - 10);
    ctx.quadraticCurveTo(x + dx - 8, y + h - 42, x + dx - 13, y + h - 52);
    ctx.moveTo(x + dx, y + h - 10);
    ctx.quadraticCurveTo(x + dx + 8, y + h - 40, x + dx + 13, y + h - 50); ctx.stroke();
  }
  text(ctx, 'WEEDS', x + w / 2, y + 16, 13, '#d7e98a', 'center', '900');
}
function drawPests(ctx, x, y, w, h) {
  ctx.fillStyle = '#333333';
  for (const [dx, dy] of [[30, 44], [52, 30], [88, 40], [102, 58]]) { ctx.beginPath(); ctx.arc(x + dx, y + dy, 4, 0, 7); ctx.fill(); }
  text(ctx, 'aphids!', x + w / 2, y + h - 26, 12, '#ffb3b3', 'center', '900');
}

// ---- the gardener with the watering can in hand ---------------------------
export function drawGardener(ctx, state) {
  const cur = bedRect(state.cursor.row * GRID_COLS + state.cursor.col);
  const gx = cur.x + cur.w - 6, gy = cur.y + cur.h - 8;
  const pouring = state.tool === 'water' || (state.waterAnim && state.waterAnim.t < 1);
  // body, straw hat, smiling face
  ctx.fillStyle = '#38618c'; rr(ctx, gx - 16, gy - 52, 32, 38, 10); ctx.fill();       // overalls
  ctx.fillStyle = '#f2b25c'; ctx.beginPath(); ctx.arc(gx, gy - 62, 14, 0, 7); ctx.fill(); // face
  ctx.fillStyle = '#ffd93b'; ctx.beginPath(); ctx.ellipse(gx, gy - 72, 24, 7, 0, 0, 7); ctx.fill(); // hat brim
  ctx.beginPath(); ctx.arc(gx, gy - 76, 12, 0, Math.PI, true); ctx.fill();
  ctx.fillStyle = '#333'; ctx.beginPath(); ctx.arc(gx - 5, gy - 62, 2, 0, 7); ctx.arc(gx + 5, gy - 62, 2, 0, 7); ctx.fill();
  // arm reaching out holding the watering can, tilted as it pours
  ctx.strokeStyle = '#f2b25c'; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(gx - 12, gy - 44); ctx.lineTo(gx - 38, gy - 52); ctx.stroke();
  ctx.save(); ctx.translate(gx - 48, gy - 50); ctx.rotate(pouring ? -0.5 : -0.15);
  ctx.fillStyle = '#2e9bc6'; rr(ctx, -16, -12, 34, 24, 6); ctx.fill();                  // can body
  ctx.fillStyle = '#1f7396'; ctx.beginPath(); ctx.moveTo(-16, -4); ctx.lineTo(-30, -14); ctx.lineTo(-28, 0); ctx.closePath(); ctx.fill(); // spout
  ctx.strokeStyle = '#1f7396'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(8, -14, 9, Math.PI, 0); ctx.stroke(); // handle
  ctx.restore();
  if (pouring) { // water droplets arcing from spout to soil
    ctx.fillStyle = 'rgba(120,200,255,0.9)';
    for (let i = 0; i < 12; i++) {
      const t = i / 12, dx = gx - 86 + t * 30, dy = gy - 66 + t * t * 44 + (i % 3) * 4;
      ctx.beginPath(); ctx.arc(dx, dy, 3.4, 0, 7); ctx.fill();
    }
    text(ctx, 'WATERING!', gx - 58, gy - 104, 15, '#bfe8ff', 'center', '900');
  }
  text(ctx, 'YOU', gx, gy + 8, 12, '#ffffff', 'center', '900');
}

// ---- right-hand panel -------------------------------------------------------
function drawPanel(ctx, state, season) {
  const px = PANEL_X;
  rr(ctx, px, 76, 356, 708, 16); ctx.fillStyle = '#fdf6e3'; ctx.fill();
  ctx.strokeStyle = '#a4713a'; ctx.lineWidth = 3; ctx.stroke();
  drawCalendar(ctx, state, season, px);
  drawSeedInventory(ctx, state, px);
  drawHarvestInventory(ctx, state, px);
  drawTools(ctx, state, px);
  drawQuestAndStall(ctx, state, px);
  // message log
  text(ctx, state.log[0] ?? '', px + 16, 742, 13.5, '#5d3a1a', 'left', '700');
  text(ctx, state.log[1] ?? '', px + 16, 764, 12.5, '#8a6a45', 'left', '400');
}

function drawCalendar(ctx, state, season, px) {
  text(ctx, 'SEASON CALENDAR', px + 16, 100, 17, '#5d3a1a', 'left', '900');
  const idx = seasonIndexOf(state);
  SEASONS.forEach((s, i) => {
    const x = px + 16 + i * 82;
    rr(ctx, x, 112, 74, 40, 9);
    ctx.fillStyle = i === idx ? '#ffd93b' : '#e8dcc0'; ctx.fill();
    if (i === idx) { ctx.strokeStyle = '#b8860b'; ctx.lineWidth = 3; ctx.stroke(); }
    text(ctx, s.id.slice(0, 3).toUpperCase(), x + 37, 126, 13, '#5d3a1a', 'center', '900');
    text(ctx, i === idx ? `Day ${dayOfSeason(state)}/7` : '7 days', x + 37, 143, 11, '#7a5a30', 'center');
  });
  for (let d = 1; d <= 7; d++) { // day dots of the current season week
    ctx.fillStyle = d < dayOfSeason(state) ? '#3e9b4f' : d === dayOfSeason(state) ? '#f5821f' : '#d8cba6';
    ctx.beginPath(); ctx.arc(px + 30 + (d - 1) * 22, 168, 7, 0, 7); ctx.fill();
  }
  text(ctx, `${season.id} — ${season.short}`, px + 182, 168, 12, '#5d3a1a', 'left', '700');
}

function drawSeedInventory(ctx, state, px) {
  text(ctx, `SEED INVENTORY  (click = select, B = buy 2)`, px + 16, 196, 14.5, '#5d3a1a', 'left', '900');
  CROP_ORDER.forEach((id, i) => {
    const crop = CROPS[id], y = 210 + i * 37;
    const selected = state.selectedSeed === id;
    rr(ctx, px + 14, y, 328, 32, 8);
    ctx.fillStyle = selected ? '#ffe9a8' : '#f3ead2'; ctx.fill();
    if (selected) { ctx.strokeStyle = '#f5821f'; ctx.lineWidth = 3; ctx.stroke(); }
    ctx.fillStyle = crop.color; ctx.beginPath(); ctx.arc(px + 34, y + 16, 9, 0, 7); ctx.fill();
    text(ctx, `${crop.name}`, px + 52, y + 16, 14.5, '#3a2a12', 'left', '900');
    text(ctx, `${crop.days}d • sell ${crop.sell}c${crop.season === SEASONS[seasonIndexOf(state)].id ? ' • SEASON x2' : ''}`, px + 138, y + 16, 12, '#7a5a30');
    text(ctx, `x${state.seeds[id]}`, px + 300, y + 16, 15, state.seeds[id] ? '#2e5e1e' : '#c0392b', 'center', '900');
    text(ctx, `${crop.cost}c`, px + 330, y + 16, 12, '#7a5a30', 'right');
    hit('seed', id, px + 14, y, 328, 32);
  });
}

function drawHarvestInventory(ctx, state, px) {
  const y0 = 444;
  text(ctx, 'HARVEST BASKET', px + 16, y0, 14.5, '#5d3a1a', 'left', '900');
  const items = CROP_ORDER.filter((id) => state.harvest[id] > 0);
  if (items.length === 0) text(ctx, 'Basket is empty — harvest a READY crop!', px + 16, y0 + 22, 13, '#8a6a45');
  items.slice(0, 3).forEach((id, i) => {
    const crop = CROPS[id], y = y0 + 12 + i * 24;
    ctx.fillStyle = crop.color; ctx.beginPath(); ctx.arc(px + 26, y + 8, 7, 0, 7); ctx.fill();
    text(ctx, `${crop.name} x${state.harvest[id]}  (${crop.sell}c each)`, px + 42, y + 8, 13.5, '#3a2a12', 'left', '700');
  });
  rr(ctx, px + 196, y0 - 12, 146, 32, 9); ctx.fillStyle = '#3e9b4f'; ctx.fill();
  text(ctx, 'SELL ALL', px + 269, y0 + 4, 15, '#ffffff', 'center', '900');
  hit('sell', 'sell', px + 196, y0 - 12, 146, 32);
}

function drawTools(ctx, state, px) {
  const y0 = 540;
  text(ctx, 'TOOLS IN HAND', px + 16, y0, 14.5, '#5d3a1a', 'left', '900');
  TOOLS.forEach((tool, i) => {
    const x = px + 14 + (i % 2) * 168, y = y0 + 10 + Math.floor(i / 2) * 36;
    rr(ctx, x, y, 160, 30, 8);
    ctx.fillStyle = state.tool === tool.id ? '#2e9bc6' : '#e8dcc0'; ctx.fill();
    text(ctx, `${tool.name}`, x + 80, y + 15, 12.5, state.tool === tool.id ? '#ffffff' : '#5d3a1a', 'center', '900');
    hit('tool', tool.id, x, y, 160, 30);
  });
  if (state.tool === 'water') text(ctx, 'Watering can IN HAND — click a dry bed!', px + 16, y0 + 92, 13, '#1f7396', 'left', '900');
}

function drawQuestAndStall(ctx, state, px) {
  const y0 = 648;
  rr(ctx, px + 14, y0, 328, 62, 10); ctx.fillStyle = '#fff3c9'; ctx.fill();
  ctx.strokeStyle = '#b8860b'; ctx.lineWidth = 2; ctx.stroke();
  const q = state.quest;
  text(ctx, `DAILY QUEST: harvest ${q.need} ${CROPS[q.crop].name}  (${Math.min(q.got, q.need)}/${q.need})`, px + 26, y0 + 18, 13.5, '#7a5200', 'left', '900');
  text(ctx, q.done ? `Done! +${q.reward}c paid  •  Upgrades owned: ${UPGRADES.filter((u) => state.upgrades[u.id]).length}/3` : `Reward ${q.reward}c  •  Upgrades: ${UPGRADES.filter((u) => state.upgrades[u.id]).map((u) => u.name).join(', ') || 'none yet — sell crops!'}`, px + 26, y0 + 42, 12, '#7a5a30');
  UPGRADES.forEach((up, i) => hit('upgrade', up.id, px + 14, y0, 328, 62)); // whole quest card cycles stall offers on click via input note
  rr(ctx, px + 14, 716, 160, 0, 8); // spacer keeps layout stable
  hit('sleepbtn', 'sleep', px + 190, 700, 152, 26);
  rr(ctx, px + 190, 700, 152, 26, 9); ctx.fillStyle = '#5d3a1a'; ctx.fill();
  text(ctx, 'SLEEP  (N) »', px + 266, 713, 14, '#ffd93b', 'center', '900');
  text(ctx, 'Arrows + Space act • 1-6 seeds', px + 16, 713, 11, '#8a6a45');
}

function drawFloaters(ctx, state) {
  for (const f of state.floaters) {
    const r = bedRect(f.index);
    ctx.globalAlpha = Math.max(0, 1 - f.t);
    text(ctx, f.text, r.x + r.w / 2, r.y + 30 - f.t * 42, 19, f.color, 'center', '900');
    ctx.globalAlpha = 1;
  }
}

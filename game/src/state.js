// state.js — the whole garden state and the rich opening garden.
// A fresh game never starts on empty dirt: beds arrive pre-planted at a
// mix of growth stages so the first screen already shows a living farm.
import { CROPS, CROP_ORDER, GRID_COLS, GRID_ROWS, START_COINS, START_STAMINA } from './config.js';

export function emptyBed() {
  return { crop: null, growth: 0, watered: false, weed: false, pest: false, sparkle: 0 };
}

export function createGameState(rng) {
  const beds = [];
  for (let i = 0; i < GRID_COLS * GRID_ROWS; i++) beds.push(emptyBed());
  const state = {
    beds,
    coins: START_COINS,
    stamina: START_STAMINA,
    maxStamina: START_STAMINA,
    day: 4,                 // absolute day counter; day 4 of Spring
    weather: 'sunny',
    tool: 'water',
    selectedSeed: 'tomato',
    cursor: { col: 2, row: 1 },
    seeds: { carrot: 4, tomato: 3, sunflower: 2, pumpkin: 2, grapes: 1, snowpea: 1 },
    harvest: { carrot: 2, tomato: 1, sunflower: 0, pumpkin: 0, grapes: 0, snowpea: 0 },
    upgrades: { bigcan: false, hoe: false, boots: false },
    quest: { crop: 'carrot', need: 3, got: 1, reward: 18, done: false },
    totalHarvested: 7,
    totalEarned: 96,
    log: ['Welcome to Sunpatch Gardens!', 'Water the dry beds, then sleep (N).'],
    waterAnim: null,        // {index, t} while the can is pouring
    floaters: [],           // rising "+13c" / "+1 Tomato" texts
    message: 'Your garden is thriving — keep it watered!',
    rng,
  };
  plantOpeningGarden(state);
  return state;
}

// The opening layout: every stage from seed to mature on screen at once,
// a couple of dry beds asking for the watering can, one weed to clear.
function plantOpeningGarden(state) {
  const plan = [
    // [bedIndex, cropId, growthDays, watered]
    [0, 'carrot', 2, true], [1, 'tomato', 1, true], [2, 'sunflower', 3, true],
    [3, 'pumpkin', 1, false], [4, 'carrot', 0, true], [5, 'grapes', 2, false],
    [6, 'tomato', 3, true], [7, 'carrot', 1, true], [8, 'pumpkin', 3, true],
    [9, 'sunflower', 0, false], [10, 'tomato', 2, true], [11, 'snowpea', 1, true],
    [12, 'grapes', 3, true], [13, 'carrot', 3, true], [14, 'tomato', 0, true],
    [15, 'pumpkin', 2, true], [16, 'sunflower', 2, false], [17, 'carrot', 1, true],
    [18, 'snowpea', 2, true], [19, 'tomato', 3, false],
  ];
  for (const [index, crop, growth, watered] of plan) {
    state.beds[index] = { crop, growth, watered, weed: false, pest: false, sparkle: 0 };
  }
  state.beds[20].weed = true;              // one weedy empty bed to hoe
  state.beds[9].pest = true;               // aphids on the young sunflower
  state.beds[19].watered = false;
  return state;
}

export function seasonIndexOf(state) {
  return Math.floor((state.day - 1) / 7) % 4;
}
export function dayOfSeason(state) {
  return ((state.day - 1) % 7) + 1;
}
export function stageOf(bed) {
  if (!bed.crop) return -1;
  const need = CROPS[bed.crop].days;
  if (bed.growth >= need) return 3;        // mature
  if (bed.growth === 0) return 0;          // seed
  if (bed.growth / need < 0.55) return 1;  // sprout
  return 2;                                // young
}
export function bedIndex(col, row) { return row * GRID_COLS + col; }
export function seedCount(state) { return CROP_ORDER.reduce((n, id) => n + state.seeds[id], 0); }
export function harvestCount(state) { return CROP_ORDER.reduce((n, id) => n + state.harvest[id], 0); }

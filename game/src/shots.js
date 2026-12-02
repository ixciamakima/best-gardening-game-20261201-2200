// shots.js — deterministic screenshot scenes. Each scene is a real game
// state staged through the normal state/garden code (never a mock-up):
// the capture script loads index.html?shot=<name> and photographs the
// live canvas. Scenes: cover (Spring watering), harvest (Summer bounty),
// autumn (pumpkin season), winter (snow peas + the full stall).
import { emptyBed } from './state.js';

function setBed(state, index, crop, growth, watered, extra = {}) {
  state.beds[index] = { ...emptyBed(), crop, growth, watered, ...extra };
}

export function applyShotScene(state, scene) {
  if (scene === 'harvest') return stageHarvestScene(state);
  if (scene === 'autumn') return stageAutumnScene(state);
  if (scene === 'winter') return stageWinterScene(state);
  return stageCoverScene(state);
}

// Cover: Spring, watering can in hand mid-pour on a dry young pumpkin,
// beds around it at seed / sprout / young / mature all at once.
function stageCoverScene(state) {
  state.tool = 'water';
  state.cursor = { col: 3, row: 0 };            // the dry pumpkin bed
  state.waterAnim = { index: 3, t: 0.4 };
  state.message = 'Watering the young pumpkin — wet soil grows overnight!';
  state.log = ['Watering the young pumpkin!', 'Mature crops glow gold: harvest them (E).', 'Rain tomorrow? Watch the calendar.'];
  return state;
}

// Harvest: high Summer, basket filling up, a tomato just picked.
function stageHarvestScene(state) {
  state.day = 12;                               // Summer, day 5 of 7
  state.weather = 'sunny';
  state.coins = 148;
  state.stamina = 8;
  state.tool = 'harvest';
  state.cursor = { col: 0, row: 1 };            // mature tomato bed
  state.harvest = { carrot: 4, tomato: 3, sunflower: 2, pumpkin: 0, grapes: 0, snowpea: 0 };
  state.seeds = { carrot: 3, tomato: 2, sunflower: 3, pumpkin: 1, grapes: 2, snowpea: 1 };
  state.quest = { crop: 'tomato', need: 2, got: 2, reward: 22, done: false };
  state.totalHarvested = 19; state.totalEarned = 284;
  setBed(state, 0, 'tomato', 3, true); setBed(state, 1, 'sunflower', 3, true);
  setBed(state, 2, 'carrot', 2, true); setBed(state, 3, 'tomato', 1, false);
  setBed(state, 4, 'sunflower', 0, true); setBed(state, 5, 'carrot', 3, true);
  setBed(state, 6, 'tomato', 3, true); setBed(state, 7, 'pumpkin', 2, true);
  setBed(state, 8, 'carrot', 1, true); setBed(state, 9, 'sunflower', 3, false);
  setBed(state, 10, 'tomato', 2, true); setBed(state, 11, 'grapes', 1, true);
  setBed(state, 12, 'carrot', 0, false); setBed(state, 13, 'tomato', 3, true);
  setBed(state, 14, 'sunflower', 2, true); setBed(state, 15, 'pumpkin', 3, true);
  setBed(state, 16, 'carrot', 3, true); setBed(state, 17, 'tomato', 1, true);
  setBed(state, 18, 'grapes', 2, false); setBed(state, 19, 'sunflower', 3, true);
  state.floaters.push({ index: 6, text: '+1 Tomato', t: 0.25, color: '#e33e2b' });
  state.log = ['Harvested a ripe Tomato! Sell it at the stall.', 'Sunflowers are READY across the garden.', 'Quest: 2/2 tomatoes — sell to bank the bonus.'];
  state.message = state.log[0];
  return state;
}

// Autumn: pumpkin & grape season — big orange pumpkins, purple vines,
// in-season crops pay double at the stall.
function stageAutumnScene(state) {
  state.day = 18;                               // Autumn, day 4 of 7
  state.weather = 'cloudy';
  state.coins = 236;
  state.stamina = 10;
  state.tool = 'water';
  state.selectedSeed = 'pumpkin';
  state.cursor = { col: 2, row: 2 };
  state.waterAnim = { index: 14, t: 0.4 };
  state.upgrades.bigcan = true;
  state.harvest = { carrot: 1, tomato: 0, sunflower: 1, pumpkin: 3, grapes: 2, snowpea: 0 };
  state.seeds = { carrot: 2, tomato: 1, sunflower: 1, pumpkin: 4, grapes: 3, snowpea: 2 };
  state.quest = { crop: 'pumpkin', need: 2, got: 1, reward: 30, done: false };
  state.totalHarvested = 34; state.totalEarned = 512;
  setBed(state, 0, 'pumpkin', 4, true); setBed(state, 1, 'grapes', 4, true);
  setBed(state, 2, 'carrot', 2, true); setBed(state, 3, 'pumpkin', 2, false);
  setBed(state, 4, 'grapes', 1, true); setBed(state, 5, 'tomato', 3, true);
  setBed(state, 6, 'pumpkin', 3, true); setBed(state, 7, 'carrot', 0, true);
  setBed(state, 8, 'grapes', 4, true); setBed(state, 9, 'pumpkin', 1, true);
  setBed(state, 10, 'sunflower', 3, true); setBed(state, 11, 'pumpkin', 4, false);
  setBed(state, 12, 'grapes', 2, true); setBed(state, 13, 'carrot', 3, true);
  setBed(state, 14, 'pumpkin', 2, false); setBed(state, 15, 'grapes', 3, true);
  setBed(state, 16, 'tomato', 1, true); setBed(state, 17, 'pumpkin', 4, true);
  setBed(state, 18, 'carrot', 1, false, { weed: false }); setBed(state, 19, 'grapes', 0, true);
  state.beds[20] = { ...emptyBed(), weed: true };
  state.log = ['Autumn: pumpkins & grapes pay DOUBLE at the stall!', 'Big Watering Can waters the neighbours too.', 'One more pumpkin completes today\'s quest.'];
  state.message = state.log[0];
  return state;
}

// Winter: snow on the fence, snow peas under cloches, a rich late-game
// farm with every upgrade owned and a full basket.
function stageWinterScene(state) {
  state.day = 25;                               // Winter, day 4 of 7
  state.weather = 'rain';
  state.coins = 312;
  state.stamina = 16; state.maxStamina = 16;
  state.tool = 'harvest';
  state.selectedSeed = 'snowpea';
  state.cursor = { col: 1, row: 1 };
  state.upgrades = { bigcan: true, hoe: true, boots: true };
  state.harvest = { carrot: 2, tomato: 1, sunflower: 0, pumpkin: 2, grapes: 1, snowpea: 4 };
  state.seeds = { carrot: 3, tomato: 2, sunflower: 2, pumpkin: 2, grapes: 2, snowpea: 5 };
  state.quest = { crop: 'snowpea', need: 2, got: 2, reward: 24, done: true };
  state.totalHarvested = 58; state.totalEarned = 940;
  setBed(state, 0, 'snowpea', 3, true); setBed(state, 1, 'carrot', 2, true);
  setBed(state, 2, 'snowpea', 1, true); setBed(state, 3, 'grapes', 4, true);
  setBed(state, 4, 'snowpea', 0, true); setBed(state, 5, 'pumpkin', 4, true);
  setBed(state, 6, 'snowpea', 3, true); setBed(state, 7, 'snowpea', 2, true);
  setBed(state, 8, 'carrot', 3, true); setBed(state, 9, 'snowpea', 3, true, { pest: true });
  setBed(state, 10, 'tomato', 2, true); setBed(state, 11, 'snowpea', 1, true);
  setBed(state, 12, 'grapes', 2, true); setBed(state, 13, 'snowpea', 3, true);
  setBed(state, 14, 'carrot', 1, true); setBed(state, 15, 'snowpea', 2, true);
  setBed(state, 16, 'sunflower', 3, true); setBed(state, 17, 'snowpea', 0, true);
  setBed(state, 18, 'pumpkin', 2, true); setBed(state, 19, 'snowpea', 3, true);
  state.floaters.push({ index: 7, text: '+1 Snow Pea', t: 0.2, color: '#2e7d5b' });
  state.log = ['Quest complete! +24c — snow peas love the cold.', 'RAIN today: every bed was watered for free.', 'A full year of Sunpatch Gardens is nearly done.'];
  state.message = state.log[0];
  return state;
}

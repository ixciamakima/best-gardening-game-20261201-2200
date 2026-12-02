// garden.js — the farming loop: plant, water, grow overnight, harvest,
// sell, buy seeds, upgrade tools, chase the daily quest, survive weather.
import { CROPS, QUEST_POOL, SEASONS, UPGRADES, WEATHERS } from './config.js';
import { bedIndex, emptyBed, seasonIndexOf, stageOf } from './state.js';
import { pickWeighted } from './random.js';

function log(state, line) {
  state.log.unshift(line);
  state.log = state.log.slice(0, 3);
  state.message = line;
}

function spendStamina(state, amount) {
  const sundayFree = state.upgrades.boots && (state.day % 7 === 0);
  if (sundayFree || amount === 0) return true;
  if (state.stamina < amount) { log(state, 'Too tired — press N to sleep and start a new day.'); return false; }
  state.stamina -= amount;
  return true;
}

export function plantSeed(state, index) {
  const bed = state.beds[index];
  if (bed.crop) { log(state, 'That bed is already planted.'); return false; }
  if (bed.weed) { log(state, 'Clear the weeds first with the Hoe (R).'); return false; }
  const crop = CROPS[state.selectedSeed];
  if (state.seeds[crop.id] <= 0) { log(state, `No ${crop.name} seeds left — buy more in the panel.`); return false; }
  if (!spendStamina(state, 1)) return false;
  state.seeds[crop.id] -= 1;
  state.beds[index] = { ...emptyBed(), crop: crop.id, growth: 0, watered: bed.watered };
  log(state, `Planted ${crop.name} seeds. Water it, then sleep to grow.`);
  return true;
}

export function waterBed(state, index) {
  const targets = [index];
  if (state.upgrades.bigcan) {
    const col = index % 6, row = Math.floor(index / 6);
    for (const [c, r] of [[col - 1, row], [col + 1, row], [col, row - 1], [col, row + 1]]) {
      if (c >= 0 && c < 6 && r >= 0 && r < 4) targets.push(bedIndex(c, r));
    }
  }
  if (!spendStamina(state, 1)) return false;
  let wateredAny = false;
  for (const t of targets) {
    if (!state.beds[t].watered) { state.beds[t].watered = true; wateredAny = true; }
  }
  state.waterAnim = { index, t: 0 };
  log(state, wateredAny ? 'Splash! The soil darkens as it drinks.' : 'That soil is already wet.');
  return true;
}

export function harvestBed(state, index) {
  const bed = state.beds[index];
  if (!bed.crop || stageOf(bed) !== 3) { log(state, 'Nothing ripe here yet — mature crops glow gold.'); return false; }
  if (!spendStamina(state, 1)) return false;
  const crop = CROPS[bed.crop];
  state.harvest[crop.id] += 1;
  state.totalHarvested += 1;
  bed.sparkle = 1;
  state.floaters.push({ index, text: `+1 ${crop.name}`, t: 0, color: crop.color });
  if (state.quest.crop === crop.id && !state.quest.done) {
    state.quest.got += 1;
    if (state.quest.got >= state.quest.need) {
      state.quest.done = true;
      state.coins += state.quest.reward;
      state.floaters.push({ index, text: `QUEST +${state.quest.reward}c`, t: 0, color: '#b8860b' });
      log(state, `Quest complete! +${state.quest.reward} coins bonus.`);
    }
  }
  if (state.quest.done === false) log(state, `Harvested a ripe ${crop.name}! Sell it at the stall.`);
  state.beds[index] = { ...emptyBed(), sparkle: 1 };
  return true;
}

export function clearBed(state, index) {
  const bed = state.beds[index];
  if (!bed.weed && !bed.pest) { log(state, 'Nothing to clear on this bed.'); return false; }
  if (!spendStamina(state, 1)) return false;
  bed.weed = false; bed.pest = false;
  log(state, state.upgrades.hoe ? 'The Golden Hoe makes short work of it!' : 'Cleared! The bed breathes again.');
  return true;
}

// Smart click: one press does the obvious job for the bed under the hand.
export function applyToolToBed(state, index) {
  const bed = state.beds[index];
  if (state.tool === 'water') return waterBed(state, index);
  if (state.tool === 'harvest') return harvestBed(state, index);
  if (state.tool === 'clear') return clearBed(state, index);
  return plantSeed(state, index);
}
export function smartAction(state, index) {
  const bed = state.beds[index];
  if (bed.weed || bed.pest) return clearBed(state, index);
  if (bed.crop && stageOf(bed) === 3) return harvestBed(state, index);
  if (bed.crop && !bed.watered) return waterBed(state, index);
  if (!bed.crop) return plantSeed(state, index);
  return waterBed(state, index);
}

export function buySeed(state, cropId) {
  const crop = CROPS[cropId];
  if (state.coins < crop.cost) { log(state, `Need ${crop.cost}c for ${crop.name} seeds.`); return false; }
  state.coins -= crop.cost;
  state.seeds[cropId] += 2;
  state.selectedSeed = cropId;
  log(state, `Bought 2 ${crop.name} seeds for ${crop.cost}c.`);
  return true;
}

export function sellAllHarvest(state) {
  const season = SEASONS[seasonIndexOf(state)].id;
  let earned = 0, sold = 0;
  for (const id of Object.keys(state.harvest)) {
    const n = state.harvest[id];
    if (n === 0) continue;
    const inSeason = CROPS[id].season === season;
    earned += n * CROPS[id].sell * (inSeason ? 2 : 1);
    sold += n;
    state.harvest[id] = 0;
  }
  if (sold === 0) { log(state, 'No harvest to sell yet — ripe crops glow gold.'); return false; }
  state.coins += earned;
  state.totalEarned += earned;
  log(state, `Sold ${sold} crops at the stall for +${earned}c${season ? '' : ''}!`);
  return true;
}

export function buyUpgrade(state, upgradeId) {
  const up = UPGRADES.find((u) => u.id === upgradeId);
  if (!up || state.upgrades[upgradeId]) return false;
  if (state.coins < up.cost) { log(state, `${up.name} costs ${up.cost}c.`); return false; }
  state.coins -= up.cost;
  state.upgrades[upgradeId] = true;
  if (upgradeId === 'hoe') { state.maxStamina += 4; state.stamina += 4; }
  log(state, `${up.name} bought! ${up.desc}.`);
  return true;
}

// Sleep: the day ends cleanly. Watered crops grow (season favourites a
// day faster), dry crops wait, rain waters everything, weeds creep in.
export function advanceDay(state) {
  const seasonBefore = SEASONS[seasonIndexOf(state)].id;
  state.day += 1;
  const season = SEASONS[seasonIndexOf(state)];
  state.weather = pickWeighted(state.rng, WEATHERS, 'chance').id;
  if (state.weather === 'rain') for (const bed of state.beds) bed.watered = true;
  for (const bed of state.beds) {
    if (!bed.crop) continue;
    if (bed.watered) {
      bed.growth += 1;
      // In-season crops grow a second step overnight: planting with the
      // calendar is the game's central choice, not just a price bonus.
      if (CROPS[bed.crop].season === seasonBefore) bed.growth += 1;
    }
    bed.watered = state.weather === 'rain';
    if (bed.pest && state.rng() < 0.4) bed.growth = Math.max(0, bed.growth - 0);
  }
  // Weeds and aphids arrive overnight on a few beds.
  for (const bed of state.beds) {
    const roll = state.rng();
    if (!bed.crop && !bed.weed && roll < 0.06) bed.weed = true;
    else if (bed.crop && !bed.pest && roll > 0.96) bed.pest = true;
  }
  state.stamina = state.maxStamina;
  const q = QUEST_POOL[Math.floor(state.rng() * QUEST_POOL.length)];
  state.quest = { crop: q.crop, need: q.need, got: 0, reward: q.reward, done: false };
  log(state, `Day ${state.day} — ${season.id}, ${state.weather}. New quest: harvest ${q.need} ${CROPS[q.crop].name}.`);
  return state;
}

export function cropStageLabel(bed) {
  return ['Just planted (seed)', 'Sprouting', 'Young plant', 'MATURE — ready!'][Math.max(0, stageOf(bed))] ?? 'Empty bed';
}

// config.js — Sunpatch Gardens tuning: crops, seasons, weather, upgrades.
// Every number the game balances on lives here so the loop stays readable.

// The garden is a grid of soil beds, 6 across by 4 down.
export const GRID_COLS = 6;
export const GRID_ROWS = 4;
export const DAYS_PER_SEASON = 7;
export const START_COINS = 60;
export const START_STAMINA = 12;

// Growth stages shared by every crop. A bed shows exactly one stage, and
// each stage draws a clearly different plant sprite in render.js.
export const STAGES = ['seed', 'sprout', 'young', 'mature'];

// Crop catalogue: days = watered days needed to mature, cost = seed price,
// sell = harvest price, season = the season that grows it one day faster
// and pays double at the market stall.
export const CROPS = {
  carrot:   { id: 'carrot',   name: 'Carrot',   days: 2, cost: 5,  sell: 13, season: 'Spring', color: '#f5821f', leaf: '#3e9b4f', blurb: 'Fast & cheap' },
  tomato:   { id: 'tomato',   name: 'Tomato',   days: 3, cost: 9,  sell: 26, season: 'Summer', color: '#e33e2b', leaf: '#2f8f46', blurb: 'Steady earner' },
  sunflower:{ id: 'sunflower',name: 'Sunflower',days: 3, cost: 8,  sell: 22, season: 'Summer', color: '#ffc61a', leaf: '#4aa657', blurb: 'Tall & bright' },
  pumpkin:  { id: 'pumpkin',  name: 'Pumpkin',  days: 4, cost: 14, sell: 44, season: 'Autumn', color: '#ef7d00', leaf: '#35793f', blurb: 'Slow, pays big' },
  grapes:   { id: 'grapes',   name: 'Grapes',   days: 4, cost: 12, sell: 38, season: 'Autumn', color: '#7d3fb3', leaf: '#46995a', blurb: 'Vine luxury' },
  snowpea:  { id: 'snowpea',  name: 'Snow Pea', days: 3, cost: 10, sell: 30, season: 'Winter', color: '#8fd14f', leaf: '#2e7d5b', blurb: 'Loves the cold' },
};
export const CROP_ORDER = ['carrot', 'tomato', 'sunflower', 'pumpkin', 'grapes', 'snowpea'];

// The four seasons in calendar order, with the palette each one paints
// over the grass, the sky band and the fence.
export const SEASONS = [
  { id: 'Spring', grass: '#79c25f', grassDark: '#67b04f', sky: '#bfe8ff', accent: '#ff9ecb', tip: 'Carrots grow +1 day faster', short: 'Carrots in season' },
  { id: 'Summer', grass: '#8fce5e', grassDark: '#79bd4c', sky: '#aee3ff', accent: '#ffd93b', tip: 'Tomatoes & sunflowers thrive', short: 'Tomato/Sunflower x2' },
  { id: 'Autumn', grass: '#c2a95c', grassDark: '#ad9648', sky: '#ffd9a8', accent: '#ef7d00', tip: 'Pumpkins & grapes pay double', short: 'Pumpkin/Grapes x2' },
  { id: 'Winter', grass: '#dfe9e4', grassDark: '#c9d8d2', sky: '#d7ecff', accent: '#8fd1ff', tip: 'Snow peas love the cold', short: 'Snow Peas in season' },
];

// Weather rolled each morning. Rain waters every bed for free; a hot sun
// dries watered beds by evening unless the crop already drank.
export const WEATHERS = [
  { id: 'sunny',  name: 'Sunny',  icon: 'SUN',  chance: 0.45 },
  { id: 'cloudy', name: 'Cloudy', icon: 'CLD',  chance: 0.30 },
  { id: 'rain',   name: 'Rain',   icon: 'RAIN', chance: 0.25 },
];

// Tool upgrades bought with coins at the market stall panel.
export const UPGRADES = [
  { id: 'bigcan', name: 'Big Watering Can', cost: 45, desc: 'Waters a bed + its neighbours' },
  { id: 'hoe',    name: 'Golden Hoe',       cost: 60, desc: 'Clears weeds & pests, +4 stamina' },
  { id: 'boots',  name: 'Swift Boots',      cost: 35, desc: 'Actions cost no stamina on Sun' },
];

// Daily quests: a small harvest target that pays a coin bonus.
export const QUEST_POOL = [
  { crop: 'carrot',   need: 3, reward: 18 },
  { crop: 'tomato',   need: 2, reward: 22 },
  { crop: 'sunflower',need: 2, reward: 20 },
  { crop: 'pumpkin',  need: 2, reward: 30 },
  { crop: 'grapes',   need: 2, reward: 26 },
  { crop: 'snowpea',  need: 2, reward: 24 },
];

export const TOOLS = [
  { id: 'plant',   name: 'Plant Seed',    key: 'Q' },
  { id: 'water',   name: 'Watering Can',  key: 'W' },
  { id: 'harvest', name: 'Harvest Hand',  key: 'E' },
  { id: 'clear',   name: 'Hoe / Clear',   key: 'R' },
];

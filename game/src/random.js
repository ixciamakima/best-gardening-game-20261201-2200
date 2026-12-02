// random.js — a tiny seeded RNG so screenshot scenes and playtests are
// reproducible: the same seed always grows the same garden weather.
export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return function nextRandom() {
    s ^= s << 13; s >>>= 0;
    s ^= s >> 17;
    s ^= s << 5; s >>>= 0;
    return s / 4294967296;
  };
}

export function pickWeighted(rng, entries, key) {
  let roll = rng();
  for (const entry of entries) {
    roll -= entry[key];
    if (roll <= 0) return entry;
  }
  return entries[entries.length - 1];
}

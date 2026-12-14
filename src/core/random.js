/**
 * A small seeded random generator (mulberry32). The same seed always gives the same numbers,
 * so a shared link can rebuild exactly the same input instead of carrying all the data.
 */
export function createRandom(seed) {
  let state = seed >>> 0;
  return function random() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const randomInt = (random, min, max) => min + Math.floor(random() * (max - min + 1));

export const newSeed = () => Math.floor(Math.random() * 1_000_000);

/** Fisher-Yates: every order is equally likely. */
export function shuffle(list, random) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = randomInt(random, 0, i);
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

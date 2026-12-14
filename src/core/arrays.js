import { createRandom, randomInt, shuffle } from "./random";

export const SIZE = { min: 5, max: 150 };

export const PATTERNS = [
  { id: "random", name: "Random" },
  { id: "nearly", name: "Nearly sorted" },
  { id: "reversed", name: "Reversed" },
  { id: "few", name: "Few unique values" },
];

/** Builds the numbers to sort. Values run from 1 to size. */
export function makeArray({ size, pattern, seed }) {
  const random = createRandom(seed);
  const values = Array.from({ length: size }, (_, i) => i + 1);
  if (pattern === "reversed") return values.reverse();
  if (pattern === "nearly") {
    // A few swaps between close neighbours.
    for (let n = 0; n < Math.max(1, Math.round(size / 10)); n++) {
      const i = randomInt(random, 0, size - 1);
      const j = Math.min(size - 1, i + randomInt(random, 1, 4));
      [values[i], values[j]] = [values[j], values[i]];
    }
    return values;
  }
  if (pattern === "few") {
    const levels = 5;
    return shuffle(values.map((v) => Math.round((Math.ceil((v / size) * levels) * size) / levels)), random);
  }
  return shuffle(values, random);
}

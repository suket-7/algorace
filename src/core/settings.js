import { MAZES } from "../algorithms/mazes";
import { PATTERNS, SIZE } from "./arrays";

/** Reads settings out of a link. Anything missing or invalid falls back to a sensible default. */
export function readNumber(params, name, min, max, fallback) {
  const text = params.get(name);
  const n = Number(text);
  return text !== null && text !== "" && Number.isFinite(n) ? Math.min(max, Math.max(min, Math.round(n))) : fallback;
}

export const readChoice = (params, name, options, fallback) => (options.some((o) => o.id === params.get(name)) ? params.get(name) : fallback);

export const readArrayOptions = (params, size) => ({
  size: readNumber(params, "n", SIZE.min, SIZE.max, size),
  pattern: readChoice(params, "input", PATTERNS, "random"),
  seed: readNumber(params, "seed", 0, 999_999, 7),
});

export const readMaze = (params, fallback) => readChoice(params, "maze", MAZES, fallback);
export const arrayParams = ({ size, pattern, seed }) => ({ n: size, input: pattern, seed });

/** Grids are narrower on phones so the cells stay big enough to touch. Both sizes are odd, as mazes need. */
export const gridSize = () => (window.innerWidth < 640 ? [19, 21] : [45, 21]);

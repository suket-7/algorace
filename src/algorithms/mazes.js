import { createRandom, randomInt, shuffle } from "../core/random";
import { MUD, OPEN, WALL, createGrid, neighbours } from "../core/grid";

// Mazes are carved on the odd columns and rows, with walls between them, so both sizes must be odd.

const corners = (cols, rows) => ({ start: cols + 1, goal: (rows - 2) * cols + cols - 2 });

/** Random depth-first walk that knocks through walls, then opens a few more so there is a choice of routes. */
function winding(cols, rows, random) {
  const cells = new Uint8Array(cols * rows).fill(WALL);
  const stack = [cols + 1];
  cells[stack[0]] = OPEN;
  while (stack.length) {
    const cell = stack.at(-1);
    const x = cell % cols, y = Math.floor(cell / cols);
    const options = shuffle([[0, -1], [1, 0], [0, 1], [-1, 0]], random).filter(([dx, dy]) => {
      const nx = x + dx * 2, ny = y + dy * 2;
      return nx > 0 && nx < cols - 1 && ny > 0 && ny < rows - 1 && cells[ny * cols + nx] === WALL;
    });
    if (!options.length) {
      stack.pop();
      continue;
    }
    const [dx, dy] = options[0];
    cells[(y + dy) * cols + x + dx] = OPEN;
    const next = (y + dy * 2) * cols + x + dx * 2;
    cells[next] = OPEN;
    stack.push(next);
  }
  for (let y = 1; y < rows - 1; y++) {
    for (let x = 1; x < cols - 1; x++) {
      const i = y * cols + x;
      const betweenTwoCells = (x + y) % 2 === 1;
      if (betweenTwoCells && cells[i] === WALL && random() < 0.08) cells[i] = OPEN;
    }
  }
  return { cols, rows, cells, ...corners(cols, rows) };
}

/** Recursive division: split the space with a wall that has one gap, then do the same to each side. */
function rooms(cols, rows, random) {
  const cells = new Uint8Array(cols * rows);
  for (let x = 0; x < cols; x++) cells[x] = cells[(rows - 1) * cols + x] = WALL;
  for (let y = 0; y < rows; y++) cells[y * cols] = cells[y * cols + cols - 1] = WALL;

  const everySecond = (min, max) => min + 2 * randomInt(random, 0, (max - min) >> 1);
  // Walls go on even lines and gaps on odd ones, so a later wall can never block an earlier gap.
  function divide(x1, y1, x2, y2) {
    const width = x2 - x1, height = y2 - y1;
    if (width < 4 || height < 4) return;
    if (width > height || (width === height && random() < 0.5)) {
      const wall = everySecond(x1 + 1, x2 - 1), gap = everySecond(y1, y2);
      for (let y = y1; y <= y2; y++) if (y !== gap) cells[y * cols + wall] = WALL;
      divide(x1, y1, wall - 1, y2);
      divide(wall + 1, y1, x2, y2);
    } else {
      const wall = everySecond(y1 + 1, y2 - 1), gap = everySecond(x1, x2);
      for (let x = x1; x <= x2; x++) if (x !== gap) cells[wall * cols + x] = WALL;
      divide(x1, y1, x2, wall - 1);
      divide(x1, wall + 1, x2, y2);
    }
  }
  divide(1, 1, cols - 2, rows - 2);
  return { cols, rows, cells, ...corners(cols, rows) };
}

/** Random walls and patches of mud. Tries again until the goal can be reached. */
function scattered(cols, rows, random) {
  for (let attempt = 0; attempt < 50; attempt++) {
    const grid = createGrid(cols, rows);
    for (let i = 0; i < grid.cells.length; i++) if (random() < 0.24) grid.cells[i] = WALL;
    for (let n = 0; n < (cols * rows) / 90; n++) {
      const cx = randomInt(random, 0, cols - 1), cy = randomInt(random, 0, rows - 1), r = randomInt(random, 1, 2);
      for (let y = Math.max(0, cy - r); y <= Math.min(rows - 1, cy + r); y++) {
        for (let x = Math.max(0, cx - r); x <= Math.min(cols - 1, cx + r); x++) grid.cells[y * cols + x] = MUD;
      }
    }
    grid.cells[grid.start] = grid.cells[grid.goal] = OPEN;
    if (canReach(grid)) return grid;
  }
  return createGrid(cols, rows);
}

export function canReach(grid) {
  const seen = new Set([grid.start]);
  for (const cell of seen) { // a Set can grow while we loop over it
    if (cell === grid.goal) return true;
    for (const next of neighbours(grid, cell)) seen.add(next);
  }
  return false;
}

const BUILDERS = { winding, rooms, scattered };
export const MAZES = [
  { id: "winding", name: "Winding maze" },
  { id: "rooms", name: "Rooms" },
  { id: "scattered", name: "Walls and mud" },
];

export const makeMaze = (type, cols, rows, seed) => BUILDERS[type](cols, rows, createRandom(seed));

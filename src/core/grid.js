export const OPEN = 0;
export const WALL = 1;
export const MUD = 2;
export const MUD_COST = 5;

/** Cells are stored in one flat array: the cell at column x, row y has index y * cols + x. */
export function createGrid(cols, rows) {
  const middle = (rows >> 1) * cols;
  const inset = Math.min(3, (cols >> 1) - 1);
  return { cols, rows, cells: new Uint8Array(cols * rows), start: middle + inset, goal: middle + cols - 1 - inset };
}

export const costOf = (grid, cell) => (grid.cells[cell] === MUD ? MUD_COST : 1);

/** Open cells above, right, below and left. */
export function neighbours(grid, cell) {
  const { cols, rows, cells } = grid;
  const x = cell % cols;
  const y = (cell - x) / cols;
  const out = [];
  if (y > 0) out.push(cell - cols);
  if (x < cols - 1) out.push(cell + 1);
  if (y < rows - 1) out.push(cell + cols);
  if (x > 0) out.push(cell - 1);
  return out.filter((c) => cells[c] !== WALL);
}

/** Returns a copy with one cell painted. Start and goal can't be covered. */
export function paint(grid, cell, value) {
  if (cell === grid.start || cell === grid.goal || grid.cells[cell] === value) return grid;
  const cells = grid.cells.slice();
  cells[cell] = value;
  return { ...grid, cells };
}

/** Moves the start or goal marker, clearing whatever was under it. */
export function moveMarker(grid, marker, cell) {
  if (cell === grid.start || cell === grid.goal) return grid;
  const cells = grid.cells.slice();
  cells[cell] = OPEN;
  return { ...grid, cells, [marker]: cell };
}

/** Every cell on a straight line between two cells, so a fast drag leaves no gaps (Bresenham). */
export function lineBetween(grid, from, to) {
  const { cols } = grid;
  let x = from % cols, y = Math.floor(from / cols);
  const x2 = to % cols, y2 = Math.floor(to / cols);
  const dx = Math.abs(x2 - x), dy = -Math.abs(y2 - y);
  const sx = x < x2 ? 1 : -1, sy = y < y2 ? 1 : -1;
  let error = dx + dy;
  const out = [];
  for (;;) {
    out.push(y * cols + x);
    if (x === x2 && y === y2) return out;
    const e2 = 2 * error;
    if (e2 >= dy) { error += dy; x += sx; }
    if (e2 <= dx) { error += dx; y += sy; }
  }
}

// ---------- Sharing: four cells fit in one byte, then base64 makes it safe for a link ----------

export function encodeGrid(grid) {
  const bytes = new Uint8Array(Math.ceil(grid.cells.length / 4));
  grid.cells.forEach((cell, i) => { bytes[i >> 2] |= cell << ((i & 3) * 2); });
  const text = btoa(String.fromCharCode(...bytes)).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
  return [grid.cols, grid.rows, grid.start, grid.goal, text].join(".");
}

/** Rebuilds a grid from a link. Links can be cut off or edited, so anything odd returns null. */
export function decodeGrid(code) {
  try {
    const parts = code.split(".");
    if (parts.length !== 5) return null;
    const [cols, rows, start, goal] = parts.slice(0, 4).map(Number);
    const total = cols * rows;
    const inside = (n, min, max) => Number.isInteger(n) && n >= min && n <= max;
    if (!inside(cols, 5, 75) || !inside(rows, 5, 75) || !inside(start, 0, total - 1) || !inside(goal, 0, total - 1) || start === goal) return null;
    const raw = atob(parts[4].replaceAll("-", "+").replaceAll("_", "/"));
    if (raw.length !== Math.ceil(total / 4)) return null;
    const cells = new Uint8Array(total);
    for (let i = 0; i < total; i++) {
      const cell = (raw.charCodeAt(i >> 2) >> ((i & 3) * 2)) & 3;
      if (cell > MUD) return null;
      cells[i] = cell;
    }
    cells[start] = OPEN;
    cells[goal] = OPEN;
    return { cols, rows, cells, start, goal };
  } catch {
    return null;
  }
}

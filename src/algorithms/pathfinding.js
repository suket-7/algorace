import { MinHeap } from "../core/heap";
import { costOf, neighbours } from "../core/grid";

/**
 * Every search is a generator. It yields { type: "frontier", cell } when it discovers a cell and
 * { type: "visit", cell } when it explores one. It returns the route as a list of cells, or null.
 */
const visit = (cell, line) => ({ type: "visit", cell, line });
const frontier = (cell, line) => ({ type: "frontier", cell, line });

function routeTo(goal, cameFrom) {
  const route = [goal];
  while (cameFrom.has(route.at(-1))) route.push(cameFrom.get(route.at(-1)));
  return route.reverse();
}

function* breadthFirst(grid) {
  const queue = [grid.start];
  const seen = new Set(queue);
  const cameFrom = new Map();
  for (let head = 0; head < queue.length; head++) { // moving an index is faster than queue.shift()
    const cell = queue[head];
    yield visit(cell, 2);
    if (cell === grid.goal) return routeTo(cell, cameFrom);
    for (const next of neighbours(grid, cell)) {
      if (seen.has(next)) continue;
      seen.add(next);
      cameFrom.set(next, cell);
      queue.push(next);
      yield frontier(next, 5);
    }
  }
  return null;
}

function* depthFirst(grid) {
  const stack = [{ cell: grid.start, from: null }];
  const visited = new Set();
  const found = new Set([grid.start]);
  const cameFrom = new Map();
  while (stack.length) {
    const { cell, from } = stack.pop();
    if (visited.has(cell)) continue;
    visited.add(cell);
    if (from !== null) cameFrom.set(cell, from);
    yield visit(cell, 2);
    if (cell === grid.goal) return routeTo(cell, cameFrom);
    // Reversed, so the first neighbour ends up on top of the stack and is explored first.
    for (const next of neighbours(grid, cell).reverse()) {
      if (visited.has(next)) continue;
      stack.push({ cell: next, from: cell });
      if (!found.has(next)) {
        found.add(next);
        yield frontier(next, 5);
      }
    }
  }
  return null;
}

/** Dijkstra and A* are the same search. A* also adds a guess of the distance still to go. */
function* cheapestFirst(grid, guess) {
  const queue = new MinHeap();
  const cost = new Map([[grid.start, 0]]);
  const cameFrom = new Map();
  const visited = new Set();
  queue.push(guess(grid.start), grid.start);
  while (queue.size) {
    const cell = queue.pop().value;
    if (visited.has(cell)) continue; // an older, more expensive entry for this cell
    visited.add(cell);
    yield visit(cell, 2);
    if (cell === grid.goal) return routeTo(cell, cameFrom);
    for (const next of neighbours(grid, cell)) {
      const newCost = cost.get(cell) + costOf(grid, next);
      if (visited.has(next) || newCost >= (cost.get(next) ?? Infinity)) continue;
      const isNew = !cost.has(next);
      cost.set(next, newCost);
      cameFrom.set(next, cell);
      queue.push(newCost + guess(next), next);
      if (isNew) yield frontier(next, 6);
    }
  }
  return null;
}

const dijkstra = (grid) => cheapestFirst(grid, () => 0);

function aStar(grid) {
  const { cols, goal } = grid;
  const gx = goal % cols, gy = Math.floor(goal / cols);
  // Steps across plus steps down. It never overestimates, so the route is still the cheapest.
  return cheapestFirst(grid, (cell) => Math.abs((cell % cols) - gx) + Math.abs(Math.floor(cell / cols) - gy));
}

const cheapestCode = (priority) => ["queue = [start], cost[start] = 0", "while the queue isn't empty", `  cell = lowest ${priority}`, "  if cell is the goal: done", "  for each open neighbour", "    if this way is cheaper", "      save its cost, add it to the queue"];

export const PATHFINDERS = [
  {
    id: "bfs", name: "Breadth-first", run: breadthFirst, promise: "Fewest squares, but ignores mud",
    idea: "Explores evenly in every direction, one ring at a time. It finds the route with the fewest squares, but it doesn't notice that mud is slow.",
    code: ["queue = [start]", "while the queue isn't empty", "  cell = first in the queue", "  if cell is the goal: done", "  for each open neighbour not seen yet", "    add it to the end of the queue"],
  },
  {
    id: "dfs", name: "Depth-first", run: depthFirst, promise: "Any route, often a long one",
    idea: "Follows one direction as far as it can and backs up at dead ends. It can get lucky, but the route it finds is often far from the shortest.",
    code: ["stack = [start]", "while the stack isn't empty", "  cell = top of the stack", "  if cell is the goal: done", "  for each open neighbour not visited", "    put it on top of the stack"],
  },
  {
    id: "dijkstra", name: "Dijkstra", run: dijkstra, promise: "Always the cheapest route",
    idea: "Always explores the cell that is cheapest to reach so far. It goes around mud when that is quicker, but it searches in every direction.",
    code: cheapestCode("cost so far"),
  },
  {
    id: "astar", name: "A*", run: aStar, promise: "Always the cheapest route",
    idea: "Dijkstra with a sense of direction: it adds the distance still left to the goal, so it looks towards the goal first.",
    code: cheapestCode("cost + distance to goal"),
  },
];

export const PATHFINDER_BY_ID = Object.fromEntries(PATHFINDERS.map((p) => [p.id, p]));

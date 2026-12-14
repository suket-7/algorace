import { costOf } from "./grid";

export const FRONTIER = 1;
export const VISITED = 2;
export const ROUTE = 3;
const STATE = { frontier: FRONTIER, visit: VISITED, route: ROUTE };

/** Runs a search to the end once and records every step, like recordSort does for sorting. */
export function recordPath(algorithm, grid) {
  const state = new Uint8Array(grid.cells.length);
  const steps = [];
  const visited = [0];

  const add = (event) => {
    steps.push({ ...event, previous: state[event.cell] });
    state[event.cell] = STATE[event.type];
    visited.push(visited.at(-1) + (event.type === "visit" ? 1 : 0));
  };

  const search = algorithm.run(grid);
  let next = search.next();
  while (!next.done) {
    add(next.value);
    next = search.next();
  }
  const route = next.value; // what the generator returned
  const finishAt = steps.length; // in a race, drawing the route afterwards doesn't count
  for (const cell of route ?? []) add({ type: "route", cell });

  return {
    grid, steps, visited, route, length: steps.length, finishAt,
    routeLength: route ? route.length - 1 : null,
    routeCost: route ? route.slice(1).reduce((sum, cell) => sum + costOf(grid, cell), 0) : null,
  };
}

/** The search at one moment. Works in both directions, like the sorting cursor. */
export function createPathCursor(trace) {
  const state = new Uint8Array(trace.grid.cells.length);
  let position = 0;
  return {
    state,
    seek(target) {
      const goal = Math.max(0, Math.min(trace.length, target));
      while (position < goal) {
        const s = trace.steps[position++];
        state[s.cell] = STATE[s.type];
      }
      while (position > goal) {
        const s = trace.steps[--position];
        state[s.cell] = s.previous;
      }
    },
  };
}

export function describePathStep(trace, position) {
  if (position === 0) return "Ready. Draw on the grid, then press play.";
  const explored = trace.visited[Math.min(position, trace.length)].toLocaleString();
  if (position >= trace.finishAt && !trace.route) return `No way through. It explored all ${explored} cells it could reach.`;
  if (position >= trace.length) return `Found a route of ${trace.routeLength} squares, costing ${trace.routeCost}, after exploring ${explored} cells.`;
  return position > trace.finishAt ? "Goal found. Tracing the route back." : `Searching. ${explored} cells explored.`;
}

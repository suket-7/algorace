import { describe, expect, it } from "vitest";
import { MAZES, canReach, makeMaze } from "../src/algorithms/mazes";
import { PATHFINDERS, PATHFINDER_BY_ID } from "../src/algorithms/pathfinding";
import { MUD, WALL, costOf, createGrid, decodeGrid, encodeGrid, lineBetween, moveMarker, neighbours, paint } from "../src/core/grid";
import { MinHeap } from "../src/core/heap";
import { createPathCursor, recordPath } from "../src/core/pathTrace";

const mazes = MAZES.flatMap(({ id }) => Array.from({ length: 12 }, (_, seed) => makeMaze(id, 31, 21, seed)));

/** Bellman-Ford: slow and simple, so it is a fair judge of the fast versions. */
function cheapestCost(grid) {
  const cost = new Array(grid.cells.length).fill(Infinity);
  cost[grid.start] = 0;
  for (let changed = true; changed;) {
    changed = false;
    for (let cell = 0; cell < cost.length; cell++) {
      if (cost[cell] === Infinity) continue;
      for (const next of neighbours(grid, cell)) {
        if (cost[cell] + costOf(grid, next) < cost[next]) {
          cost[next] = cost[cell] + costOf(grid, next);
          changed = true;
        }
      }
    }
  }
  return cost[grid.goal];
}

describe.each(PATHFINDERS)("$name", (algorithm) => {
  it("finds a connected route from start to goal in every maze", () => {
    for (const grid of mazes) {
      const { route } = recordPath(algorithm, grid);
      expect(route[0]).toBe(grid.start);
      expect(route.at(-1)).toBe(grid.goal);
      for (let i = 1; i < route.length; i++) expect(neighbours(grid, route[i - 1])).toContain(route[i]);
    }
  });

  it("says so when there is no way through", () => {
    const grid = createGrid(9, 5);
    for (let y = 0; y < 5; y++) grid.cells[y * 9 + 4] = WALL;
    const trace = recordPath(algorithm, grid);
    expect(trace.route).toBeNull();
    expect(trace.visited.at(-1)).toBe(20); // every cell on the start's side
  });

  it("plays backwards to an empty grid", () => {
    const trace = recordPath(algorithm, mazes[0]);
    const cursor = createPathCursor(trace);
    cursor.seek(trace.length);
    cursor.seek(0);
    expect(cursor.state.every((s) => s === 0)).toBe(true);
  });

  it("points every search step at a real line of pseudocode", () => {
    for (const step of recordPath(algorithm, mazes[0]).steps) if (step.type !== "route") expect(algorithm.code[step.line]).toBeTruthy();
  });
});

describe("best routes", () => {
  it("Dijkstra and A* always find the cheapest route", () => {
    for (const grid of mazes) {
      const best = cheapestCost(grid);
      expect(recordPath(PATHFINDER_BY_ID.dijkstra, grid).routeCost).toBe(best);
      expect(recordPath(PATHFINDER_BY_ID.astar, grid).routeCost).toBe(best);
    }
  });
  it("A* explores fewer cells than Dijkstra on an open grid", () => {
    const grid = createGrid(31, 21);
    const explored = (id) => recordPath(PATHFINDER_BY_ID[id], grid).visited.at(-1);
    expect(explored("astar")).toBeLessThan(explored("dijkstra"));
  });
  it("breadth-first finds the fewest squares, even through mud", () => {
    for (const grid of mazes) {
      const flat = { ...grid, cells: grid.cells.map((c) => (c === MUD ? 0 : c)) };
      expect(recordPath(PATHFINDER_BY_ID.bfs, grid).routeLength).toBe(cheapestCost(flat));
    }
  });
});

describe("mazes", () => {
  it("can always be solved, for many sizes and seeds", () => {
    for (const { id } of MAZES) {
      for (const [cols, rows] of [[9, 9], [21, 27], [45, 25]]) {
        for (let seed = 0; seed < 40; seed++) expect(canReach(makeMaze(id, cols, rows, seed))).toBe(true);
      }
    }
  });
});

describe("sharing a grid by link", () => {
  it("comes back exactly the same", () => {
    for (const grid of mazes) expect(decodeGrid(encodeGrid(grid))).toEqual(grid);
  });
  it("rejects broken links", () => {
    const good = encodeGrid(mazes[0]);
    for (const bad of ["", "hello", good.slice(0, -5), good.replace("31", "9999"), good.replace("31", "-3"), "5.5.0.0.AAAAAAAAAA", "5.5.0.99.AAAAAAAAAA", "5.5.0.1.!!!!"]) expect(decodeGrid(bad)).toBeNull();
  });
});

describe("editing the grid", () => {
  it("paints a copy, and never covers the start or goal", () => {
    const grid = createGrid(9, 9);
    const next = paint(grid, 0, WALL);
    expect(next.cells[0]).toBe(WALL);
    expect(grid.cells[0]).toBe(0);
    expect(paint(grid, grid.start, WALL)).toBe(grid);
    expect(moveMarker(grid, "start", grid.goal)).toBe(grid);
  });
  it("draws lines without gaps", () => {
    const grid = createGrid(20, 20);
    const line = lineBetween(grid, 0, 19 * 20 + 7);
    expect(line[0]).toBe(0);
    expect(line.at(-1)).toBe(387);
    for (let i = 1; i < line.length; i++) {
      expect(Math.abs((line[i] % 20) - (line[i - 1] % 20))).toBeLessThanOrEqual(1);
      expect(Math.abs(Math.floor(line[i] / 20) - Math.floor(line[i - 1] / 20))).toBeLessThanOrEqual(1);
    }
  });
});

describe("MinHeap", () => {
  it("pops in order, and first-in first-out on ties", () => {
    const heap = new MinHeap();
    [5, 3, 8, 3, 1, 9, 3].forEach((p, i) => heap.push(p, `${p}-${i}`));
    const out = [];
    while (heap.size) out.push(heap.pop().value);
    expect(out).toEqual(["1-4", "3-1", "3-3", "3-6", "5-0", "8-2", "9-5"]);
    expect(heap.pop()).toBeUndefined();
  });
});

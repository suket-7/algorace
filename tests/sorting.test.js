import { describe, expect, it } from "vitest";
import { SORTS } from "../src/algorithms/sorting";
import { PATTERNS, makeArray } from "../src/core/arrays";
import { createSortCursor, recordSort } from "../src/core/sortTrace";

const ascending = (list) => [...list].sort((a, b) => a - b);
const inputs = [
  [], [1], [2, 1], [3, 3, 3], [5, 1, 4, 1, 5, 9, 2, 6],
  ...PATTERNS.flatMap(({ id }) => [7, 40, 150].map((size) => makeArray({ size, pattern: id, seed: size }))),
];

describe.each(SORTS)("$name", (algorithm) => {
  it("sorts every kind of input", () => {
    for (const input of inputs) {
      const trace = recordSort(algorithm, input);
      const cursor = createSortCursor(trace);
      cursor.seek(trace.length);
      expect(cursor.values).toEqual(ascending(input));
    }
  });

  it("gives back the starting array when played backwards", () => {
    const input = makeArray({ size: 60, pattern: "random", seed: 3 });
    const trace = recordSort(algorithm, input);
    const cursor = createSortCursor(trace);
    cursor.seek(trace.length);
    cursor.seek(0);
    expect(cursor.values).toEqual(input);
  });

  it("shows the same array whichever way you reach a step", () => {
    const trace = recordSort(algorithm, makeArray({ size: 30, pattern: "random", seed: 8 }));
    const middle = trace.length >> 1;
    const forwards = createSortCursor(trace);
    forwards.seek(middle);
    const backwards = createSortCursor(trace);
    backwards.seek(trace.length);
    backwards.seek(middle);
    expect(backwards.values).toEqual(forwards.values);
  });

  it("only marks a position as final when its value never changes again", () => {
    for (const pattern of ["random", "few"]) {
      const trace = recordSort(algorithm, makeArray({ size: 40, pattern, seed: 5 }));
      const cursor = createSortCursor(trace);
      cursor.seek(trace.length);
      const final = [...cursor.values];
      expect(final.every((_, i) => cursor.isDone(i))).toBe(true);
      for (let p = 0; p <= trace.length; p++) {
        cursor.seek(p);
        const wrong = cursor.values.findIndex((v, i) => cursor.isDone(i) && v !== final[i]);
        expect(wrong).toBe(-1);
      }
    }
  });

  it("points every step at a real line of pseudocode", () => {
    const trace = recordSort(algorithm, makeArray({ size: 40, pattern: "random", seed: 1 }));
    for (const step of trace.steps) expect(algorithm.code[step.line]).toBeTruthy();
  });

  it("doesn't change the input it was given", () => {
    const input = Object.freeze([3, 1, 2]);
    expect(() => recordSort(algorithm, input)).not.toThrow();
  });
});

describe("how the sorts compare", () => {
  const comparisons = (id, input) => recordSort(SORTS.find((s) => s.id === id), input).comparisons.at(-1);
  const random = makeArray({ size: 100, pattern: "random", seed: 42 });
  const sorted = ascending(random);

  it("selection sort always makes n(n-1)/2 comparisons", () => {
    expect(comparisons("selection", random)).toBe(4950);
    expect(comparisons("selection", sorted)).toBe(4950);
  });
  it("bubble and insertion sort need only n-1 comparisons on sorted input", () => {
    expect(comparisons("bubble", sorted)).toBe(99);
    expect(comparisons("insertion", sorted)).toBe(99);
  });
  it("merge, quick and heap sort beat bubble sort on random input", () => {
    for (const id of ["merge", "quick", "heap"]) expect(comparisons(id, random)).toBeLessThan(comparisons("bubble", random) / 2);
  });
});

describe("makeArray", () => {
  it("gives the same numbers for the same seed, and the right amount", () => {
    for (const { id } of PATTERNS) {
      const options = { size: 33, pattern: id, seed: 9 };
      expect(makeArray(options)).toEqual(makeArray(options));
      expect(makeArray(options)).toHaveLength(33);
    }
    expect(makeArray({ size: 33, pattern: "random", seed: 1 })).not.toEqual(makeArray({ size: 33, pattern: "random", seed: 2 }));
  });
});

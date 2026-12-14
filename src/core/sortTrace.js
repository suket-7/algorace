/**
 * Runs a sort to the end once and records every step. Having the whole recording is what lets
 * the player pause, step back, and jump anywhere with the slider.
 */
export function recordSort(algorithm, input) {
  const values = [...input]; // the algorithm changes this one
  const mirror = [...input]; // rebuilt from the steps, to remember what each write replaced
  const steps = [];
  const doneAt = new Int32Array(input.length).fill(-1);
  const comparisons = [0];
  const writes = [0];

  for (const event of algorithm.run(values)) {
    if (event.type === "done") {
      // Not a step of its own: it belongs to the step that has just happened.
      if (doneAt[event.i] === -1) doneAt[event.i] = steps.length;
      continue;
    }
    const step = { ...event };
    if (step.type === "write") {
      step.previous = mirror[step.i];
      mirror[step.i] = step.value;
    } else if (step.type === "swap") {
      [mirror[step.i], mirror[step.j]] = [mirror[step.j], mirror[step.i]];
    }
    steps.push(step);
    comparisons.push(comparisons.at(-1) + (step.type === "compare" ? 1 : 0));
    writes.push(writes.at(-1) + (step.type === "swap" ? 2 : step.type === "write" ? 1 : 0));
  }
  const hasRange = steps.some((s) => s.range);
  return { input: [...input], steps, hasRange, doneAt, comparisons, writes, length: steps.length, finishAt: steps.length };
}

/**
 * The array at one moment of a recording. Moving to another moment replays (or undoes) only
 * the steps in between, so dragging the slider stays smooth on long recordings.
 */
export function createSortCursor(trace) {
  const values = [...trace.input];
  let position = 0;

  const swap = (s) => { [values[s.i], values[s.j]] = [values[s.j], values[s.i]]; };

  return {
    values,
    /** Is this index in its final place right now? */
    isDone: (i) => trace.doneAt[i] !== -1 && trace.doneAt[i] <= position,
    seek(target) {
      const goal = Math.max(0, Math.min(trace.length, target));
      while (position < goal) {
        const s = trace.steps[position++];
        if (s.type === "swap") swap(s);
        else if (s.type === "write") values[s.i] = s.value;
      }
      while (position > goal) {
        const s = trace.steps[--position];
        if (s.type === "swap") swap(s); // swapping again puts it back
        else if (s.type === "write") values[s.i] = s.previous;
      }
    },
  };
}

/** One plain sentence about the current step, shown under the picture and read by screen readers. */
export function describeSortStep(trace, position) {
  if (position === 0) return "Ready. Press play, or go one step at a time.";
  if (position >= trace.length) return `Sorted after ${trace.length.toLocaleString()} steps.`;
  const s = trace.steps[position - 1];
  if (s.type === "compare") return `Compare ${s.left} and ${s.right}.`;
  if (s.type === "swap") return `Swap positions ${s.i + 1} and ${s.j + 1}.`;
  return `Write ${s.value} into position ${s.i + 1}.`;
}

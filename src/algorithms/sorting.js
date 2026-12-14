/**
 * Every sort is a generator: it works on the array `a` directly, and `yield`s a small object each time
 * it compares or changes something. The recorder (core/sortTrace.js) collects those into a list of steps.
 *
 *   compare  looked at two values           swap   exchanged two values
 *   write    put one value in a position    done   this position is final (doesn't count as a step)
 *
 * `line` says which line of the pseudocode to highlight, and `range` which part of the array is in play.
 */
const compare = (a, i, j, line, extra) => ({ type: "compare", i, j, line, left: a[i], right: a[j], ...extra });
const done = (i) => ({ type: "done", i });

function* swap(a, i, j, line, extra) {
  [a[i], a[j]] = [a[j], a[i]];
  yield { type: "swap", i, j, line, ...extra };
}
function* write(a, i, value, line, extra) {
  a[i] = value;
  yield { type: "write", i, value, line, ...extra };
}
function* allDone(a) {
  for (let i = 0; i < a.length; i++) yield done(i);
}

function* bubbleSort(a) {
  for (let end = a.length - 1; end > 0; end--) {
    let swapped = false;
    for (let i = 0; i < end; i++) {
      yield compare(a, i, i + 1, 3);
      if (a[i] > a[i + 1]) {
        yield* swap(a, i, i + 1, 4);
        swapped = true;
      }
    }
    yield done(end);
    if (!swapped) break; // a full pass with no swaps means everything is in order
  }
  yield* allDone(a);
}

function* insertionSort(a) {
  for (let i = 1; i < a.length; i++) {
    const key = a[i];
    let j = i - 1;
    while (j >= 0) {
      yield compare(a, j, j + 1, 3, { right: key });
      if (a[j] <= key) break;
      yield* write(a, j + 1, a[j], 4);
      j--;
    }
    if (j + 1 !== i) yield* write(a, j + 1, key, 5);
  }
  yield* allDone(a);
}

function* selectionSort(a) {
  for (let i = 0; i < a.length - 1; i++) {
    let min = i;
    for (let j = i + 1; j < a.length; j++) {
      yield compare(a, j, min, 3);
      if (a[j] < a[min]) min = j;
    }
    if (min !== i) yield* swap(a, i, min, 4);
    yield done(i);
  }
  yield* allDone(a);
}

function* mergeSort(a, lo = 0, hi = a.length - 1) {
  if (lo < hi) {
    const mid = (lo + hi) >> 1;
    yield* mergeSort(a, lo, mid);
    yield* mergeSort(a, mid + 1, hi);

    const range = [lo, hi];
    const left = a.slice(lo, mid + 1);
    const right = a.slice(mid + 1, hi + 1);
    let l = 0, r = 0, k = lo;
    while (l < left.length && r < right.length) {
      yield compare(a, lo + l, mid + 1 + r, 5, { left: left[l], right: right[r], range });
      // <= takes from the left on a tie, which keeps equal values in their original order (stable).
      yield* write(a, k++, left[l] <= right[r] ? left[l++] : right[r++], 6, { range });
    }
    while (l < left.length) yield* write(a, k++, left[l++], 7, { range });
    while (r < right.length) yield* write(a, k++, right[r++], 7, { range });
  }
  if (lo === 0 && hi === a.length - 1) yield* allDone(a);
}

function* quickSort(a, lo = 0, hi = a.length - 1) {
  if (lo > hi) return;
  if (lo === hi) {
    yield done(lo);
    return;
  }
  const range = [lo, hi];
  // The middle value is a good pivot even when the array is already sorted.
  const mid = (lo + hi) >> 1;
  yield* swap(a, mid, hi, 2, { range });
  let wall = lo;
  for (let i = lo; i < hi; i++) {
    yield compare(a, i, hi, 4, { range });
    if (a[i] < a[hi]) {
      if (i !== wall) yield* swap(a, i, wall, 5, { range });
      wall++;
    }
  }
  if (wall !== hi) yield* swap(a, wall, hi, 6, { range });
  yield done(wall);
  yield* quickSort(a, lo, wall - 1);
  yield* quickSort(a, wall + 1, hi);
}

function* siftDown(a, root, size) {
  const range = [0, size - 1];
  while (2 * root + 1 < size) {
    let child = 2 * root + 1;
    if (child + 1 < size) {
      yield compare(a, child, child + 1, 6, { range });
      if (a[child + 1] > a[child]) child++;
    }
    yield compare(a, root, child, 7, { range });
    if (a[root] >= a[child]) return;
    yield* swap(a, root, child, 8, { range });
    root = child;
  }
}

function* heapSort(a) {
  for (let i = (a.length >> 1) - 1; i >= 0; i--) yield* siftDown(a, i, a.length);
  for (let end = a.length - 1; end > 0; end--) {
    yield* swap(a, 0, end, 2, { range: [0, end] });
    yield done(end);
    yield* siftDown(a, 0, end);
  }
  yield* allDone(a);
}

export const SORTS = [
  {
    id: "bubble", name: "Bubble sort", run: bubbleSort,
    best: "O(n)", average: "O(n²)", worst: "O(n²)", space: "O(1)", stable: true,
    idea: "Compare neighbours and swap them if they are in the wrong order. After each pass the largest value left has moved to the end.",
    code: ["for end from n-1 down to 1", "  swapped = false", "  for i from 0 to end-1", "    if a[i] > a[i+1]", "      swap a[i] and a[i+1]", "  if not swapped: stop"],
  },
  {
    id: "insertion", name: "Insertion sort", run: insertionSort,
    best: "O(n)", average: "O(n²)", worst: "O(n²)", space: "O(1)", stable: true,
    idea: "Take the next value and slide it left into place, like sorting playing cards in your hand. Very fast when the input is nearly sorted.",
    code: ["for i from 1 to n-1", "  key = a[i]", "  j = i-1", "  while j >= 0 and a[j] > key", "    a[j+1] = a[j], then j = j-1", "  a[j+1] = key"],
  },
  {
    id: "selection", name: "Selection sort", run: selectionSort,
    best: "O(n²)", average: "O(n²)", worst: "O(n²)", space: "O(1)", stable: false,
    idea: "Find the smallest value that is left and swap it to the front. It always does the same number of comparisons, but very few swaps.",
    code: ["for i from 0 to n-2", "  min = i", "  for j from i+1 to n-1", "    if a[j] < a[min]: min = j", "  swap a[i] and a[min]"],
  },
  {
    id: "merge", name: "Merge sort", run: mergeSort,
    best: "O(n log n)", average: "O(n log n)", worst: "O(n log n)", space: "O(n)", stable: true,
    idea: "Split the array in half, sort each half, then merge them by repeatedly taking the smaller front value. Reliable on any input, but it needs extra memory.",
    code: ["mergeSort(lo, hi)", "  if lo >= hi: return", "  mergeSort(lo, mid)", "  mergeSort(mid+1, hi)", "  while both halves have values", "    compare their front values", "    write the smaller one", "  write whatever is left"],
  },
  {
    id: "quick", name: "Quick sort", run: quickSort,
    best: "O(n log n)", average: "O(n log n)", worst: "O(n²)", space: "O(log n)", stable: false,
    idea: "Pick a pivot, move smaller values to its left, then sort each side the same way. Usually very fast, but many equal values slow this version down.",
    code: ["quickSort(lo, hi)", "  if lo >= hi: return", "  pivot = middle value, moved to the end", "  for i from lo to hi-1", "    if a[i] < pivot", "      swap a[i] to the left part", "  swap the pivot in between the parts", "  quickSort(left), quickSort(right)"],
  },
  {
    id: "heap", name: "Heap sort", run: heapSort,
    best: "O(n log n)", average: "O(n log n)", worst: "O(n log n)", space: "O(1)", stable: false,
    idea: "Arrange the array as a heap, where the largest value is always at the front. Move it to the end, repair the heap, and repeat.",
    code: ["build a max-heap from the array", "for end from n-1 down to 1", "  swap a[0] and a[end]", "  siftDown(0)", "", "siftDown(root)", "  find the larger child", "  if root >= child: return", "  swap them and continue from the child"],
  },
];

export const SORT_BY_ID = Object.fromEntries(SORTS.map((s) => [s.id, s]));

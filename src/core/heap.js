/** A binary min-heap: push and pop the smallest item in O(log n). Dijkstra and A* use it as their queue. */
export class MinHeap {
  #items = []; // [priority, order, value]
  #order = 0;

  get size() { return this.#items.length; }

  push(priority, value) {
    this.#items.push([priority, this.#order++, value]);
    let i = this.#items.length - 1;
    while (i > 0) {
      const parent = (i - 1) >> 1;
      if (!this.#less(i, parent)) break;
      this.#swap(i, parent);
      i = parent;
    }
  }

  pop() {
    const items = this.#items;
    if (!items.length) return undefined;
    this.#swap(0, items.length - 1);
    const [priority, , value] = items.pop();
    let i = 0;
    for (;;) {
      let smallest = i;
      for (const child of [2 * i + 1, 2 * i + 2]) {
        if (child < items.length && this.#less(child, smallest)) smallest = child;
      }
      if (smallest === i) break;
      this.#swap(i, smallest);
      i = smallest;
    }
    return { priority, value };
  }

  /** Ties go to whichever was added first, so results are the same every time. */
  #less(i, j) {
    const [a, b] = [this.#items[i], this.#items[j]];
    return a[0] !== b[0] ? a[0] < b[0] : a[1] < b[1];
  }

  #swap(i, j) {
    [this.#items[i], this.#items[j]] = [this.#items[j], this.#items[i]];
  }
}

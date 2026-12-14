# How AlgoRace works

Read this before an interview. It covers the main ideas, where they are in the code, and questions you may be asked.

## 1. Algorithms that can pause: generators

A normal function runs to the end in one go, so there is nothing to watch. A generator (`function*`) stops at each
`yield` and carries on when asked for the next value.

```js
yield compare(a, i, i + 1, 3);   // "I compared these two, on line 3"
if (a[i] > a[i + 1]) yield* swap(a, i, i + 1, 4);
```

`yield*` hands over to another generator. That is how merge sort and quick sort call themselves.

**Where:** `src/algorithms/sorting.js`, `src/algorithms/pathfinding.js`

## 2. Record first, play later

`recordSort` runs the whole generator once and saves every event in an array of steps. The browser isn't animating the
algorithm while it runs. It is playing a recording, like a video.

That makes these simple: pausing, jumping to any step, stepping backwards, and racing on one clock.

**Where:** `src/core/sortTrace.js`, `src/core/pathTrace.js`

## 3. Going backwards

Each step stores enough to undo itself. Swapping twice puts things back, and a write remembers the `previous` value.
The **cursor** moves from where it is to where you want to be, applying or undoing only the steps in between.

The alternative is to save a full copy of the array at each step. With 150 values and 16,000 steps that is 2.4 million
numbers per recording, so storing only the changes uses far less memory.

## 4. One clock for everything

`usePlayer` knows only a position and a speed. It uses `requestAnimationFrame`, which runs once per screen refresh, and
works out how many steps are due from the time that has passed. That keeps the speed the same on 60 Hz and 120 Hz screens.

A race is several canvases given the same position.

**Where:** `src/hooks/usePlayer.js`

## 5. Why canvas

Four lanes of 150 bars are 600 shapes, redrawn every frame. As HTML elements, React and the browser would have to manage
each one. Canvas draws them all as one picture.

The cost is that screen readers can't see inside a canvas, so the page also describes each step in text, and the grid can
be drawn on with the keyboard.

**Where:** `src/hooks/useCanvas.js`, `src/components/SortCanvas.jsx`

## 6. Dijkstra and A*

They are the same function, `cheapestFirst`, with a different `guess`:

- **Dijkstra** guesses 0, so it explores by cost so far.
- **A\*** adds the steps across plus steps down to the goal (the Manhattan distance), so it heads towards the goal.

A\* still finds the cheapest route because its guess is never too high: every move costs at least 1.

Both need the cheapest cell again and again, so they use a **min-heap**, which adds and removes in O(log n).

**Where:** `src/algorithms/pathfinding.js`, `src/core/heap.js`

## 7. Links that rebuild the same thing

- **Numbers:** the link holds a **seed**. The random generator gives the same numbers for the same seed, so the numbers
  themselves don't need to be in the link.
- **Grids:** a cell is open, wall or mud, which fits in 2 bits, so 4 cells fit in a byte. The bytes become text with base64.

`decodeGrid` checks everything and returns `null` if a link is damaged.

**Where:** `src/core/random.js`, `src/core/grid.js`

## Questions you may be asked

**Why does quick sort slow down with few unique values?**
This version puts values equal to the pivot on one side only, so the split is uneven and it drifts towards O(n²). Three-way
partitioning fixes it. Try it: Race, "Few unique values", quick against merge.

**When does insertion sort win?**
When the input is nearly sorted, because each value moves only a short way. Try it: Race, "Nearly sorted".

**Is the race fair?**
It counts steps, not real time. Each comparison, swap or write is one step. Real speed also depends on things like memory
access, which is why quick sort often beats heap sort by more than the step count suggests.

**What does stable mean?**
Equal values keep their original order. It matters when you sort by one thing after another, such as by name and then by class.

**Why can breadth-first find a worse route than Dijkstra?**
Breadth-first counts squares, not cost, so it walks straight through mud.

**What would you improve?**
Three-way quick sort, more algorithms such as radix sort, and recording in a web worker for much larger inputs.

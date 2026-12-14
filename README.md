# AlgoRace

Watch sorting and pathfinding algorithms one step at a time, or race them against each other on the same input.

![Four sorting algorithms racing on a running track](docs/home.png)

## What it does

- **Sorting:** bubble, insertion, selection, merge, quick and heap sort, next to pseudocode that highlights the line being run
- **Pathfinding:** breadth-first, depth-first, Dijkstra and A* on a grid you can draw on, with walls, slow mud and three maze generators
- **Race:** two to four algorithms on the same input and the same clock, with a results table
- **Play, pause, step back and scrub** to any moment of a run
- **Share by link:** a link reopens exactly the same numbers or maze
- Works with a mouse, touch or keyboard, in light and dark mode

## Built with

React, JavaScript, Vite, Tailwind CSS, HTML Canvas, React Router and Vitest. There is no server: everything runs in the browser.

## Run it

Needs Node.js 22 or newer.

```sh
npm install
npm run dev      # then open the address it prints
npm test         # run the tests
npm run build    # make the version that goes online
```

## How it works

Each algorithm is a JavaScript **generator** that yields an event every time it compares or changes something.
The app runs it once, records the events, and plays the recording back. Every step stores what it replaced, so
playback works backwards too. A race is several recordings sharing one clock.

[docs/HOW_IT_WORKS.md](docs/HOW_IT_WORKS.md) explains it in more detail.

```
src/
  algorithms/   the sorts, searches and maze generators
  core/         recording, playback, grid, heap, seeded random numbers, share links
  hooks/        the animation clock, canvas drawing, theme
  components/   canvases, playback controls, grid editor
  pages/        home, sorting, pathfinding, race
tests/          algorithm and interface tests
```

## Tests

The tests check every sort on many inputs, play every recording backwards, and compare Dijkstra and A* with a
separate Bellman-Ford implementation on 36 generated mazes.

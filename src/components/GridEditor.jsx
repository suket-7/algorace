import { useEffect, useRef, useState } from "react";
import { OPEN, WALL, lineBetween, moveMarker, paint } from "../core/grid";
import { PathCanvas } from "./PathCanvas";

/** A grid you can draw on with a mouse, a finger, or the arrow keys and Enter. */
export function GridEditor({ trace, position, tool, onChange, label }) {
  const { grid } = trace;
  const drag = useRef(null); // { last, marker } or { last, value }
  const [keyCell, setKeyCell] = useState(null);
  // A quick drag sends several moves before React renders again, so each one must build on the one before.
  const latest = useRef(grid);
  useEffect(() => { latest.current = grid; }, [grid]);
  const change = (next) => {
    latest.current = next;
    onChange(next);
  };

  function cellAt(e) {
    const box = e.currentTarget.getBoundingClientRect();
    const x = Math.floor(((e.clientX - box.left) / box.width) * grid.cols);
    const y = Math.floor(((e.clientY - box.top) / box.height) * grid.rows);
    const clamp = (v, max) => Math.min(max - 1, Math.max(0, v));
    return clamp(y, grid.rows) * grid.cols + clamp(x, grid.cols);
  }
  // Drawing on a cell that already has this material rubs it out.
  const valueFor = (cell) => (latest.current.cells[cell] === tool ? OPEN : tool);

  function down(e) {
    if (e.button > 0 || drag.current) return;
    const cell = cellAt(e);
    e.currentTarget.setPointerCapture(e.pointerId);
    setKeyCell(null);
    if (cell === grid.start || cell === grid.goal) {
      drag.current = { pointer: e.pointerId, last: cell, marker: cell === grid.start ? "start" : "goal" };
    } else {
      const value = valueFor(cell);
      drag.current = { pointer: e.pointerId, last: cell, value };
      change(paint(latest.current, cell, value));
    }
  }
  function move(e) {
    const d = drag.current;
    if (!d || d.pointer !== e.pointerId) return;
    const cell = cellAt(e);
    if (cell === d.last) return;
    const now = latest.current;
    change(d.marker ? moveMarker(now, d.marker, cell) : lineBetween(now, d.last, cell).reduce((g, c) => paint(g, c, d.value), now));
    d.last = cell;
  }
  const up = (e) => { if (drag.current?.pointer === e.pointerId) drag.current = null; };

  function key(e) {
    const cell = keyCell ?? grid.start;
    const x = cell % grid.cols, y = Math.floor(cell / grid.cols);
    const moves = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };
    if (moves[e.key]) {
      const nx = x + moves[e.key][0], ny = y + moves[e.key][1];
      if (nx >= 0 && nx < grid.cols && ny >= 0 && ny < grid.rows) setKeyCell(ny * grid.cols + nx);
    } else if (e.key === "Enter" || e.key === " ") change(paint(latest.current, cell, valueFor(cell)));
    else return;
    e.preventDefault();
  }

  return (
    <PathCanvas
      trace={trace} position={position} focusCell={keyCell} role="application" tabIndex={0}
      label={`${label} Drag to draw. With a keyboard, move with the arrow keys and draw with Enter.`}
      className={`touch-none select-none ${tool === WALL ? "cursor-crosshair" : "cursor-cell"}`}
      onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
      onKeyDown={key} onBlur={() => setKeyCell(null)}
    />
  );
}

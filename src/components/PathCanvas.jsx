import { useMemo } from "react";
import { MUD, WALL } from "../core/grid";
import { FRONTIER, ROUTE, VISITED, createPathCursor } from "../core/pathTrace";
import { useCanvas } from "../hooks/useCanvas";

/** The grid at one step of a recorded search. Extra props (pointer and key handlers) go on the canvas. */
export function PathCanvas({ trace, position, label, focusCell = null, className = "", ...rest }) {
  const cursor = useMemo(() => createPathCursor(trace), [trace]);
  const { cols, rows, cells, start, goal } = trace.grid;

  const ref = useCanvas((c, width, height, color) => {
    cursor.seek(position);
    const size = width / cols;
    const at = (cell) => [(cell % cols) * size, Math.floor(cell / cols) * size];
    const centre = (cell) => at(cell).map((v) => v + size / 2);
    const line = size > 7 ? 1 : 0.5;

    c.fillStyle = color("--grid-line");
    c.fillRect(0, 0, width, height);
    const fills = { 0: color("--cell"), [FRONTIER]: color("--frontier"), [VISITED]: color("--visited"), [ROUTE]: color("--visited") };
    const [wall, mud] = [color("--wall"), color("--mud")];
    for (let cell = 0; cell < cells.length; cell++) {
      const [x, y] = at(cell);
      c.fillStyle = cells[cell] === WALL ? wall : fills[cursor.state[cell]];
      if (cells[cell] === WALL) c.fillRect(x, y, size + 0.5, size + 0.5);
      else c.fillRect(x + line / 2, y + line / 2, size - line, size - line);
      if (cells[cell] === MUD) { // dots, so the search colour still shows through
        c.fillStyle = mud;
        for (const [dx, dy] of [[0.28, 0.3], [0.7, 0.42], [0.4, 0.74]]) {
          c.beginPath();
          c.arc(x + size * dx, y + size * dy, size * 0.13, 0, Math.PI * 2);
          c.fill();
        }
      }
    }

    const shown = trace.route?.slice(0, Math.max(0, position - trace.finishAt)) ?? [];
    if (shown.length > 1) {
      c.strokeStyle = color("--route");
      c.lineWidth = Math.max(2, size * 0.34);
      c.lineJoin = c.lineCap = "round";
      c.beginPath();
      shown.forEach((cell) => c.lineTo(...centre(cell)));
      c.stroke();
    }

    const [sx, sy] = centre(start);
    c.fillStyle = color("--route");
    c.beginPath();
    c.arc(sx, sy, size * 0.42, 0, Math.PI * 2);
    c.fill();
    const [gx, gy] = at(goal); // a chequered finish square
    const part = size / 4;
    for (let i = 0; i < 16; i++) {
      const col = i % 4, row = i >> 2;
      c.fillStyle = (col + row) % 2 ? "#ffffff" : "#16191a";
      c.fillRect(gx + col * part, gy + row * part, part + 0.3, part + 0.3);
    }
    if (focusCell !== null) {
      const [fx, fy] = at(focusCell);
      c.strokeStyle = color("--compare");
      c.lineWidth = 3;
      c.strokeRect(fx + 1.5, fy + 1.5, size - 3, size - 3);
    }
  });

  return <canvas ref={ref} role="img" aria-label={label} style={{ aspectRatio: `${cols} / ${rows}` }} className={`block w-full ${className}`} {...rest} />;
}

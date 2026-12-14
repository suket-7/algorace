import { useMemo } from "react";
import { createSortCursor } from "../core/sortTrace";
import { useCanvas } from "../hooks/useCanvas";

/** The bars at one step of a recorded sort. */
export function SortCanvas({ trace, position, label, className = "" }) {
  const cursor = useMemo(() => createSortCursor(trace), [trace]);
  const tallest = useMemo(() => Math.max(1, ...trace.input), [trace]);

  const ref = useCanvas((c, width, height, color) => {
    cursor.seek(position);
    const step = position > 0 && position < trace.length ? trace.steps[position - 1] : null;
    const { values } = cursor;
    const slot = width / values.length;
    const gap = slot > 4 ? Math.min(3, slot * 0.2) : 0;
    const floor = trace.hasRange ? height - 6 : height;
    const showNumbers = slot >= 22 && height > 200;
    const [bar, done, active] = [color("--bar"), color("--done"), color(step?.type === "compare" ? "--compare" : "--write")];

    values.forEach((value, i) => {
      const isActive = step && (i === step.i || i === step.j);
      const h = Math.max(2, (value / tallest) * (floor - (showNumbers ? 20 : 2)));
      c.fillStyle = isActive ? active : cursor.isDone(i) ? done : bar;
      c.fillRect(i * slot + gap / 2, floor - h, Math.max(1, slot - gap), h);
      if (showNumbers) {
        c.fillStyle = color("--ink");
        c.font = "600 12px 'JetBrains Mono Variable', monospace";
        c.textAlign = "center";
        c.fillText(value, (i + 0.5) * slot, floor - h - 6);
      }
    });
    if (step?.range) { // the part of the array being worked on
      c.fillStyle = color("--ink");
      c.fillRect(step.range[0] * slot, height - 3, (step.range[1] - step.range[0] + 1) * slot, 3);
    }
  });

  return <canvas ref={ref} role="img" aria-label={label} className={`block w-full ${className}`} />;
}

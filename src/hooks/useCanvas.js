import { useEffect, useRef } from "react";

/**
 * Keeps a canvas sharp on any screen and redraws it after every render, resize and theme change.
 * `draw` gets (context, width, height, color), where color("--bar") reads a CSS variable.
 */
export function useCanvas(draw) {
  const ref = useRef(null);
  const latest = useRef(draw);

  const paint = useRef(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const width = canvas.clientWidth, height = canvas.clientHeight;
    const context = canvas.getContext("2d");
    if (!context || !width || !height) return;
    const ratio = window.devicePixelRatio || 1;
    const w = Math.round(width * ratio), h = Math.round(height * ratio);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.clearRect(0, 0, width, height);
    const styles = getComputedStyle(canvas);
    latest.current(context, width, height, (name) => styles.getPropertyValue(name).trim());
  });

  useEffect(() => {
    latest.current = draw;
    paint.current();
  });

  useEffect(() => {
    const repaint = () => paint.current();
    const resize = new ResizeObserver(repaint);
    resize.observe(ref.current);
    const theme = new MutationObserver(repaint);
    theme.observe(document.documentElement, { attributeFilter: ["data-theme"] });
    return () => {
      resize.disconnect();
      theme.disconnect();
    };
  }, []);

  return ref;
}

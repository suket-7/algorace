import { useEffect, useState } from "react";

const MIN_SPEED = 2; // steps per second
const MAX_SPEED = 3000;

/** The slider goes from 0 to 100, but each notch multiplies the speed, so slow and fast are both easy to set. */
export const sliderToSpeed = (value) => MIN_SPEED * (MAX_SPEED / MIN_SPEED) ** (value / 100);
export const speedToSlider = (speed) => (100 * Math.log(speed / MIN_SPEED)) / Math.log(MAX_SPEED / MIN_SPEED);

/**
 * The clock behind every animation. It only knows a position between 0 and `length`;
 * the pages decide what to draw there. A race is simply several drawings sharing one clock.
 */
export function usePlayer(length, { seconds = 12, autoPlay = false } = {}) {
  const [wanted, setWanted] = useState(0);
  const [playing, setPlaying] = useState(autoPlay);
  const [chosenSpeed, setSpeed] = useState(null);

  const position = Math.min(wanted, length); // a new recording can be shorter than the last one
  const atEnd = position >= length;
  const running = playing && !atEnd;
  // Until the user picks a speed, choose one that plays the whole thing in about `seconds`.
  const speed = chosenSpeed ?? Math.min(MAX_SPEED, Math.max(4, length / seconds));

  useEffect(() => {
    if (!running) return;
    let frame;
    let last = performance.now();
    let owed = 0; // steps due but not shown yet, kept as a fraction
    const tick = (now) => {
      owed += (Math.min(now - last, 100) / 1000) * speed; // the cap stops a jump after switching tabs
      last = now;
      const whole = Math.floor(owed);
      if (whole > 0) {
        owed -= whole;
        setWanted((p) => Math.min(Math.min(p, length) + whole, length));
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [running, speed, length]);

  const goTo = (target) => {
    setPlaying(false);
    setWanted(Math.max(0, target));
  };

  return {
    position, length, atEnd, speed, setSpeed,
    playing: running,
    play: () => { if (atEnd) setWanted(0); setPlaying(true); },
    playFromStart: () => { setWanted(0); setPlaying(true); },
    pause: () => setPlaying(false),
    // Counts from the newest position, so pressing a key quickly never loses a step.
    stepBy: (n) => {
      setPlaying(false);
      setWanted((p) => Math.max(0, Math.min(length, Math.min(p, length) + n)));
    },
    seek: goTo,
    restart: () => goTo(0),
    /** Infinity keeps showing the end even when the recording changes length. */
    toEnd: () => goTo(Infinity),
  };
}

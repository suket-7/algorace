import { Pause, Play, RotateCcw, SkipForward, StepBack, StepForward } from "lucide-react";
import { useEffect, useRef } from "react";
import { sliderToSpeed, speedToSlider } from "../hooks/usePlayer";
import { Slider } from "./ui";

/** Play, pause, step and speed controls for a player from usePlayer. Space and the arrow keys work too. */
export function Transport({ player, playLabel = "Play" }) {
  const latest = useRef(player);
  useEffect(() => { latest.current = player; });

  useEffect(() => {
    const onKey = (e) => {
      // Leave the keys alone when they already mean something, like moving a slider or pressing a button.
      if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.("input, select, textarea, button, a, [role=application]")) return;
      const p = latest.current;
      if (e.key === " ") (p.playing ? p.pause : p.play)();
      else if (e.key === "ArrowRight") p.stepBy(1);
      else if (e.key === "ArrowLeft") p.stepBy(-1);
      else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const { position, length, playing, atEnd, speed } = player;
  const small = "grid size-11 place-items-center rounded-md border border-line bg-card hover:border-ink disabled:opacity-40";
  return (
    <div className="grid items-center gap-x-6 gap-y-3 md:grid-cols-[auto_1fr_11rem]">
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={playing ? player.pause : player.play} disabled={length === 0} className="inline-flex h-11 min-w-28 items-center justify-center gap-2 rounded-md bg-clay px-4 font-bold text-on-clay hover:brightness-110 disabled:opacity-45">
          {playing ? <Pause size={18} aria-hidden /> : <Play size={18} aria-hidden />}{playing ? "Pause" : atEnd ? "Replay" : playLabel}
        </button>
        <button type="button" className={small} aria-label="Back to the start" onClick={player.restart} disabled={position === 0}><RotateCcw size={17} /></button>
        <button type="button" className={small} aria-label="One step back" onClick={() => player.stepBy(-1)} disabled={position === 0}><StepBack size={17} /></button>
        <button type="button" className={small} aria-label="One step forward" onClick={() => player.stepBy(1)} disabled={atEnd}><StepForward size={17} /></button>
        <button type="button" className={small} aria-label="Skip to the end" onClick={player.toEnd} disabled={atEnd}><SkipForward size={17} /></button>
      </div>
      <Slider label="Step" shown={`${position.toLocaleString()} / ${length.toLocaleString()}`} min={0} max={length} value={position} onChange={(e) => player.seek(Number(e.target.value))} />
      <Slider label="Speed" shown={`${Math.round(speed).toLocaleString()}/s`} min={0} max={100} step="any" value={speedToSlider(speed)} onChange={(e) => player.setSpeed(sliderToSpeed(Number(e.target.value)))} />
    </div>
  );
}

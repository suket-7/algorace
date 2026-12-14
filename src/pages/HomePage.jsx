import { ArrowRight, RotateCcw } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";
import { SORT_BY_ID } from "../algorithms/sorting";
import { SortTrack } from "../components/SortTrack";
import { Button } from "../components/ui";
import { makeArray } from "../core/arrays";
import { rankTraces } from "../core/race";
import { newSeed } from "../core/random";
import { recordSort } from "../core/sortTrace";
import { usePlayer } from "../hooks/usePlayer";

const RUNNERS = ["quick", "merge", "heap", "insertion"].map((id) => SORT_BY_ID[id]);

function newRace(seed) {
  const input = makeArray({ size: 64, pattern: "random", seed });
  const lanes = RUNNERS.map((algorithm) => ({ algorithm, trace: recordSort(algorithm, input) }));
  return { lanes, places: rankTraces(lanes).places, length: Math.max(...lanes.map((l) => l.trace.length)) };
}

const SECTIONS = [
  ["/sorting", "Sorting", "Six algorithms, one step at a time, next to the code that is running."],
  ["/pathfinding", "Pathfinding", "Draw a maze, drop in some mud, and see which route each search picks."],
  ["/race", "Race", "Put up to four side by side on the same input and compare the results."],
];

export default function HomePage() {
  const [race, setRace] = useState(() => newRace(7));
  // People who ask their device for less motion start the race themselves.
  const [calm] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const player = usePlayer(race.length, { seconds: 14, autoPlay: !calm });

  return (
    <>
      <div className="mx-auto flex max-w-6xl flex-wrap items-end justify-between gap-x-10 gap-y-5 px-4 pt-6 pb-6 sm:px-6 sm:pt-10">
        <div>
          <h1 className="max-w-3xl text-4xl leading-[1.05] sm:text-6xl">Put algorithms on the starting line</h1>
          <p className="mt-4 max-w-xl text-lg text-soft">Four sorts, the same 64 numbers, the same clock. Watch who finishes first, then slow it down and find out why.</p>
        </div>
        <Button icon={RotateCcw} className="h-11 px-4" onClick={() => { setRace(newRace(newSeed())); player.playFromStart(); }}>{calm && player.position === 0 ? "Start the race" : "Race new numbers"}</Button>
      </div>
      <SortTrack lanes={race.lanes} places={race.places} position={player.position} laneClass="h-16 sm:h-20" />
      <ul className="mx-auto max-w-6xl px-4 pt-6 sm:px-6">
        {SECTIONS.map(([to, title, text]) => (
          <li key={to} className="border-b border-line">
            <Link to={to} className="group grid items-center gap-x-6 gap-y-1 py-5 sm:grid-cols-[13rem_1fr_auto]">
              <h2 className="text-2xl group-hover:text-clay">{title}</h2>
              <p className="text-soft">{text}</p>
              <ArrowRight aria-hidden className="hidden text-soft group-hover:text-clay sm:block" />
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}

import { ordinal } from "../core/race";
import { SortCanvas } from "./SortCanvas";

/** The running track: one lane per sort, all sharing the same clock. */
export function SortTrack({ lanes, places, position, laneClass = "h-24" }) {
  return (
    <ol className="track divide-y-2 divide-white border-y-2 border-white">
      {lanes.map(({ algorithm, trace }, i) => {
        const finished = position >= trace.finishAt;
        return (
          <li key={algorithm.id}><div className="mx-auto grid max-w-6xl grid-cols-[2.25rem_1fr] items-end gap-x-3 px-4 sm:grid-cols-[3.5rem_9.5rem_1fr] sm:px-6">
            <span aria-hidden className="row-span-2 self-center text-5xl font-black [font-stretch:125%] sm:row-span-1 sm:text-7xl">{i + 1}</span>
            <div className="flex items-baseline gap-x-3 pt-2 sm:block sm:self-center sm:pt-0">
              <p className="text-lg leading-tight font-bold">{algorithm.name}</p>
              <p className="font-mono text-sm tabular-nums">{Math.min(position, trace.finishAt).toLocaleString()} steps</p>
              <p className="ml-auto min-h-6 font-extrabold sm:ml-0">{finished && position > 0 ? ordinal(places.get(algorithm.id)) : ""}</p>
            </div>
            <SortCanvas trace={trace} position={Math.min(position, trace.length)} label={`${algorithm.name}, lane ${i + 1}`} className={laneClass} />
          </div></li>
        );
      })}
    </ol>
  );
}

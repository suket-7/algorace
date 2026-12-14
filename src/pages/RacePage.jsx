import { Grid3x3 } from "lucide-react";
import { useMemo, useState } from "react";
import { useSearchParams } from "react-router";
import { MAZES, makeMaze } from "../algorithms/mazes";
import { PATHFINDERS } from "../algorithms/pathfinding";
import { SORTS } from "../algorithms/sorting";
import { ArrayControls } from "../components/ArrayControls";
import { PathCanvas } from "../components/PathCanvas";
import { SortTrack } from "../components/SortTrack";
import { Transport } from "../components/Transport";
import { Button, Choices, Page, ShareButton } from "../components/ui";
import { makeArray } from "../core/arrays";
import { decodeGrid, encodeGrid } from "../core/grid";
import { recordPath } from "../core/pathTrace";
import { ordinal, rankTraces } from "../core/race";
import { newSeed } from "../core/random";
import { arrayParams, gridSize, readArrayOptions } from "../core/settings";
import { recordSort } from "../core/sortTrace";
import { usePlayer } from "../hooks/usePlayer";

const KINDS = [{ id: "sort", name: "Sorting" }, { id: "path", name: "Pathfinding" }];
const MAX_LANES = 4;

/** Reads the lanes from a link, ignoring unknown names and repeats. */
function readLanes(params, options, fallback) {
  const ids = [...new Set((params.get("lanes") ?? "").split(","))].filter((id) => options.some((o) => o.id === id));
  return ids.length >= 2 ? ids.slice(0, MAX_LANES) : fallback;
}

export default function RacePage() {
  const [params] = useSearchParams();
  const [kind, setKind] = useState(() => (params.get("kind") === "path" ? "path" : "sort"));
  const [sortIds, setSortIds] = useState(() => readLanes(params, SORTS, ["insertion", "merge", "quick", "heap"]));
  const [pathIds, setPathIds] = useState(() => readLanes(params, PATHFINDERS, ["bfs", "dfs", "dijkstra", "astar"]));
  const [options, setOptions] = useState(() => readArrayOptions(params, 60));
  const [grid, setGrid] = useState(() => decodeGrid(params.get("grid") ?? "") ?? makeMaze("scattered", ...gridSize(), 12));

  const sorting = kind === "sort";
  const all = sorting ? SORTS : PATHFINDERS;
  const ids = sorting ? sortIds : pathIds;

  const lanes = useMemo(() => {
    const input = sorting ? makeArray(options) : grid;
    const record = sorting ? recordSort : recordPath;
    return all.filter((a) => ids.includes(a.id)).map((algorithm) => ({ algorithm, trace: record(algorithm, input) }));
  }, [sorting, all, ids, options, grid]);
  const { order, places } = useMemo(() => rankTraces(lanes), [lanes]);

  const player = usePlayer(Math.max(...lanes.map((l) => l.trace.length)), { seconds: 14 });
  const change = (set) => (value) => {
    set(value);
    player.restart();
  };
  const toggleLane = change((id) => (sorting ? setSortIds : setPathIds)(ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]));
  const share = { kind, lanes: ids.join(","), ...(sorting ? arrayParams(options) : { grid: encodeGrid(grid) }) };

  return (
    <div className="grid grid-cols-1 gap-5">
      <Page title="Race" intro={sorting ? "Every lane gets the same values and the same clock. Each comparison, swap or write takes one step." : "Every search gets the same grid and the same clock. Finding or exploring a cell takes one step."}>
        <Choices label="What to race" options={KINDS} value={kind} onChange={change(setKind)} />
        <div className="grid gap-2">
          <p className="text-sm text-soft">Pick two to four</p>
          <Choices label="Lanes" options={all} value={ids} onChange={toggleLane} isDisabled={(_, on) => (on ? ids.length <= 2 : ids.length >= MAX_LANES)} />
        </div>
        {sorting ? (
          <ArrayControls options={options} onChange={change(setOptions)}><ShareButton path="/race" params={share} /></ArrayControls>
        ) : (
          <div className="flex flex-wrap gap-2">
            {MAZES.map((m) => <Button key={m.id} icon={Grid3x3} onClick={() => change(setGrid)(makeMaze(m.id, ...gridSize(), newSeed()))}>{m.name}</Button>)}
            <ShareButton path="/race" params={share} />
          </div>
        )}
        <Transport player={player} playLabel="Start race" />
      </Page>

      {sorting ? <SortTrack lanes={lanes} places={places} position={player.position} /> : (
        <ol className="mx-auto grid w-full max-w-6xl gap-5 px-4 sm:px-6 md:grid-cols-2">
          {lanes.map(({ algorithm, trace }) => (
            <li key={algorithm.id}>
              <div className="flex items-baseline gap-3 pb-1">
                <p className="text-lg font-bold">{algorithm.name}</p>
                <p className="font-mono text-sm text-soft tabular-nums">{Math.min(player.position, trace.finishAt).toLocaleString()} steps</p>
                <p className="ml-auto font-extrabold">{player.position >= trace.finishAt ? (trace.route ? ordinal(places.get(algorithm.id)) : "No route") : ""}</p>
              </div>
              <div className="overflow-hidden rounded-lg border border-line"><PathCanvas trace={trace} position={Math.min(player.position, trace.length)} label={`${algorithm.name} search`} /></div>
            </li>
          ))}
        </ol>
      )}

      <section aria-live="polite" className="mx-auto w-full max-w-6xl px-4 sm:px-6">
        {player.atEnd ? <Results order={order} places={places} sorting={sorting} /> : null}
      </section>
    </div>
  );
}

function Results({ order, places, sorting }) {
  const columns = sorting
    ? [["Comparisons", (t) => t.comparisons.at(-1)], ["Writes", (t) => t.writes.at(-1)]]
    : [["Cells explored", (t) => t.visited.at(-1)], ["Route length", (t) => t.routeLength], ["Route cost", (t) => t.routeCost]];
  const cell = "px-3 py-2 text-right";
  return (
    <>
      <h2 className="text-2xl">Results</h2>
      {sorting ? null : <p className="mt-1 text-soft">First to finish isn&apos;t always best. Check which one found the cheapest route.</p>}
      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-md">
          <thead>
            <tr className="text-sm text-soft">
              <th scope="col" className="py-2 text-left font-normal">Place</th>
              <th scope="col" className="px-3 text-left font-normal">Algorithm</th>
              <th scope="col" className={`${cell} font-normal`}>Steps</th>
              {columns.map(([name]) => <th key={name} scope="col" className={`${cell} font-normal`}>{name}</th>)}
            </tr>
          </thead>
          <tbody>
            {order.map(({ algorithm, trace }) => (
              <tr key={algorithm.id} className="border-t border-line">
                <td className="py-2 font-extrabold">{ordinal(places.get(algorithm.id))}</td>
                <th scope="row" className="px-3 text-left font-semibold">{algorithm.name}</th>
                <td className={`${cell} font-mono`}>{trace.finishAt.toLocaleString()}</td>
                {columns.map(([name, read]) => <td key={name} className={`${cell} font-mono`}>{read(trace)?.toLocaleString() ?? "None"}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

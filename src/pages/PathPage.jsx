import { Eraser, Flag, Grid3x3 } from "lucide-react";
import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { MAZES, makeMaze } from "../algorithms/mazes";
import { PATHFINDERS, PATHFINDER_BY_ID } from "../algorithms/pathfinding";
import { GridEditor } from "../components/GridEditor";
import { Transport } from "../components/Transport";
import { Button, Choices, CodePanel, Legend, Numbers, Page, ShareButton } from "../components/ui";
import { MUD, WALL, createGrid, decodeGrid, encodeGrid } from "../core/grid";
import { describePathStep, recordPath } from "../core/pathTrace";
import { newSeed } from "../core/random";
import { gridSize, readChoice } from "../core/settings";
import { usePlayer } from "../hooks/usePlayer";

const TOOLS = [{ id: WALL, name: "Draw walls" }, { id: MUD, name: "Draw mud" }];

export default function PathPage() {
  const [params] = useSearchParams();
  const [id, setId] = useState(() => readChoice(params, "search", PATHFINDERS, "astar"));
  const [tool, setTool] = useState(WALL);
  const [grid, setGrid] = useState(() => decodeGrid(params.get("grid") ?? "") ?? makeMaze("scattered", ...gridSize(), 12));
  const algorithm = PATHFINDER_BY_ID[id];
  const trace = useMemo(() => recordPath(PATHFINDER_BY_ID[id], grid), [id, grid]);
  const player = usePlayer(trace.length, { seconds: 10 });
  const { position, atEnd } = player;
  const status = describePathStep(trace, position);

  // After a finished search, keep showing the answer while the grid is edited. Otherwise start again.
  const refresh = () => (atEnd ? player.toEnd() : player.restart());
  const edit = (next) => {
    if (next === grid) return;
    setGrid(next);
    refresh();
  };
  const replace = (next) => {
    setGrid(next);
    player.restart();
  };

  return (
    <Page title="Pathfinding" intro="Draw walls and mud, drag the start and the finish, and watch the search look for a way through. Crossing mud costs five times as much as open ground.">
      <Choices label="Algorithm" options={PATHFINDERS} value={id} onChange={(next) => { setId(next); refresh(); }} />
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <Choices label="Drawing tool" options={TOOLS} value={tool} onChange={setTool} />
        <div className="flex flex-wrap gap-2">
          {MAZES.map((m) => <Button key={m.id} icon={Grid3x3} onClick={() => replace(makeMaze(m.id, ...gridSize(), newSeed()))}>{m.name}</Button>)}
          <Button icon={Eraser} onClick={() => replace(createGrid(...gridSize()))}>Clear</Button>
        </div>
      </div>
      <div className="overflow-hidden rounded-lg border border-line">
        <GridEditor trace={trace} position={position} tool={tool} onChange={edit} label={`${algorithm.name} search on a grid.`} />
      </div>
      <p aria-live={player.playing ? "off" : "polite"} className="min-h-6 font-medium">{status}</p>
      <Transport player={player} />
      <Legend colors={[["--frontier", "Found, not explored yet"], ["--visited", "Explored"], ["--route", "Route"], ["--mud", "Mud"], ["--wall", "Wall"]]} />
      <div className="grid items-start gap-5 grid-cols-1 md:grid-cols-2">
        <CodePanel algorithm={algorithm} line={position > trace.finishAt ? null : trace.steps[position - 1]?.line} />
        <div className="grid gap-5">
          <Numbers items={[["Cells explored", trace.visited[position]], ["Route length", atEnd ? trace.routeLength ?? "None" : "–"], ["Route cost", atEnd ? trace.routeCost ?? "None" : "–"]]} />
          <p className="text-soft"><span className="font-semibold text-ink">What it promises: </span>{algorithm.promise}.</p>
          <div className="flex flex-wrap gap-2">
            <Link to={`/race?kind=path&grid=${encodeGrid(grid)}`} className="inline-flex h-10 items-center gap-2 rounded-md bg-ink px-3 text-sm font-semibold text-paper hover:opacity-90"><Flag size={17} aria-hidden />Race all four on this grid</Link>
            <ShareButton path="/pathfinding" params={{ search: id, grid: encodeGrid(grid) }} />
          </div>
        </div>
      </div>
    </Page>
  );
}

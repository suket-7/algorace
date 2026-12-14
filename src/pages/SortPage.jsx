import { useMemo, useState } from "react";
import { useSearchParams } from "react-router";
import { SORTS, SORT_BY_ID } from "../algorithms/sorting";
import { ArrayControls } from "../components/ArrayControls";
import { SortCanvas } from "../components/SortCanvas";
import { Transport } from "../components/Transport";
import { Choices, CodePanel, Legend, Numbers, Page, ShareButton } from "../components/ui";
import { makeArray } from "../core/arrays";
import { arrayParams, readArrayOptions, readChoice } from "../core/settings";
import { describeSortStep, recordSort } from "../core/sortTrace";
import { usePlayer } from "../hooks/usePlayer";

export default function SortPage() {
  const [params] = useSearchParams();
  const [id, setId] = useState(() => readChoice(params, "sort", SORTS, "quick"));
  const [options, setOptions] = useState(() => readArrayOptions(params, 24));
  const algorithm = SORT_BY_ID[id];
  const trace = useMemo(() => recordSort(SORT_BY_ID[id], makeArray(options)), [id, options]);
  const player = usePlayer(trace.length, { seconds: 15 });
  const { position } = player;
  const status = describeSortStep(trace, position);

  return (
    <Page title="Sorting" intro="Follow one algorithm through the code. Pause whenever you like, and step backwards to see what just happened.">
      <Choices label="Algorithm" options={SORTS} value={id} onChange={(next) => { setId(next); player.restart(); }} />
      <div className="grid items-start gap-5 lg:grid-cols-[1fr_22rem]">
        <div className="grid min-w-0 grid-cols-1 gap-4">
          <div className="rounded-lg border border-line bg-card p-3 sm:p-4">
            <SortCanvas trace={trace} position={position} label={`${algorithm.name} on ${options.size} values. ${player.playing ? "" : status}`} className="h-64 sm:h-80" />
            <p aria-live={player.playing ? "off" : "polite"} className="mt-3 min-h-6 font-medium">{status}</p>
          </div>
          <Transport player={player} />
          <Legend colors={[["--compare", "Comparing"], ["--write", "Moving"], ["--done", "In its final place"], ["--bar", "Waiting"]]} />
          <ArrayControls options={options} onChange={(next) => { setOptions(next); player.restart(); }}>
            <ShareButton path="/sorting" params={{ sort: id, ...arrayParams(options) }} />
          </ArrayControls>
        </div>
        <div className="grid min-w-0 grid-cols-1 gap-4">
          <CodePanel algorithm={algorithm} line={player.atEnd ? null : trace.steps[position - 1]?.line} />
          <Numbers items={[["Comparisons", trace.comparisons[position]], ["Writes", trace.writes[position]]]} />
          <table className="w-full text-sm">
            <tbody>
              {[["Best case", algorithm.best], ["Average", algorithm.average], ["Worst case", algorithm.worst], ["Extra memory", algorithm.space], ["Keeps equal values in order", algorithm.stable ? "Yes" : "No"]].map(([name, value]) => (
                <tr key={name} className="border-t border-line"><th scope="row" className="py-1.5 text-left font-normal text-soft">{name}</th><td className="text-right font-mono">{value}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </Page>
  );
}

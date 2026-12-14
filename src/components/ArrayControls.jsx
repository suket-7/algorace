import { Shuffle } from "lucide-react";
import { PATTERNS, SIZE } from "../core/arrays";
import { newSeed } from "../core/random";
import { Button, Select, Slider } from "./ui";

export function ArrayControls({ options, onChange, children }) {
  const set = (change) => onChange({ ...options, ...change });
  return (
    <div className="flex flex-wrap items-end gap-x-5 gap-y-3">
      <Select label="Input" options={PATTERNS} value={options.pattern} onChange={(pattern) => set({ pattern })} />
      <Slider label="Values" shown={options.size} className="w-44" min={SIZE.min} max={SIZE.max} value={options.size} onChange={(e) => set({ size: Number(e.target.value) })} />
      <Button icon={Shuffle} onClick={() => set({ seed: newSeed() })} disabled={options.pattern === "reversed"}>New values</Button>
      {children}
    </div>
  );
}

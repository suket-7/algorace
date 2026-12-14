import { Check, Link2 } from "lucide-react";
import { useId, useState } from "react";

export function Page({ title, intro, children }) {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 pt-4 sm:px-6 sm:pt-6">
      <h1 className="text-3xl sm:text-4xl">{title}</h1>
      <p className="mt-2 max-w-2xl text-soft">{intro}</p>
      <div className="mt-6 grid grid-cols-1 gap-5">{children}</div>
    </div>
  );
}

/** A row of choices. With one value it works like radio buttons, with an array like checkboxes. */
export function Choices({ label, options, value, onChange, isDisabled }) {
  const many = Array.isArray(value);
  return (
    <div role={many ? "group" : "radiogroup"} aria-label={label} className="flex flex-wrap gap-2">
      {options.map((option) => {
        const on = many ? value.includes(option.id) : value === option.id;
        return (
          <button
            key={option.id} type="button" role={many ? "checkbox" : "radio"} aria-checked={on}
            disabled={isDisabled?.(option.id, on)} onClick={() => onChange(option.id)}
            className={`rounded-md border px-3 py-2 text-sm font-semibold disabled:opacity-45 ${on ? "border-ink bg-ink text-paper" : "border-line bg-card hover:border-ink"}`}
          >
            {option.name}
          </button>
        );
      })}
    </div>
  );
}

export function Select({ label, options, value, onChange }) {
  const id = useId();
  return (
    <div className="grid gap-1">
      <label htmlFor={id} className="text-sm text-soft">{label}</label>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className="h-10 rounded-md border border-line bg-card px-2 font-medium">
        {options.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
      </select>
    </div>
  );
}

export function Slider({ label, shown, className = "", ...input }) {
  const id = useId();
  return (
    <div className={`grid gap-1 ${className}`}>
      <label htmlFor={id} className="flex justify-between gap-3 text-sm text-soft">{label}<span className="font-mono text-ink">{shown}</span></label>
      <input id={id} type="range" {...input} />
    </div>
  );
}

export function Button({ icon: Icon, children, className = "", ...rest }) {
  return (
    <button type="button" className={`inline-flex h-10 items-center justify-center gap-2 rounded-md border border-line bg-card px-3 text-sm font-semibold hover:border-ink disabled:opacity-45 ${className}`} {...rest}>
      {Icon ? <Icon size={17} aria-hidden /> : null}{children}
    </button>
  );
}

/** Copies a link that opens exactly this setup. */
export function ShareButton({ path, params }) {
  const [state, setState] = useState("idle");
  const url = `${window.location.origin}${path}?${new URLSearchParams(params)}`;
  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setState("copied");
      setTimeout(() => setState("idle"), 2000);
    } catch {
      setState("manual"); // the browser refused, so show the link to copy by hand
    }
  }
  if (state === "manual") return <input readOnly autoFocus value={url} aria-label="Link to copy" onFocus={(e) => e.target.select()} className="h-10 w-60 rounded-md border border-line bg-card px-2 font-mono text-xs" />;
  return <Button icon={state === "copied" ? Check : Link2} onClick={copy}>{state === "copied" ? "Link copied" : "Copy link"}</Button>;
}

export function Numbers({ items }) {
  return (
    <dl className="flex flex-wrap gap-x-8 gap-y-2">
      {items.map(([name, value]) => (
        <div key={name}>
          <dt className="text-sm text-soft">{name}</dt>
          <dd className="font-mono text-xl font-semibold tabular-nums">{typeof value === "number" ? value.toLocaleString() : value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Colour key. `colors` is a list of [CSS variable, meaning]. */
export function Legend({ colors }) {
  return (
    <ul className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-soft">
      {colors.map(([name, meaning]) => (
        <li key={name} className="flex items-center gap-2"><span className="size-3 border border-black/20" style={{ background: `var(${name})` }} />{meaning}</li>
      ))}
    </ul>
  );
}

export function CodePanel({ algorithm, line }) {
  return (
    <div className="rounded-lg border border-line bg-card p-4">
      <h2 className="text-lg">{algorithm.name}</h2>
      <p className="mt-1 text-sm text-soft">{algorithm.idea}</p>
      <pre className="-mx-4 mt-3 overflow-x-auto font-mono text-[13px] leading-6" aria-label="Pseudocode">
        {algorithm.code.map((text, i) => (
          <div key={i} data-active={i === line || undefined} className={`min-h-6 w-max min-w-full border-l-4 px-3 ${i === line ? "border-clay bg-clay/15 font-semibold" : "border-transparent"}`}>{text}</div>
        ))}
      </pre>
    </div>
  );
}

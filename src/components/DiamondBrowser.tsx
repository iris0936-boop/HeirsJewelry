"use client";

import { useMemo, useState } from "react";
import {
  CLARITIES,
  COLORS,
  FINISH_GRADES,
  FLUORESCENCES,
  GIRDLES,
  LABS,
  ORIGINS,
  SHAPES,
  shapeFilterRules,
  type Clarity,
  type Color,
  type Cut,
  type Diamond,
  type FinishGrade,
  type Fluorescence,
  type Girdle,
  type Lab,
  type Origin,
  type Shape,
} from "@/data/diamond-types";
import { DiamondCard } from "./DiamondCard";
import { ShapeIcon } from "./ShapeIcon";

type SortKey = "price-asc" | "price-desc" | "carat-asc" | "carat-desc";

/** Slider filters with fixed bounds (same scales Rare Carat uses, trimmed to realistic values). */
type FixedRangeKey = "table" | "depth" | "lwRatio" | "crownAngle" | "pavilionAngle" | "length" | "width" | "height";
type RangeKey = FixedRangeKey | "carat" | "price" | "pricePerCarat";

interface RangeDef {
  title: string;
  min: number;
  max: number;
  step: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
}

const FIXED_RANGES: Record<FixedRangeKey, RangeDef> = {
  table: { title: "Table %", min: 50, max: 80, step: 0.5, suffix: "%", decimals: 1 },
  depth: { title: "Depth %", min: 55, max: 80, step: 0.5, suffix: "%", decimals: 1 },
  lwRatio: { title: "L/W ratio", min: 1, max: 2.75, step: 0.01, decimals: 2 },
  crownAngle: { title: "Crown angle", min: 23, max: 40, step: 0.1, suffix: "°", decimals: 1 },
  pavilionAngle: { title: "Pavilion angle", min: 38, max: 43, step: 0.1, suffix: "°", decimals: 1 },
  length: { title: "Length", min: 3, max: 20, step: 0.1, suffix: "mm", decimals: 1 },
  width: { title: "Width", min: 3, max: 20, step: 0.1, suffix: "mm", decimals: 1 },
  height: { title: "Height", min: 2, max: 12, step: 0.1, suffix: "mm", decimals: 1 },
};

const ORIGIN_LABEL: Record<Origin | "All", string> = { All: "All", Natural: "Natural", "Lab Grown": "Lab-grown" };

function rangeValue(d: Diamond, key: RangeKey): number | undefined {
  if (key === "pricePerCarat") return d.carat ? d.price / d.carat : undefined;
  return d[key];
}

function toggle<T>(list: T[], item: T): T[] {
  return list.includes(item) ? list.filter((x) => x !== item) : [...list, item];
}

/** Rounded min/max of a field across the inventory, or undefined when no stone has it. */
function bounds(values: (number | undefined)[], unit: number): [number, number] | undefined {
  const v = values.filter((x): x is number => x !== undefined);
  if (v.length === 0) return undefined;
  return [Math.floor(Math.min(...v) / unit) * unit, Math.ceil(Math.max(...v) / unit) * unit];
}

export function DiamondBrowser({
  diamonds,
  initialShapes = [],
  cardQuery = "",
}: {
  diamonds: Diamond[];
  initialShapes?: Shape[];
  /** Appended to each card link, e.g. "?setting=pave-halo&metal=Platinum" while building a ring. */
  cardQuery?: string;
}) {
  // Carat, price and price-per-carat bounds come from the inventory; the rest use fixed scales.
  const rangeDefs = useMemo(() => {
    const defs: Partial<Record<RangeKey, RangeDef>> = { ...FIXED_RANGES };
    const carat = bounds(diamonds.map((d) => d.carat), 0.1);
    if (carat && carat[1] > 0) defs.carat = { title: "Carat", min: carat[0], max: carat[1], step: 0.01, suffix: "ct", decimals: 2 };
    const price = bounds(diamonds.map((d) => d.price), 500);
    if (price && price[1] > 0) defs.price = { title: "Price", min: price[0], max: price[1], step: 500, prefix: "$" };
    const ppc = bounds(diamonds.map((d) => rangeValue(d, "pricePerCarat")), 100);
    if (ppc && ppc[1] > 0) defs.pricePerCarat = { title: "Price per carat", min: ppc[0], max: ppc[1], step: 100, prefix: "$" };
    return defs;
  }, [diamonds]);

  const fullRanges = useMemo(
    () =>
      Object.fromEntries(
        Object.entries(rangeDefs).map(([k, def]) => [k, [def!.min, def!.max]]),
      ) as Partial<Record<RangeKey, [number, number]>>,
    [rangeDefs],
  );

  const [shapes, setShapes] = useState<Shape[]>(initialShapes);
  const [origin, setOrigin] = useState<Origin | "All">("All");
  const [colors, setColors] = useState<Color[]>([]);
  const [clarities, setClarities] = useState<Clarity[]>([]);
  const [cuts, setCuts] = useState<Cut[]>([]);
  const [labs, setLabs] = useState<Lab[]>([]);
  const [polish, setPolish] = useState<FinishGrade[]>([]);
  const [symmetry, setSymmetry] = useState<FinishGrade[]>([]);
  const [fluorescence, setFluorescence] = useState<Fluorescence[]>([]);
  const [girdles, setGirdles] = useState<Girdle[]>([]);
  const [ranges, setRanges] = useState(fullRanges);
  const [sort, setSort] = useState<SortKey>("price-asc");
  const [showFilters, setShowFilters] = useState(false); // small screens only
  const [showMore, setShowMore] = useState(false);

  const rules = shapeFilterRules(shapes);
  const onlyRound = shapes.length === 1 && shapes[0] === "Round";
  // Filters that don't apply to the chosen shape are hidden and ignored (selections are kept for later).
  const activeCuts = cuts.filter((c) => rules.cuts.includes(c));
  const rangeApplies = (key: RangeKey) =>
    rangeDefs[key] !== undefined && (rules.angles || (key !== "crownAngle" && key !== "pavilionAngle"));

  const setRange = (key: RangeKey) => (lo: number, hi: number) => setRanges((r) => ({ ...r, [key]: [lo, hi] }));

  const results = useMemo(() => {
    // A stone missing a field still shows until the shopper filters on that field.
    const matches = <T,>(selected: T[], value: T | undefined) =>
      selected.length === 0 || (value !== undefined && selected.includes(value));
    const narrowed = (Object.keys(rangeDefs) as RangeKey[]).filter((key) => {
      const def = rangeDefs[key]!;
      const [lo, hi] = ranges[key] ?? [def.min, def.max];
      return rangeApplies(key) && (lo > def.min || hi < def.max);
    });

    const list = diamonds.filter(
      (d) =>
        (origin === "All" || d.origin === origin) &&
        matches(shapes, d.shape) &&
        matches(colors, d.color) &&
        matches(clarities, d.clarity) &&
        matches(activeCuts, d.cut) &&
        matches(labs, d.lab) &&
        matches(polish, d.polish) &&
        matches(symmetry, d.symmetry) &&
        matches(fluorescence, d.fluorescence) &&
        (girdles.length === 0 || (d.girdle?.some((g) => girdles.includes(g)) ?? false)) &&
        narrowed.every((key) => {
          const v = rangeValue(d, key);
          const [lo, hi] = ranges[key]!;
          // Small tolerance so e.g. 61.8% isn't dropped by floating-point rounding at the edge.
          return v !== undefined && v >= lo - 1e-9 && v <= hi + 1e-9;
        }),
    );
    // Unknown carat sorts last in both directions.
    const byCarat = (dir: 1 | -1) => (a: Diamond, b: Diamond) => {
      if (a.carat === undefined) return b.carat === undefined ? 0 : 1;
      if (b.carat === undefined) return -1;
      return (a.carat - b.carat) * dir;
    };
    const by: Record<SortKey, (a: Diamond, b: Diamond) => number> = {
      "price-asc": (a, b) => a.price - b.price,
      "price-desc": (a, b) => b.price - a.price,
      "carat-asc": byCarat(1),
      "carat-desc": byCarat(-1),
    };
    return list.sort(by[sort]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [diamonds, origin, shapes, colors, clarities, cuts, labs, polish, symmetry, fluorescence, girdles, ranges, rangeDefs, sort]);

  /** Clears every filter except the chosen shape. */
  const reset = () => {
    setOrigin("All");
    setColors([]);
    setClarities([]);
    setCuts([]);
    setLabs([]);
    setPolish([]);
    setSymmetry([]);
    setFluorescence([]);
    setGirdles([]);
    setRanges(fullRanges);
  };

  const range = (key: RangeKey) => {
    const def = rangeDefs[key];
    if (!def || !rangeApplies(key)) return null;
    const [lo, hi] = ranges[key] ?? [def.min, def.max];
    return <RangeSection key={key} {...def} lo={lo} hi={hi} onChange={setRange(key)} />;
  };

  const shapeBoxTitle = shapes.length === 1 ? `${shapes[0]} filters` : "Proportion filters";
  const resultsTitle = shapes.length === 1 ? `${shapes[0]} diamonds` : shapes.length > 1 ? "Your shapes" : "All diamonds";
  const originNote = origin === "All" ? "Natural & lab-grown" : ORIGIN_LABEL[origin];

  return (
    <div>
      {/* Shape picker (from the Figma "Diamond shape" panel) */}
      <section className="border border-line bg-paper px-5 py-[22px] sm:px-6">
        <div className="flex items-start justify-between gap-4">
          <h2 className="text-[11px] font-medium uppercase tracking-[0.15em] text-ink">Diamond shape</h2>
          <p className="text-right text-xs font-medium text-gold">
            {shapes.length === 0 ? "All shapes" : `Selected: ${shapes.join(", ")}`}
          </p>
        </div>
        <div className="mt-[18px] grid grid-cols-5 gap-2 sm:gap-3 lg:grid-cols-10">
          {SHAPES.map((s) => {
            const on = shapes.includes(s);
            return (
              <button
                key={s}
                onClick={() => setShapes(toggle(shapes, s))}
                aria-pressed={on}
                className={`flex flex-col items-center justify-center gap-1.5 border px-1 py-2.5 text-[11px] text-ink transition sm:text-xs ${
                  on ? "border-gold bg-selected font-medium" : "border-line bg-chip hover:border-gold"
                }`}
              >
                <ShapeIcon shape={s} className="h-9 w-9 text-gold sm:h-11 sm:w-11" />
                {s}
              </button>
            );
          })}
        </div>
      </section>

      <div className="mt-8 grid gap-8 lg:grid-cols-[290px_1fr]">
        {/* Filters */}
        <aside className="lg:sticky lg:top-24 lg:max-h-[calc(100vh-7rem)] lg:self-start lg:overflow-y-auto lg:pr-2">
          <div className="flex items-center justify-between">
            <h2 className="text-[11px] font-medium uppercase tracking-[0.15em] text-ink">Filters</h2>
            <div className="flex items-center gap-4">
              <button onClick={reset} className="text-xs text-gold hover:text-ink">
                Clear filters
              </button>
              <button
                onClick={() => setShowFilters((v) => !v)}
                className="border border-line bg-paper px-3 py-1.5 text-xs text-ink lg:hidden"
              >
                {showFilters ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          <div className={`mt-6 space-y-7 ${showFilters ? "" : "hidden lg:block"}`}>
            <Section title="Diamond type">
              <div className="flex gap-1.5">
                {(["All", ...ORIGINS] as const).map((o) => (
                  <button
                    key={o}
                    onClick={() => setOrigin(o)}
                    aria-pressed={origin === o}
                    className={`px-3.5 py-2 text-xs transition ${
                      origin === o ? "bg-olive font-medium text-paper" : "border border-line bg-paper text-ink hover:border-gold"
                    }`}
                  >
                    {ORIGIN_LABEL[o]}
                  </button>
                ))}
              </div>
            </Section>

            {range("carat")}
            {range("price")}

            <ChipSection title="Color" options={COLORS} selected={colors} onToggle={(v) => setColors(toggle(colors, v))} />
            <ChipSection
              title="Clarity"
              options={CLARITIES}
              selected={clarities}
              onToggle={(v) => setClarities(toggle(clarities, v))}
            />
            <ChipSection
              title="Cut"
              options={rules.cuts}
              selected={activeCuts}
              onToggle={(v) => setCuts(toggle(cuts, v))}
            />
            <ChipSection title="Certification" options={LABS} selected={labs} onToggle={(v) => setLabs(toggle(labs, v))} />

            {/* Shape-specific filters */}
            <div className="space-y-6 bg-tint px-4 py-4">
              <div className="flex items-baseline justify-between gap-3">
                <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-gold">{shapeBoxTitle}</p>
                {!onlyRound && <p className="text-[10px] text-taupe">Length ÷ width</p>}
              </div>
              {onlyRound ? (
                <>
                  {range("crownAngle")}
                  {range("pavilionAngle")}
                  {range("table")}
                  {range("depth")}
                </>
              ) : (
                <>
                  {range("lwRatio")}
                  {range("table")}
                  {range("depth")}
                  {range("crownAngle")}
                  {range("pavilionAngle")}
                </>
              )}
            </div>

            <div>
              <button
                onClick={() => setShowMore((v) => !v)}
                aria-expanded={showMore}
                className="flex w-full items-center justify-between border-t border-line pt-5 text-[11px] font-medium uppercase tracking-[0.15em] text-ink"
              >
                Advanced filters
                <span className="text-gold">{showMore ? "−" : "+"}</span>
              </button>
              {showMore && (
                <div className="mt-6 space-y-7">
                  <ChipSection
                    title="Polish"
                    options={FINISH_GRADES}
                    selected={polish}
                    onToggle={(v) => setPolish(toggle(polish, v))}
                  />
                  <ChipSection
                    title="Symmetry"
                    options={FINISH_GRADES}
                    selected={symmetry}
                    onToggle={(v) => setSymmetry(toggle(symmetry, v))}
                  />
                  <ChipSection
                    title="Fluorescence"
                    options={FLUORESCENCES}
                    selected={fluorescence}
                    onToggle={(v) => setFluorescence(toggle(fluorescence, v))}
                  />
                  {onlyRound && range("lwRatio")}
                  {range("length")}
                  {range("width")}
                  {range("height")}
                  <ChipSection
                    title="Girdle thickness"
                    options={GIRDLES}
                    selected={girdles}
                    onToggle={(v) => setGirdles(toggle(girdles, v))}
                  />
                  {range("pricePerCarat")}
                </div>
              )}
            </div>
          </div>
        </aside>

        {/* Results */}
        <section>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-col gap-1">
              <h2 className="font-display text-[38px] leading-[1.05] text-ink">{resultsTitle}</h2>
              <p className="text-xs text-taupe">
                {results.length} match{results.length === 1 ? "" : "es"} · {originNote}
              </p>
            </div>
            <label className="flex items-center gap-2 border border-line bg-paper px-3.5 py-2 text-xs font-medium text-ink">
              Sort:
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as SortKey)}
                className="bg-transparent text-xs font-medium outline-none"
              >
                <option value="price-asc">Price: low to high</option>
                <option value="price-desc">Price: high to low</option>
                <option value="carat-asc">Carat: low to high</option>
                <option value="carat-desc">Carat: high to low</option>
              </select>
            </label>
          </div>

          {results.length === 0 ? (
            <div className="border border-dashed border-line bg-paper p-16 text-center text-sm text-taupe">
              No diamonds match those filters.{" "}
              <button onClick={reset} className="text-gold underline underline-offset-2">
                Clear filters
              </button>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {results.map((d) => (
                <DiamondCard key={d.sku} diamond={d} query={cardQuery} />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="mb-2.5 text-[11px] font-medium text-ink">{title}</h3>
      {children}
    </div>
  );
}

function ChipSection<T extends string>({
  title,
  options,
  selected,
  onToggle,
}: {
  title: string;
  options: readonly T[];
  selected: T[];
  onToggle: (v: T) => void;
}) {
  return (
    <Section title={title}>
      <div className="flex flex-wrap gap-1.5">
        {options.map((o) => {
          const on = selected.includes(o);
          return (
            <button
              key={o}
              onClick={() => onToggle(o)}
              aria-pressed={on}
              className={`px-2.5 py-1.5 text-xs transition ${
                on ? "bg-olive text-paper" : "border border-line bg-paper text-ink hover:border-gold"
              }`}
            >
              {o}
            </button>
          );
        })}
      </div>
    </Section>
  );
}

/** One slider track with two handles, plus editable Min / Max boxes. */
function RangeSection({
  title,
  min,
  max,
  step,
  lo,
  hi,
  onChange,
  prefix = "",
  suffix = "",
  decimals = 0,
}: RangeDef & {
  lo: number;
  hi: number;
  onChange: (lo: number, hi: number) => void;
}) {
  const span = max - min || 1;
  const left = ((lo - min) / span) * 100;
  const right = ((hi - min) / span) * 100;

  return (
    <Section title={title}>
      <div className="dual-range">
        {/* Track and the highlighted segment between the two handles */}
        <div className="absolute inset-x-0 top-1/2 h-0.5 -translate-y-1/2 bg-line" />
        <div
          className="absolute top-1/2 h-0.5 -translate-y-1/2 bg-gold"
          style={{ left: `${left}%`, width: `${right - left}%` }}
        />
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={lo}
          onChange={(e) => onChange(Math.min(Number(e.target.value), hi), hi)}
          aria-label={`${title} minimum slider`}
          // Keep the low handle on top when both are pushed to the right edge, so it can still be dragged.
          style={{ zIndex: lo >= max - step ? 2 : 1 }}
        />
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={hi}
          onChange={(e) => onChange(lo, Math.max(Number(e.target.value), lo))}
          aria-label={`${title} maximum slider`}
        />
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2">
        <NumberBox
          label="Min"
          ariaLabel={`${title} minimum`}
          value={lo}
          prefix={prefix}
          suffix={suffix}
          decimals={decimals}
          onCommit={(v) => onChange(Math.min(Math.max(v, min), hi), hi)}
        />
        <NumberBox
          label="Max"
          ariaLabel={`${title} maximum`}
          value={hi}
          prefix={prefix}
          suffix={suffix}
          decimals={decimals}
          onCommit={(v) => onChange(lo, Math.max(Math.min(v, max), lo))}
        />
      </div>
    </Section>
  );
}

/** Text box that lets the shopper type freely and applies the value on Enter or when they leave the box. */
function NumberBox({
  label,
  ariaLabel,
  value,
  prefix,
  suffix,
  decimals,
  onCommit,
}: {
  label: string;
  ariaLabel: string;
  value: number;
  prefix: string;
  suffix: string;
  decimals: number;
  onCommit: (v: number) => void;
}) {
  const shown = value.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
  const [draft, setDraft] = useState<string | null>(null);

  const commit = () => {
    if (draft === null) return;
    const n = Number(draft.replace(/[$,%°\s]|mm|ct/g, ""));
    if (Number.isFinite(n) && draft.trim() !== "") onCommit(n);
    setDraft(null);
  };

  return (
    <label className="block">
      <span className="text-[10px] uppercase tracking-wider text-taupe">{label}</span>
      <span className="mt-1 flex items-center border border-line bg-paper px-2 py-1.5 text-xs focus-within:border-ink">
        {prefix && <span className="text-taupe">{prefix}</span>}
        <input
          inputMode="decimal"
          value={draft ?? shown}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => e.key === "Enter" && commit()}
          className="w-full min-w-0 bg-transparent text-ink outline-none"
          aria-label={ariaLabel}
        />
        {suffix && <span className="text-taupe">{suffix}</span>}
      </span>
    </label>
  );
}

"use client";

import type { QAOAResult } from "@/lib/api";
import DataTable from "./DataTable";
import { MITIGATION_LABELS } from "./NoiseLadderChart";

const MAX_ROWS = 16;
const TICKS = 5;
// Above this share of the max the cell is dark (light in dark mode), so its text flips colour.
const FLIP_AT = 0.6;

// One purple ramp, kept clear of the partition blue/green and the optimal orange.
// Light mode runs pale -> dark; dark mode runs near-background -> bright, so low values recede on both.
const RAMP_VARS =
  "[--heat-lo:oklch(0.97_0.02_300)] [--heat-hi:oklch(0.38_0.16_300)] " +
  "dark:[--heat-lo:oklch(0.26_0.04_300)] dark:[--heat-hi:oklch(0.86_0.1_300)]";

function heat(t: number): string {
  return `color-mix(in oklch, var(--heat-hi) ${(t * 100).toFixed(1)}%, var(--heat-lo))`;
}

// Qiskit convention: qubit 0 is on the right of the bitstring
function getPartition(bitstring: string, nodeIndex: number): 0 | 1 {
  return bitstring[bitstring.length - 1 - nodeIndex] === "1" ? 1 : 0;
}

const pct = (p: number) => `${(p * 100).toFixed(1)}%`;

interface Stage {
  label: string;
  probs: Record<string, number>;
  /** Set for ZNE entries: their probabilities are the s = 1 run, identical to this column. */
  sameAs?: string;
}

function stagesOf(qaoa: QAOAResult): Stage[] {
  const noise = qaoa.noise;
  if (!noise) return [{ label: "Ideal", probs: qaoa.probabilities }];
  return [
    { label: "Ideal", probs: noise.ideal.probabilities },
    { label: "Noisy", probs: noise.noisy.probabilities },
    ...noise.mitigated.map((m) => ({
      label: MITIGATION_LABELS[m.name] ?? m.name,
      probs: m.probabilities,
      sameAs: m.zne ? (m.name === "readout+zne" ? "Readout" : "Noisy") : undefined,
    })),
  ];
}

interface Props {
  qaoa: QAOAResult;
}

export default function PartitionHeatmap({ qaoa }: Props) {
  const { optimal_bitstrings } = qaoa;
  const stages = stagesOf(qaoa);
  const lead = stages[0].probs;
  const n = optimal_bitstrings[0]?.length ?? Object.keys(lead)[0]?.length ?? 0;
  if (n === 0) return null;

  const optimalSet = new Set(optimal_bitstrings);
  const rows = Object.keys(lead)
    .sort((a, b) => lead[b] - lead[a])
    .slice(0, MAX_ROWS);
  // One scale for every cell, so the same colour means the same probability in any column.
  const maxProb = Math.max(...stages.flatMap((s) => rows.map((bs) => s.probs[bs] ?? 0)), 1e-9);
  const k = stages.length;
  const R = rows.length;
  const stageCol = (j: number) => 4 + j; // grid columns: 1 axis title, 2 state, 3 partition, 4.. stages, last colour bar
  const barCol = 4 + k;
  const zneStages = stages.filter((s) => s.sameAs);

  return (
    <div className={`w-full ${RAMP_VARS}`}>
      <div className="overflow-x-auto pb-1">
        <div
          role="table"
          aria-label="Probability of each state at each stage"
          className="grid w-full items-center text-xs"
          style={{ gridTemplateColumns: `auto auto auto repeat(${k}, minmax(3.5rem, 1fr)) auto` }}
        >
          {/* Axis titles */}
          <div
            aria-hidden
            className="text-center font-semibold text-muted-foreground pb-1"
            style={{ gridRow: 1, gridColumn: `${stageCol(0)} / span ${k}` }}
          >
            Stage
          </div>
          <div
            aria-hidden
            className="self-stretch flex items-center justify-center pr-2 font-semibold text-muted-foreground"
            style={{ gridRow: `3 / span ${R}`, gridColumn: 1 }}
          >
            <span className="[writing-mode:vertical-rl] rotate-180">State</span>
          </div>

          {/* Column labels */}
          <div role="row" className="contents">
            <div role="columnheader" className="sr-only" style={{ gridRow: 2, gridColumn: 2 }}>
              State
            </div>
            <div
              role="columnheader"
              aria-label="Partition of each node"
              className="flex gap-0.5 px-2 pb-1 font-mono text-[10px] text-muted-foreground"
              style={{ gridRow: 2, gridColumn: 3 }}
            >
              {Array.from({ length: n }, (_, i) => (
                <span key={i} className="w-3.5 text-center">
                  n{i}
                </span>
              ))}
            </div>
            {stages.map((s, j) => (
              <div
                key={s.label}
                role="columnheader"
                className="px-1 pb-1 text-center font-medium text-foreground whitespace-nowrap"
                style={{ gridRow: 2, gridColumn: stageCol(j) }}
              >
                {s.label}
                {s.sameAs && <sup aria-hidden>†</sup>}
              </div>
            ))}
          </div>

          {/* Rows */}
          {rows.map((bitstring, r) => {
            const isOptimal = optimalSet.has(bitstring);
            const ones = Array.from({ length: n }, (_, i) => i).filter((i) => getPartition(bitstring, i) === 1);
            return (
              <div key={bitstring} role="row" className="contents">
                <div
                  role="rowheader"
                  className={`h-7 flex items-center justify-end gap-1 pr-2 font-mono text-[11px] whitespace-nowrap ${
                    isOptimal ? "font-semibold text-foreground" : "text-muted-foreground"
                  }`}
                  style={{ gridRow: 3 + r, gridColumn: 2 }}
                >
                  {isOptimal && (
                    <span className="text-orange-500 text-[10px]" aria-label="optimal">
                      ★
                    </span>
                  )}
                  {bitstring}
                </div>
                <div
                  role="cell"
                  aria-label={`partition 1: ${ones.length ? ones.map((i) => `n${i}`).join(", ") : "none"}`}
                  className="h-7 flex items-center gap-0.5 px-2"
                  style={{ gridRow: 3 + r, gridColumn: 3 }}
                >
                  {Array.from({ length: n }, (_, i) => {
                    const part = getPartition(bitstring, i);
                    return (
                      <span
                        key={i}
                        aria-hidden
                        className="inline-block w-3.5 h-3.5 rounded-[3px]"
                        style={{ backgroundColor: part === 1 ? "#00b894" : "#257de0" }}
                        title={`Node ${i} → partition ${part}`}
                      />
                    );
                  })}
                </div>
                {stages.map((s, j) => {
                  const p = s.probs[bitstring] ?? 0;
                  const t = p / maxProb;
                  return (
                    <div
                      key={s.label}
                      role="cell"
                      aria-label={`${bitstring}, ${s.label}, ${pct(p)}`}
                      title={`${bitstring} · ${s.label}: ${p.toFixed(4)}`}
                      className={`h-7 flex items-center justify-center tabular-nums text-[11px] ${
                        t > FLIP_AT ? "text-white dark:text-neutral-950" : "text-neutral-950 dark:text-white"
                      }`}
                      style={{ gridRow: 3 + r, gridColumn: stageCol(j), backgroundColor: heat(t) }}
                    >
                      {pct(p)}
                    </div>
                  );
                })}
              </div>
            );
          })}

          {/* Colour bar: 0% at the bottom, the max shown at the top */}
          <div
            aria-hidden
            className="self-stretch flex gap-1.5 pl-3"
            style={{ gridRow: `3 / span ${R}`, gridColumn: barCol }}
          >
            <div
              className="w-3 border border-border"
              style={{ background: "linear-gradient(to top in oklch, var(--heat-lo), var(--heat-hi))" }}
            />
            <div className="relative w-10 text-[10px] tabular-nums text-muted-foreground">
              {Array.from({ length: TICKS }, (_, i) => i / (TICKS - 1)).map((f) => (
                <span
                  key={f}
                  className="absolute left-0 flex items-center gap-1 translate-y-1/2"
                  style={{ bottom: `${f * 100}%` }}
                >
                  <span className="inline-block w-1 border-t border-muted-foreground" />
                  {pct(f * maxProb)}
                </span>
              ))}
            </div>
            <div className="flex items-center text-muted-foreground font-semibold">
              <span className="[writing-mode:vertical-rl]">Probability</span>
            </div>
          </div>
        </div>
      </div>

      {zneStages.length > 0 && (
        <p className="mt-2 text-xs text-muted-foreground">
          † ZNE extrapolates a single expected cut, not a distribution. These columns show the unfolded (s = 1) run:{" "}
          {zneStages.map((s) => `${s.label} = ${s.sameAs}`).join(", ")}.
        </p>
      )}

      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-foreground border-t border-border pt-2">
        <span className="flex items-center gap-1.5">
          <span className="inline-block w-3.5 h-3.5 rounded-[3px] bg-[#257de0]" />
          Partition 0
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block w-3.5 h-3.5 rounded-[3px] bg-[#00b894]" />
          Partition 1
        </span>
        <span className="flex items-center gap-1.5">
          <span className="text-orange-500">★</span>
          Optimal (max-cut)
        </span>
        <span className="ml-auto italic opacity-70">Top {R} states by ideal probability · one scale for all cells</span>
      </div>

      <DataTable
        caption="Probability of each state by stage"
        columns={["Bitstring", "Optimal", ...stages.map((s) => s.label)]}
        rows={rows.map((bs) => [
          bs,
          optimalSet.has(bs) ? "yes" : "",
          ...stages.map((s) => (s.probs[bs] ?? 0).toFixed(4)),
        ])}
      />
    </div>
  );
}

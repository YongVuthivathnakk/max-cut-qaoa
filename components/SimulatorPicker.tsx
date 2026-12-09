"use client";

import type { NoiseConfig, SolveRequest } from "@/lib/api";

export type CircuitSimulator = SolveRequest["simulator"];
export type NoiseSimulator = NoiseConfig["simulator"];

export const SIMULATOR_LABELS: Record<CircuitSimulator | NoiseSimulator, string> = {
  numpy: "NumPy",
  pennylane: "PennyLane",
  qiskit_aer: "Qiskit Aer",
};

interface Option<T extends string> {
  value: T;
  hint: string;
}

export const CIRCUIT_OPTIONS: Option<CircuitSimulator>[] = [
  { value: "numpy", hint: "Hand-written statevector math (fastest)" },
  { value: "pennylane", hint: "PennyLane circuit on lightning.qubit" },
];

export const NOISE_OPTIONS: Option<NoiseSimulator>[] = [
  { value: "numpy", hint: "Hand-written density-matrix math" },
  { value: "qiskit_aer", hint: "Qiskit circuit on AerSimulator with an Aer noise model" },
];

/** Segmented buttons for choosing a simulator; the hint under them describes the selected one. */
export default function SimulatorPicker<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: Option<T>[];
  onChange: (v: T) => void;
}) {
  const selected = options.find((o) => o.value === value) ?? options[0];
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-sm font-medium">{label}</span>
      <div className="flex gap-2" role="group" aria-label={label}>
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            aria-pressed={o.value === value}
            onClick={() => onChange(o.value)}
            className={`rounded-md border px-3 py-1 text-xs transition-colors ${
              o.value === value ? "border-primary bg-primary text-primary-foreground" : "border-border hover:bg-muted"
            }`}
          >
            {SIMULATOR_LABELS[o.value as CircuitSimulator | NoiseSimulator] ?? o.value}
          </button>
        ))}
      </div>
      <p className="text-xs text-muted-foreground">{selected.hint}. Same circuit and results, different simulator.</p>
    </div>
  );
}

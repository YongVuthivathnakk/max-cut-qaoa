# max-cut-qaoa (frontend)

Next.js 16 app that runs QAOA on Max-Cut through the backend and compares it head-to-head with Goemans-Williamson,
with optional toy-noise simulation and error mitigation.

## Run

```bash
bun install
bun dev            # http://localhost:3000, expects the backend on http://localhost:8000
```

`NEXT_PUBLIC_API_URL` in `.env.local` points at the backend.

## API types

All request/response types come from `lib/openapi.d.ts`, generated from the backend schema:

```bash
bun run gen:api    # backend must be running
```

Do not edit `lib/openapi.d.ts` by hand. `lib/api.ts` only re-exports those types and holds the fetch wrappers.

## Pages

- `/` (`components/pages/AppShell.tsx`): pick a preset graph (K4, 4-cycle, paper 5-node graph), set QAOA depth,
  restarts and seed, optionally enable noise (presets, shots, mitigation, objective), then Solve.
- `/results` (`components/pages/ResultsClient.tsx`): QAOA vs Goemans-Williamson, the partition each method found,
  and with noise a ratio ladder (ideal / noisy / mitigated), probability overlay, ZNE fit, gate counts and an
  on-demand sweep over depth or error rate.

Results are passed between pages through `sessionStorage` (`lib/session-keys.ts`), so they live only in the
current tab. Charts are plain SVG (no chart library) and each has a "Show data table" text version.

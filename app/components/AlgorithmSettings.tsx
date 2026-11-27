'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'

const ALL_ALGORITHMS = [
  { key: 'qaoa', label: 'QAOA' },
  { key: 'brute_force', label: 'Brute Force' },
  { key: 'greedy', label: 'Greedy' },
  { key: 'local_search', label: 'Local Search' },
  { key: 'random_sampling', label: 'Random Sampling' },
  { key: 'goemans_williamson', label: 'Goemans-Williamson' },
]

interface Props {
  p: number
  setP: (v: number) => void
  restarts: number
  setRestarts: (v: number) => void
  seed: number
  setSeed: (v: number) => void
  algorithms: string[]
  setAlgorithms: (v: string[]) => void
  onSolve: () => void
  loading: boolean
  nodeCount: number
  onReset: () => void
  onLoadK4: () => void
}

export default function AlgorithmSettings({
  p, setP,
  restarts, setRestarts,
  seed, setSeed,
  algorithms, setAlgorithms,
  onSolve, loading, nodeCount,
  onReset, onLoadK4,
}: Props) {
  const canSolve = !loading && nodeCount >= 2 && algorithms.length > 0

  function toggleAlgorithm(key: string) {
    setAlgorithms(
      algorithms.includes(key)
        ? algorithms.filter(a => a !== key)
        : [...algorithms, key]
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Settings</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-5">
        {/* QAOA parameters */}
        <div className="grid grid-cols-3 gap-3">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="param-p">Layers (p)</Label>
            <Input
              id="param-p"
              type="number"
              min={1}
              max={5}
              value={p}
              onChange={e => setP(Math.max(1, Math.min(5, parseInt(e.target.value) || 1)))}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="param-restarts">Restarts</Label>
            <Input
              id="param-restarts"
              type="number"
              min={1}
              max={100}
              value={restarts}
              onChange={e => setRestarts(Math.max(1, Math.min(100, parseInt(e.target.value) || 1)))}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="param-seed">Seed</Label>
            <Input
              id="param-seed"
              type="number"
              value={seed}
              onChange={e => setSeed(parseInt(e.target.value) || 0)}
            />
          </div>
        </div>

        {/* Algorithm selection */}
        <div>
          <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide block mb-2">
            Algorithms
          </span>
          <div className="grid grid-cols-2 gap-2">
            {ALL_ALGORITHMS.map(({ key, label }) => (
              <label
                key={key}
                className="flex items-center gap-2 cursor-pointer select-none"
              >
                <Checkbox
                  checked={algorithms.includes(key)}
                  onCheckedChange={() => toggleAlgorithm(key)}
                />
                <span className="text-sm text-foreground">
                  {label}
                </span>
              </label>
            ))}
          </div>
          {algorithms.length === 0 && (
            <p className="text-xs text-destructive mt-1">Select at least one algorithm</p>
          )}
        </div>

        {/* Action buttons */}
        <div className="flex flex-col gap-2">
          <Button
            onClick={onSolve}
            disabled={!canSolve}
            variant="default"
            className="w-full"
          >
            {loading ? (
              <>
                <svg className="animate-spin w-4 h-4 mr-2" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                </svg>
                Solving...
              </>
            ) : (
              'Solve'
            )}
          </Button>

          {nodeCount < 2 && !loading && (
            <p className="text-xs text-muted-foreground text-center">
              Need at least 2 nodes
            </p>
          )}

          <div className="flex gap-2">
            <Button
              onClick={onReset}
              variant="ghost"
              className="flex-1 text-destructive hover:text-destructive"
            >
              Reset Graph
            </Button>
            <Button
              onClick={onLoadK4}
              variant="outline"
              className="flex-1"
            >
              Load K4
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

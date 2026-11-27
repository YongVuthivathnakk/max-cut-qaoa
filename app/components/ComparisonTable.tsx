'use client'

import type { SolveResponse } from '@/lib/api'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'

interface Props {
  result: SolveResponse
}

function formatAlgorithmName(name: string): string {
  const names: Record<string, string> = {
    qaoa: 'QAOA',
    brute_force: 'Brute Force',
    greedy: 'Greedy',
    local_search: 'Local Search',
    random_sampling: 'Random Sampling',
    goemans_williamson: 'Goemans-Williamson',
  }
  return names[name] ?? name.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())
}

function ratioBadgeVariant(ratio: number): 'default' | 'secondary' | 'destructive' | 'outline' {
  if (ratio >= 0.95) return 'default'
  if (ratio >= 0.80) return 'secondary'
  return 'destructive'
}

export default function ComparisonTable({ result }: Props) {
  const { graph, qaoa, classical } = result

  // Collect all rows with their ratio to find the max
  type Row = {
    key: string
    method: string
    cut: string
    ratio: number
    ratioStr: string
    evaluations: number
    timeStr: string
  }

  const rows: Row[] = []

  if (qaoa) {
    rows.push({
      key: 'qaoa',
      method: `QAOA (p=${qaoa.p})`,
      cut: qaoa.expected_cut.toFixed(2),
      ratio: qaoa.approximation_ratio,
      ratioStr: qaoa.approximation_ratio.toFixed(3),
      evaluations: qaoa.evaluations,
      timeStr: qaoa.time_seconds.toFixed(3),
    })
  }

  for (const [alg, res] of Object.entries(classical) as [string, import('@/lib/api').ClassicalResult][]) {
    rows.push({
      key: alg,
      method: formatAlgorithmName(alg),
      cut: res.cut.toString(),
      ratio: res.ratio,
      ratioStr: res.ratio.toFixed(3),
      evaluations: res.evaluations,
      timeStr: res.time_seconds.toFixed(3),
    })
  }

  const maxRatio = Math.max(...rows.map(r => r.ratio))

  return (
    <div>
      <div className="px-1 py-2 mb-1">
        <span className="text-sm text-muted-foreground">
          Max Cut (optimal):{' '}
          <span className="font-bold text-foreground">{graph.max_cut}</span>
        </span>
      </div>
      <div className="rounded-lg border border-border overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Method</TableHead>
              <TableHead className="text-right">Cut Value</TableHead>
              <TableHead className="text-right">Approx Ratio</TableHead>
              <TableHead className="text-right">Evaluations</TableHead>
              <TableHead className="text-right">Time (s)</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map(row => {
              const isTop = row.ratio === maxRatio
              return (
                <TableRow
                  key={row.key}
                  className={isTop ? 'bg-muted/50 font-semibold' : ''}
                >
                  <TableCell className="font-medium">
                    <div className="flex items-center gap-2">
                      {isTop && (
                        <span className="inline-block w-2 h-2 rounded-full bg-primary shrink-0" />
                      )}
                      {row.method}
                    </div>
                  </TableCell>
                  <TableCell className="text-right tabular-nums">{row.cut}</TableCell>
                  <TableCell className="text-right">
                    <Badge variant={ratioBadgeVariant(row.ratio)}>
                      {row.ratioStr}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right tabular-nums">{row.evaluations}</TableCell>
                  <TableCell className="text-right tabular-nums">{row.timeStr}</TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}

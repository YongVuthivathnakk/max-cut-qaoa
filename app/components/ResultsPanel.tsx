'use client'

import type { SolveResponse } from '@/lib/api'
import type { GraphState } from '@/lib/graph-types'
import ComparisonTable from './ComparisonTable'
import ProbabilityChart from './ProbabilityChart'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

interface Props {
  result: SolveResponse
  graph: GraphState
}

function approxRatioBadgeVariant(ratio: number): 'default' | 'secondary' | 'destructive' | 'outline' {
  if (ratio >= 0.95) return 'default'
  if (ratio >= 0.80) return 'secondary'
  return 'destructive'
}

export default function ResultsPanel({ result, graph: _graph }: Props) {
  const { graph, qaoa } = result
  const MAX_SHOWN_BITSTRINGS = 6

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between flex-wrap gap-2">
          <CardTitle className="text-2xl font-bold">
            Max Cut ={' '}
            <span className="text-primary">{graph.max_cut}</span>
          </CardTitle>
          {qaoa && (
            <Badge variant={approxRatioBadgeVariant(qaoa.approximation_ratio)} className="text-sm px-3 py-1">
              Ratio: {qaoa.approximation_ratio.toFixed(3)}
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent className="flex flex-col gap-5">
        {/* QAOA details */}
        {qaoa && (
          <div className="rounded-lg border border-border p-4 bg-muted/30">
            <h3 className="font-semibold text-sm uppercase tracking-wide text-muted-foreground mb-3">
              QAOA Result (p={qaoa.p})
            </h3>
            <div className="flex flex-wrap gap-4 text-sm mb-3">
              <div>
                <span className="text-muted-foreground">Expected Cut: </span>
                <span className="font-semibold">{qaoa.expected_cut.toFixed(2)}</span>
              </div>
              <div>
                <span className="text-muted-foreground">Evaluations: </span>
                <span className="font-semibold">{qaoa.evaluations}</span>
              </div>
              <div>
                <span className="text-muted-foreground">Time: </span>
                <span className="font-semibold">{qaoa.time_seconds.toFixed(3)}s</span>
              </div>
            </div>
            <div>
              <span className="text-xs text-muted-foreground uppercase tracking-wide">
                Optimal Bitstrings
              </span>
              <div className="flex flex-wrap gap-2 mt-1">
                {qaoa.optimal_bitstrings.slice(0, MAX_SHOWN_BITSTRINGS).map((bs: string) => (
                  <Badge key={bs} variant="secondary" className="font-mono text-xs">
                    {bs}
                  </Badge>
                ))}
                {qaoa.optimal_bitstrings.length > MAX_SHOWN_BITSTRINGS && (
                  <span className="text-xs text-muted-foreground self-center">
                    +{qaoa.optimal_bitstrings.length - MAX_SHOWN_BITSTRINGS} more
                  </span>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Tabs: Probability Chart | Comparison Table */}
        <Tabs defaultValue="chart">
          <TabsList>
            {qaoa && <TabsTrigger value="chart">Probability Chart</TabsTrigger>}
            <TabsTrigger value="table">Comparison Table</TabsTrigger>
          </TabsList>

          {qaoa && (
            <TabsContent value="chart" className="pt-4">
              <ProbabilityChart qaoa={qaoa} />
            </TabsContent>
          )}

          <TabsContent value="table" className="pt-4">
            <ComparisonTable result={result} />
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  )
}

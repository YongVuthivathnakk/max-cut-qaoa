'use client'

import { useReducer, useState } from 'react'
import type { SolveResponse } from '@/lib/api'
import { solveProblem } from '@/lib/api'
import type { GraphState, GraphAction, CanvasNode } from '@/lib/graph-types'
import { bitstringToPartitions } from '@/lib/graph-types'
import GraphCanvas from './GraphCanvas'
import AlgorithmSettings from './AlgorithmSettings'
import ResultsPanel from './ResultsPanel'

const K4_PRESET: GraphState = {
  nodes: [
    { id: 0, x: 150, y: 80 },
    { id: 1, x: 350, y: 80 },
    { id: 2, x: 350, y: 280 },
    { id: 3, x: 150, y: 280 },
  ],
  edges: [
    { source: 0, target: 1 }, { source: 0, target: 2 }, { source: 0, target: 3 },
    { source: 1, target: 2 }, { source: 1, target: 3 }, { source: 2, target: 3 },
  ],
}

function graphReducer(state: GraphState, action: GraphAction): GraphState {
  switch (action.type) {
    case 'ADD_NODE': {
      const maxId = state.nodes.length === 0
        ? -1
        : Math.max(...state.nodes.map(n => n.id))
      const newNode: CanvasNode = { id: maxId + 1, x: action.x, y: action.y }
      return { ...state, nodes: [...state.nodes, newNode] }
    }
    case 'REMOVE_NODE': {
      return {
        nodes: state.nodes.filter(n => n.id !== action.id),
        edges: state.edges.filter(
          e => e.source !== action.id && e.target !== action.id
        ),
      }
    }
    case 'ADD_EDGE': {
      // Guard: no self-loops, no duplicate edges
      if (action.source === action.target) return state
      const exists = state.edges.some(
        e =>
          (e.source === action.source && e.target === action.target) ||
          (e.source === action.target && e.target === action.source)
      )
      if (exists) return state
      return {
        ...state,
        edges: [...state.edges, { source: action.source, target: action.target }],
      }
    }
    case 'REMOVE_EDGE': {
      return {
        ...state,
        edges: state.edges.filter(
          e =>
            !(e.source === action.source && e.target === action.target) &&
            !(e.source === action.target && e.target === action.source)
        ),
      }
    }
    case 'RESET':
      return { nodes: [], edges: [] }
    case 'LOAD_K4':
      return K4_PRESET
    default:
      return state
  }
}

export default function AppShell() {
  const [graph, dispatch] = useReducer(graphReducer, K4_PRESET)
  const [p, setP] = useState(1)
  const [restarts, setRestarts] = useState(10)
  const [seed, setSeed] = useState(42)
  const [algorithms, setAlgorithms] = useState<string[]>([
    'qaoa', 'brute_force', 'greedy', 'local_search',
  ])
  const [result, setResult] = useState<SolveResponse | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSolve() {
    setLoading(true)
    setError(null)
    try {
      const req = {
        nodes: graph.nodes.map(n => n.id),
        edges: graph.edges.map(e => [e.source, e.target] as [number, number]),
        p,
        restarts,
        seed,
        algorithms,
      }
      const res = await solveProblem(req)
      setResult(res)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error')
      setResult(null)
    } finally {
      setLoading(false)
    }
  }

  // Derive partition coloring from first optimal bitstring
  const partitions: Record<number, 0 | 1> | null =
    result?.qaoa?.optimal_bitstrings?.[0]
      ? bitstringToPartitions(
          result.qaoa.optimal_bitstrings[0],
          graph.nodes.map(n => n.id)
        )
      : null

  return (
    <div className="min-h-screen bg-background">
      {/* Sticky Header */}
      <header className="sticky top-0 z-10 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 px-6 py-4">
        <h1 className="text-xl font-bold text-foreground">
          QAOA Max-Cut Solver
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Interactive QAOA vs classical Max-Cut comparison
        </p>
      </header>

      {/* Main content */}
      <div className="max-w-7xl mx-auto px-4 py-6 grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* Left column: Graph + Settings */}
        <div className="flex flex-col gap-5">
          <GraphCanvas
            graph={graph}
            dispatch={dispatch}
            partitions={partitions}
          />

          <AlgorithmSettings
            p={p}
            setP={setP}
            restarts={restarts}
            setRestarts={setRestarts}
            seed={seed}
            setSeed={setSeed}
            algorithms={algorithms}
            setAlgorithms={setAlgorithms}
            onSolve={handleSolve}
            loading={loading}
            nodeCount={graph.nodes.length}
            onReset={() => { dispatch({ type: 'RESET' }); setResult(null); setError(null) }}
            onLoadK4={() => { dispatch({ type: 'LOAD_K4' }); setResult(null); setError(null) }}
          />
        </div>

        {/* Right column: Results */}
        <div>
          {error && (
            <div className="rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive mb-4">
              {error}
            </div>
          )}
          {loading && (
            <div className="flex items-center justify-center h-48 text-muted-foreground">
              <svg className="animate-spin w-6 h-6 mr-2" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
              </svg>
              Running solver...
            </div>
          )}
          {!loading && result && (
            <ResultsPanel result={result} graph={graph} />
          )}
          {!loading && !result && !error && (
            <div className="flex flex-col items-center justify-center h-full min-h-48 text-center text-muted-foreground">
              <svg className="w-12 h-12 mb-3 opacity-30" fill="none" viewBox="0 0 48 48" stroke="currentColor">
                <circle cx="24" cy="24" r="20" strokeWidth="2" />
                <path strokeWidth="2" d="M16 24h16M24 16v16" />
              </svg>
              <p>Build a graph and click Solve</p>
              <p className="text-sm">Results will appear here</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

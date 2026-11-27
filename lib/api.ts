// Types derived from the FastAPI OpenAPI schema (see lib/api.d.ts for the full generated version)

export interface GraphInfo {
  nodes: number[]
  edges: [number, number][]
  max_cut: number
}

export interface QAOAResult {
  expected_cut: number
  approximation_ratio: number
  optimal_bitstrings: string[]
  probabilities: Record<string, number>
  params: Record<string, number[]>
  p: number
  evaluations: number
  time_seconds: number
}

export interface ClassicalResult {
  cut: number
  bitstring: string | null
  ratio: number
  evaluations: number
  time_seconds: number
}

export interface SolveRequest {
  nodes: number[]
  edges: [number, number][]
  p: number
  restarts: number
  seed: number
  algorithms: string[]
}

export interface SolveResponse {
  graph: GraphInfo
  qaoa: QAOAResult | null
  classical: Record<string, ClassicalResult>
}

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8000'

export async function solveProblem(req: SolveRequest): Promise<SolveResponse> {
  const res = await fetch(`${API_URL}/api/solve`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(req),
  })
  if (!res.ok) throw new Error(`API error ${res.status}: ${await res.text()}`)
  return res.json() as Promise<SolveResponse>
}

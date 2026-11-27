'use client'

import { useRef, useState, type Dispatch } from 'react'
import type { GraphState, GraphAction } from '@/lib/graph-types'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

interface Props {
  graph: GraphState
  dispatch: Dispatch<GraphAction>
  partitions: Record<number, 0 | 1> | null
}

function nodeColor(id: number, partitions: Record<number, 0 | 1> | null, selected: boolean): string {
  if (selected) return '#fbbf24' // yellow for selected
  if (!partitions) return '#9c9c9c'
  return partitions[id] === 1 ? '#00b894' : '#257de0'
}

function edgeColor(
  source: number,
  target: number,
  partitions: Record<number, 0 | 1> | null
): { color: string; width: number } {
  if (!partitions) return { color: '#d4d4d4', width: 2 }
  const srcPart = partitions[source]
  const tgtPart = partitions[target]
  if (srcPart !== tgtPart) {
    return { color: '#f47230', width: 3 }
  }
  return { color: '#93c5fd', width: 2 }
}

const NODE_RADIUS = 18

export default function GraphCanvas({ graph, dispatch, partitions }: Props) {
  const svgRef = useRef<SVGSVGElement>(null)
  const [pendingSource, setPendingSource] = useState<number | null>(null)

  function getSVGCoords(e: React.MouseEvent<SVGSVGElement>): { x: number; y: number } {
    const svg = svgRef.current!
    const rect = svg.getBoundingClientRect()
    const scaleX = 500 / rect.width
    const scaleY = 400 / rect.height
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    }
  }

  function handleSVGClick(e: React.MouseEvent<SVGSVGElement>) {
    // Only add node when clicking the SVG background itself
    if (e.target !== svgRef.current) return
    const { x, y } = getSVGCoords(e)
    dispatch({ type: 'ADD_NODE', x, y })
    setPendingSource(null)
  }

  function handleNodeClick(e: React.MouseEvent, nodeId: number) {
    e.stopPropagation()
    if (pendingSource === null) {
      setPendingSource(nodeId)
    } else {
      if (pendingSource !== nodeId) {
        dispatch({ type: 'ADD_EDGE', source: pendingSource, target: nodeId })
      }
      setPendingSource(null)
    }
  }

  function handleNodeRightClick(e: React.MouseEvent, nodeId: number) {
    e.preventDefault()
    e.stopPropagation()
    dispatch({ type: 'REMOVE_NODE', id: nodeId })
    if (pendingSource === nodeId) setPendingSource(null)
  }

  function handleEdgeRightClick(
    e: React.MouseEvent,
    source: number,
    target: number
  ) {
    e.preventDefault()
    e.stopPropagation()
    dispatch({ type: 'REMOVE_EDGE', source, target })
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          Graph Editor
          <span className="ml-2 text-xs font-normal text-muted-foreground">
            {graph.nodes.length} nodes · {graph.edges.length} edges
          </span>
        </CardTitle>
        <CardDescription>
          Click canvas to add node · Click two nodes to connect · Right-click to remove
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="relative">
          <svg
            ref={svgRef}
            viewBox="0 0 500 400"
            className="w-full rounded-lg border border-border bg-muted/30 cursor-crosshair"
            onClick={handleSVGClick}
            onContextMenu={e => e.preventDefault()}
          >
            {/* Edges */}
            {graph.edges.map(edge => {
              const src = graph.nodes.find(n => n.id === edge.source)
              const tgt = graph.nodes.find(n => n.id === edge.target)
              if (!src || !tgt) return null
              const { color, width } = edgeColor(edge.source, edge.target, partitions)
              return (
                <g key={`${edge.source}-${edge.target}`}>
                  {/* Transparent hit area */}
                  <line
                    x1={src.x}
                    y1={src.y}
                    x2={tgt.x}
                    y2={tgt.y}
                    stroke="transparent"
                    strokeWidth={12}
                    style={{ cursor: 'pointer' }}
                    onContextMenu={e => handleEdgeRightClick(e, edge.source, edge.target)}
                  />
                  <line
                    x1={src.x}
                    y1={src.y}
                    x2={tgt.x}
                    y2={tgt.y}
                    stroke={color}
                    strokeWidth={width}
                    strokeLinecap="round"
                    pointerEvents="none"
                  />
                </g>
              )
            })}

            {/* Nodes */}
            {graph.nodes.map(node => {
              const isSelected = pendingSource === node.id
              const fill = nodeColor(node.id, partitions, isSelected)
              return (
                <g
                  key={node.id}
                  style={{ cursor: 'pointer' }}
                  onClick={e => handleNodeClick(e, node.id)}
                  onContextMenu={e => handleNodeRightClick(e, node.id)}
                >
                  {/* Selection ring */}
                  {isSelected && (
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r={NODE_RADIUS + 5}
                      fill="none"
                      stroke="#fbbf24"
                      strokeWidth={3}
                    />
                  )}
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={NODE_RADIUS}
                    fill={fill}
                    stroke={isSelected ? '#fbbf24' : '#fff'}
                    strokeWidth={2}
                  />
                  <text
                    x={node.x}
                    y={node.y + 1}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fontSize={12}
                    fontWeight="bold"
                    fill="#fff"
                    pointerEvents="none"
                  >
                    {node.id}
                  </text>
                </g>
              )
            })}

            {/* Hint text when pending */}
            {pendingSource !== null && (
              <text
                x={250}
                y={385}
                textAnchor="middle"
                fontSize={12}
                fill="#f59e0b"
              >
                Click another node to connect, or background to cancel
              </text>
            )}

            {/* Empty state hint */}
            {graph.nodes.length === 0 && (
              <text
                x={250}
                y={200}
                textAnchor="middle"
                fontSize={14}
                fill="#a1a1aa"
              >
                Click to add nodes
              </text>
            )}
          </svg>

          {partitions && (
            <div className="mt-2 flex gap-4 text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <span className="inline-block w-3 h-3 rounded-full bg-[#257de0]" />
                Partition 0
              </span>
              <span className="flex items-center gap-1">
                <span className="inline-block w-3 h-3 rounded-full bg-[#00b894]" />
                Partition 1
              </span>
              <span className="flex items-center gap-1">
                <span className="inline-block w-3 h-3 rounded-full bg-[#f47230]" />
                Cut edge
              </span>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

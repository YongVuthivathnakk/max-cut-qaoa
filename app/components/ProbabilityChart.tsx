'use client'

import type { QAOAResult } from '@/lib/api'

interface Props {
  qaoa: QAOAResult
  maxBars?: number
}

export default function ProbabilityChart({ qaoa, maxBars = 32 }: Props) {
  const { probabilities, optimal_bitstrings } = qaoa
  const optimalSet = new Set(optimal_bitstrings)

  // Sort: optimal first by prob desc, then rest by prob desc; take top maxBars
  const entries = Object.entries(probabilities)
  const optimalEntries = entries
    .filter(([bs]) => optimalSet.has(bs))
    .sort((a, b) => b[1] - a[1])
  const otherEntries = entries
    .filter(([bs]) => !optimalSet.has(bs))
    .sort((a, b) => b[1] - a[1])

  const sorted = [...optimalEntries, ...otherEntries].slice(0, maxBars)

  if (sorted.length === 0) return null

  const maxProb = Math.max(...sorted.map(([, p]) => p))

  // SVG dimensions
  const svgWidth = 600
  const svgHeight = 300
  const marginLeft = 52
  const marginRight = 16
  const marginTop = 32
  const marginBottom = 72

  const chartWidth = svgWidth - marginLeft - marginRight
  const chartHeight = svgHeight - marginTop - marginBottom

  const barCount = sorted.length
  const barGap = 2
  const barWidth = Math.max(2, (chartWidth - barGap * (barCount - 1)) / barCount)
  const totalWidth = barWidth * barCount + barGap * (barCount - 1)
  const startX = marginLeft + (chartWidth - totalWidth) / 2

  // Y-axis ticks
  const yTickCount = 5
  const yTicks: number[] = []
  for (let i = 0; i <= yTickCount; i++) {
    yTicks.push((maxProb * i) / yTickCount)
  }

  function yPos(prob: number) {
    return marginTop + chartHeight - (prob / maxProb) * chartHeight
  }

  return (
    <div className="w-full">
      <h3 className="text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-2">
        Measurement Probabilities
      </h3>
      <svg
        viewBox={`0 0 ${svgWidth} ${svgHeight}`}
        className="w-full"
        style={{ maxHeight: 300 }}
        aria-label="Measurement probabilities bar chart"
      >
        {/* Y-axis grid lines and labels */}
        {yTicks.map((tick, i) => {
          const y = yPos(tick)
          return (
            <g key={i}>
              <line
                x1={marginLeft}
                y1={y}
                x2={svgWidth - marginRight}
                y2={y}
                stroke="#e4e4e7"
                strokeWidth={1}
                strokeDasharray={i === 0 ? '0' : '4 2'}
              />
              <text
                x={marginLeft - 6}
                y={y + 4}
                textAnchor="end"
                fontSize={10}
                fill="#71717a"
              >
                {tick.toFixed(3)}
              </text>
            </g>
          )
        })}

        {/* Bars */}
        {sorted.map(([bitstring, prob], i) => {
          const isOptimal = optimalSet.has(bitstring)
          const x = startX + i * (barWidth + barGap)
          const barH = (prob / maxProb) * chartHeight
          const y = marginTop + chartHeight - barH

          return (
            <g key={bitstring}>
              <rect
                x={x}
                y={y}
                width={barWidth}
                height={barH}
                fill={isOptimal ? '#f47230' : '#257de0'}
                rx={1}
              >
                <title>{`${bitstring}: ${prob.toFixed(4)}`}</title>
              </rect>
            </g>
          )
        })}

        {/* X-axis labels (rotated 45deg) */}
        {sorted.map(([bitstring], i) => {
          const x = startX + i * (barWidth + barGap) + barWidth / 2
          const y = marginTop + chartHeight + 8
          return (
            <text
              key={bitstring}
              x={x}
              y={y}
              textAnchor="end"
              fontSize={Math.min(10, Math.max(7, 80 / barCount))}
              fill="#71717a"
              transform={`rotate(-45, ${x}, ${y})`}
            >
              {bitstring}
            </text>
          )
        })}

        {/* Axes */}
        <line
          x1={marginLeft}
          y1={marginTop}
          x2={marginLeft}
          y2={marginTop + chartHeight}
          stroke="#a1a1aa"
          strokeWidth={1}
        />
        <line
          x1={marginLeft}
          y1={marginTop + chartHeight}
          x2={svgWidth - marginRight}
          y2={marginTop + chartHeight}
          stroke="#a1a1aa"
          strokeWidth={1}
        />

        {/* Legend */}
        <rect x={marginLeft} y={svgHeight - 18} width={10} height={10} fill="#f47230" rx={1} />
        <text x={marginLeft + 14} y={svgHeight - 9} fontSize={10} fill="#71717a">Optimal</text>
        <rect x={marginLeft + 70} y={svgHeight - 18} width={10} height={10} fill="#257de0" rx={1} />
        <text x={marginLeft + 84} y={svgHeight - 9} fontSize={10} fill="#71717a">Other</text>
      </svg>
    </div>
  )
}

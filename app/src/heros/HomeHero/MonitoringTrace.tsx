import React from 'react'

/**
 * Decorative sensor trace drawn behind the key figures: a slowly drifting reading with small
 * oscillations, and a dashed alarm threshold it never crosses. Deterministic, so server and
 * client render the same path.
 */
const WIDTH = 1200
const HEIGHT = 120

const buildPath = () => {
  const points: string[] = []
  for (let x = 0; x <= WIDTH; x += 6) {
    const t = x / WIDTH
    const drift = 78 - 34 * t * t // slow settlement-like trend
    const wobble = Math.sin(x / 23) * 4 + Math.sin(x / 7.3) * 1.6 + Math.sin(x / 61) * 6
    points.push(`${x},${(drift + wobble).toFixed(1)}`)
  }
  return `M${points.join(' L')}`
}

const path = buildPath()

export const MonitoringTrace: React.FC = () => (
  <svg
    aria-hidden
    className="pointer-events-none absolute inset-x-0 top-0 h-14 w-full md:h-16"
    preserveAspectRatio="none"
    viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
  >
    {/* Grid */}
    {[30, 60, 90].map((y) => (
      <line key={y} stroke="currentColor" strokeOpacity="0.08" x1="0" x2={WIDTH} y1={y} y2={y} />
    ))}
    {/* Alarm threshold */}
    <line
      stroke="var(--signal)"
      strokeDasharray="6 8"
      strokeOpacity="0.45"
      strokeWidth="1"
      vectorEffect="non-scaling-stroke"
      x1="0"
      x2={WIDTH}
      y1="22"
      y2="22"
    />
    {/* Reading, revealed left to right once on load */}
    <defs>
      <clipPath id="trace-reveal">
        <rect className="trace-reveal" height={HEIGHT} width={WIDTH} x="0" y="0" />
      </clipPath>
    </defs>
    <path
      clipPath="url(#trace-reveal)"
      d={path}
      fill="none"
      stroke="var(--signal)"
      strokeLinejoin="round"
      strokeWidth="1.5"
      vectorEffect="non-scaling-stroke"
    />
  </svg>
)

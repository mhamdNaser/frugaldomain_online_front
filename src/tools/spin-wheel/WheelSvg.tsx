import type { Slice } from './engine.ts'
import { PALETTE } from './palette.ts'

const R = 100

function point(angle: number, r: number) {
  const rad = (angle * Math.PI) / 180
  return [r * Math.sin(rad), -r * Math.cos(rad)] as const
}

function slicePath(start: number, end: number) {
  if (end - start >= 359.999)
    return `M0 ${-R}A${R} ${R} 0 1 1 0 ${R}A${R} ${R} 0 1 1 0 ${-R}Z`
  const [x1, y1] = point(start, R)
  const [x2, y2] = point(end, R)
  const large = end - start > 180 ? 1 : 0
  return `M0 0L${x1.toFixed(3)} ${y1.toFixed(3)}A${R} ${R} 0 ${large} 1 ${x2.toFixed(3)} ${y2.toFixed(3)}Z`
}

const short = (label: string, max: number) =>
  label.length > max ? `${label.slice(0, max - 1)}…` : label

/** Pure drawing: rotation is applied by the parent so the pointer stays fixed. */
export function WheelSvg({
  slices,
  rotation,
  label,
  winnerIndex,
}: {
  slices: Slice[]
  rotation: number
  label: string
  winnerIndex: number | null
}) {
  const n = slices.length
  const fontSize = Math.max(4.5, Math.min(10, 70 / Math.max(n, 1) + 3))
  const maxChars = n > 40 ? 10 : n > 16 ? 14 : 18

  return (
    <svg
      className="wheel-svg"
      viewBox="-120 -120 240 240"
      role="img"
      aria-label={label}
    >
      <defs>
        <linearGradient id="wheel-ring" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#C9A96E" />
          <stop offset="0.5" stopColor="#7C6BE0" />
          <stop offset="1" stopColor="#E0679B" />
        </linearGradient>
      </defs>
      <circle r="112" fill="none" stroke="url(#wheel-ring)" strokeWidth="5" />
      <circle r="106" fill="#0A0F1C" />
      <g transform={`rotate(${rotation})`}>
        {slices.map((s) => {
          const mid = (s.start + s.end) / 2
          const [tx, ty] = point(mid, R * 0.6)
          const rot = mid < 180 ? mid - 90 : mid + 90
          const dim = winnerIndex !== null && winnerIndex !== s.index
          return (
            <g key={s.entry.id} opacity={dim ? 0.45 : 1}>
              <path
                d={slicePath(s.start, s.end)}
                fill={PALETTE[s.index % PALETTE.length]}
                stroke="#0A0F1C"
                strokeWidth="0.8"
              />
              {s.end - s.start >= 4 && (
                <text
                  x={tx}
                  y={ty}
                  transform={`rotate(${rot} ${tx} ${ty})`}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize={fontSize}
                  fontWeight="600"
                  fill="#141414"
                >
                  {short(s.entry.label, maxChars)}
                </text>
              )}
            </g>
          )
        })}
      </g>
      <circle r="13" fill="#E8E6E1" stroke="#C9A96E" strokeWidth="3" />
      <circle r="3" fill="#0A0F1C" />
      {/* Fixed pointer at the top */}
      <path
        d="M-9 -121 L9 -121 L0 -101 Z"
        fill="#C9A96E"
        stroke="#0A0F1C"
        strokeWidth="1.5"
      />
    </svg>
  )
}

import { useLayoutEffect, useRef } from 'react'

const GOOGLE_COLORS = ['#4285f4', '#ea4335', '#fbbc04', '#34a853']

// How fast the colours travel along the border, in pixels per second.
// Shared by every border so they all move at the same speed.
const SPEED_PX_PER_SECOND = 160

// The outline is normalised to a length of 100 (pathLength). Each colour gets a
// quarter: a solid band, then a short blend into the next colour.
const BAND = 100 / GOOGLE_COLORS.length
const SOLID = BAND * 0.68
const BLEND_STEPS = 8
const SEAM_OVERLAP = 0.3 // hides hairline gaps between neighbouring dashes

function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

function mix(a, b, t) {
  const [ar, ag, ab] = hexToRgb(a)
  const [br, bg, bb] = hexToRgb(b)
  const c = (x, y) => Math.round(x + (y - x) * t)
  return `rgb(${c(ar, br)} ${c(ag, bg)} ${c(ab, bb)})`
}

const SEGMENTS = GOOGLE_COLORS.flatMap((color, i) => {
  const next = GOOGLE_COLORS[(i + 1) % GOOGLE_COLORS.length]
  const start = i * BAND
  const blendLength = (BAND - SOLID) / BLEND_STEPS
  return [
    { start, length: SOLID, color },
    ...Array.from({ length: BLEND_STEPS }, (_, step) => ({
      start: start + SOLID + step * blendLength,
      length: blendLength,
      color: mix(color, next, (step + 0.5) / BLEND_STEPS),
    })),
  ]
})

function Ring({ radius, className }) {
  return (
    <svg className={className} aria-hidden="true">
      {SEGMENTS.map(({ start, length, color }) => {
        const dash = length + SEAM_OVERLAP
        return (
          <rect
            key={start}
            width="100%"
            height="100%"
            rx={Math.max(0, radius - 1)}
            pathLength="100"
            stroke={color}
            strokeDasharray={`${dash} ${100 - dash}`}
            style={{ '--gdg-dash-start': -start }}
          />
        )
      })}
    </svg>
  )
}

/**
 * Wraps its children in a 2px border whose Google colours travel around the
 * edge at a constant speed and loop back to where they started.
 */
export default function GdgBorder({ radius = 18, glow = false, face, className = '', children }) {
  const ref = useRef(null)

  // Loop duration = perimeter / speed, so wide boxes and small badges move at
  // the same pixels-per-second instead of finishing a lap in the same time.
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return undefined

    function updateDuration() {
      const { width, height } = el.getBoundingClientRect()
      const perimeter = 2 * (width + height) - (8 - 2 * Math.PI) * radius
      el.style.setProperty('--gdg-lap', `${Math.max(perimeter, 1) / SPEED_PX_PER_SECOND}s`)
    }

    updateDuration()
    const observer = new ResizeObserver(updateDuration)
    observer.observe(el)
    return () => observer.disconnect()
  }, [radius])

  return (
    <div
      ref={ref}
      className={`gdg-border ${className}`}
      style={{ '--gdg-border-radius': `${radius}px`, ...(face && { '--gdg-border-face': face }) }}
    >
      {glow && <Ring radius={radius} className="gdg-ring gdg-ring-glow" />}
      <Ring radius={radius} className="gdg-ring" />
      {children}
    </div>
  )
}

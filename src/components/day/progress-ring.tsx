"use client"

import { useEffect, useState } from "react"

// Starts empty and fills to `percent`, so it animates on load and on every change
export function ProgressRing({ percent, size = 176 }: { percent: number; size?: number }) {
  const [shown, setShown] = useState(0)
  useEffect(() => {
    const id = requestAnimationFrame(() => setShown(percent))
    return () => cancelAnimationFrame(id)
  }, [percent])

  const r = 52
  const c = 2 * Math.PI * r
  const complete = percent >= 100

  return (
    <svg viewBox="0 0 120 120" width={size} height={size} className="-rotate-90" aria-hidden>
      <defs>
        <linearGradient id="ring-gradient" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="var(--water)" />
          <stop offset="100%" stopColor="var(--primary)" />
        </linearGradient>
        <filter id="ring-glow" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="3" />
        </filter>
      </defs>
      <circle cx="60" cy="60" r={r} fill="none" stroke="var(--muted)" strokeWidth="9" />
      {/* Blurred copy of the arc underneath gives the glow */}
      {[true, false].map((glow) => (
        <circle
          key={String(glow)}
          cx="60"
          cy="60"
          r={r}
          fill="none"
          stroke={complete ? "var(--success)" : "url(#ring-gradient)"}
          strokeWidth="9"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - shown / 100)}
          filter={glow ? "url(#ring-glow)" : undefined}
          opacity={glow ? 0.55 : 1}
          className="transition-[stroke-dashoffset] duration-1000 ease-[cubic-bezier(0.2,0.8,0.2,1)]"
        />
      ))}
    </svg>
  )
}

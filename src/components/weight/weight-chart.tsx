"use client"

import Link from "next/link"
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import type { WeightPoint, WeightRange } from "@/lib/tracker/weight"
import { cn } from "@/lib/utils"

const RANGES: { value: WeightRange; label: string }[] = [
  { value: "daily", label: "Daily" },
  { value: "monthly", label: "Monthly" },
  { value: "yearly", label: "Yearly" },
]

const DESCRIPTIONS: Record<WeightRange, string> = {
  daily: "Last 30 days",
  monthly: "Monthly average, last 12 months",
  yearly: "Yearly average",
}

const chartConfig = {
  kg: { label: "Weight (kg)", color: "var(--primary)" },
} satisfies ChartConfig

export function WeightChart({
  points,
  range,
  change,
}: {
  points: WeightPoint[]
  range: WeightRange
  change: number | null
}) {
  return (
    <section className="surface flex flex-col gap-5 p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold tracking-widest text-faint uppercase">Weight trend</p>
          <p className="mt-1 text-sm text-muted-foreground">{DESCRIPTIONS[range]}</p>
          {change !== null && (
            <p
              className={cn(
                "mt-2 text-2xl font-bold tracking-tight tabular-nums",
                change < 0 ? "text-success" : change > 0 ? "text-warning" : "text-foreground"
              )}
            >
              {change > 0 ? "+" : ""}
              {change.toFixed(1)} <span className="text-base font-medium text-muted-foreground">kg in this view</span>
            </p>
          )}
        </div>
        <div className="flex rounded-xl border border-border bg-surface p-1" role="tablist" aria-label="Chart range">
          {RANGES.map((r) => (
            <Link
              key={r.value}
              href={r.value === "daily" ? "/weight" : `/weight?range=${r.value}`}
              role="tab"
              aria-selected={r.value === range}
              scroll={false}
              className={cn(
                "rounded-lg px-3.5 py-2 text-sm font-medium text-muted-foreground transition-all duration-200 hover:text-foreground",
                r.value === range && "bg-brand-gradient text-white shadow-[0_6px_18px_-10px_var(--primary)] hover:text-white"
              )}
            >
              {r.label}
            </Link>
          ))}
        </div>
      </div>

      {points.length === 0 ? (
        <div className="flex h-64 items-center justify-center rounded-xl border border-dashed border-border text-sm text-muted-foreground">
          No weight logged in this period yet.
        </div>
      ) : (
        <ChartContainer config={chartConfig} className="aspect-auto h-64 w-full sm:h-80">
          <AreaChart accessibilityLayer data={points} margin={{ left: -8, right: 12, top: 12 }}>
            <defs>
              <linearGradient id="weight-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--primary)" stopOpacity={0.4} />
                <stop offset="100%" stopColor="var(--primary)" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="weight-stroke" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="var(--primary)" />
                <stop offset="100%" stopColor="var(--water)" />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} strokeDasharray="3 6" />
            <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={10} minTickGap={20} fontSize={12} />
            <YAxis
              width={44}
              tickLine={false}
              axisLine={false}
              fontSize={12}
              domain={[(min: number) => Math.floor(min - 1), (max: number) => Math.ceil(max + 1)]}
            />
            <ChartTooltip cursor={{ stroke: "var(--border)" }} content={<ChartTooltipContent />} />
            <Area
              dataKey="kg"
              type="monotone"
              stroke="url(#weight-stroke)"
              strokeWidth={3}
              fill="url(#weight-fill)"
              dot={{ r: 3.5, fill: "var(--card)", stroke: "var(--primary)", strokeWidth: 2 }}
              activeDot={{ r: 6, fill: "var(--primary)", stroke: "var(--card)", strokeWidth: 3 }}
              animationDuration={800}
            />
          </AreaChart>
        </ChartContainer>
      )}
    </section>
  )
}

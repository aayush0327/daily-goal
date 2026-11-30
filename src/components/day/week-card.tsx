"use client"

import { Bar, BarChart, CartesianGrid, Cell, XAxis, YAxis } from "recharts"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"

export type WeekDay = { date: string; label: string; percent: number; future: boolean }

const chartConfig = {
  percent: { label: "Completion %", color: "var(--primary)" },
} satisfies ChartConfig

export function WeekCard({
  days,
  selected,
  title = "This week",
  highlightBest = false,
}: {
  days: WeekDay[]
  selected?: string
  title?: string
  highlightBest?: boolean
}) {
  const past = days.filter((d) => !d.future)
  const avg = past.length ? Math.round(past.reduce((s, d) => s + d.percent, 0) / past.length) : 0
  const best = highlightBest
    ? past.reduce<WeekDay | null>((b, d) => (d.percent > (b?.percent ?? 0) ? d : b), null)
    : null

  function fill(d: WeekDay) {
    if (d.percent >= 100) return "url(#bar-success)"
    if (d.date === best?.date || d.date === selected) return "url(#bar-primary)"
    return "url(#bar-muted)"
  }

  return (
    <section className="surface flex flex-col gap-4 p-5 sm:p-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold tracking-widest text-faint uppercase">{title}</p>
          <p className="mt-1 text-3xl font-bold tracking-tight tabular-nums">
            {avg}
            <span className="text-lg text-muted-foreground">%</span>
          </p>
          <p className="text-xs text-muted-foreground">average completion</p>
        </div>
        {best && best.percent > 0 && (
          <div className="rounded-xl border border-border bg-surface/60 px-3 py-2 text-right">
            <p className="text-[11px] text-faint">Best day</p>
            <p className="text-sm font-semibold">
              {best.label} · <span className="text-primary tabular-nums">{best.percent}%</span>
            </p>
          </div>
        )}
      </div>
      <ChartContainer config={chartConfig} className="aspect-auto h-40 w-full">
        <BarChart accessibilityLayer data={days} margin={{ left: -24, right: 0, top: 4 }}>
          <defs>
            <linearGradient id="bar-primary" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--water)" />
              <stop offset="100%" stopColor="var(--primary)" />
            </linearGradient>
            <linearGradient id="bar-success" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--success)" />
              <stop offset="100%" stopColor="color-mix(in oklab, var(--success) 60%, transparent)" />
            </linearGradient>
            <linearGradient id="bar-muted" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="color-mix(in oklab, var(--primary) 55%, transparent)" />
              <stop offset="100%" stopColor="color-mix(in oklab, var(--primary) 20%, transparent)" />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} strokeDasharray="3 6" />
          <YAxis domain={[0, 100]} ticks={[0, 50, 100]} tickLine={false} axisLine={false} fontSize={11} />
          <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={8} fontSize={12} />
          <ChartTooltip
            cursor={{ fill: "var(--muted)", opacity: 0.4, radius: 8 }}
            content={<ChartTooltipContent hideIndicator />}
          />
          <Bar dataKey="percent" radius={[8, 8, 4, 4]} maxBarSize={30} animationDuration={700}>
            {days.map((d) => (
              <Cell key={d.date} fill={fill(d)} />
            ))}
          </Bar>
        </BarChart>
      </ChartContainer>
    </section>
  )
}

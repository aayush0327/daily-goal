"use client"

import { useState } from "react"
import { CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import { formatLong } from "@/lib/tracker/dates"
import {
  MEASUREMENT_KEYS,
  MEASUREMENT_LABELS,
  measurementSeries,
  type Measurement,
  type MeasurementKey,
} from "@/lib/tracker/measurements"
import { cn } from "@/lib/utils"

const chartConfig = {
  value: { label: "inches", color: "var(--water)" },
} satisfies ChartConfig

export function MeasurementChart({ entries }: { entries: Measurement[] }) {
  const [key, setKey] = useState<MeasurementKey>("waist")
  const points = measurementSeries(entries, key).map((p) => ({ ...p, label: formatLong(p.date) }))

  return (
    <section className="surface flex flex-col gap-5 p-5 sm:p-6">
      <div>
        <p className="text-xs font-semibold tracking-widest text-faint uppercase">Transformation trend</p>
        <p className="mt-1 text-sm text-muted-foreground">{MEASUREMENT_LABELS[key]} over time</p>
      </div>
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Measurement">
        {MEASUREMENT_KEYS.map((k) => (
          <button
            key={k}
            type="button"
            role="tab"
            aria-selected={k === key}
            onClick={() => setKey(k)}
            className={cn(
              "h-9 rounded-full border border-border bg-surface px-3.5 text-sm font-medium text-muted-foreground transition-all hover:text-foreground",
              k === key && "border-transparent bg-brand-gradient text-white hover:text-white"
            )}
          >
            {MEASUREMENT_LABELS[k]}
          </button>
        ))}
      </div>
      {points.length < 2 ? (
        <div className="flex h-56 items-center justify-center rounded-xl border border-dashed border-border px-4 text-center text-sm text-muted-foreground">
          Log {MEASUREMENT_LABELS[key].toLowerCase()} on at least two dates to see a trend.
        </div>
      ) : (
        <ChartContainer config={chartConfig} className="aspect-auto h-56 w-full sm:h-64">
          <LineChart accessibilityLayer data={points} margin={{ left: -8, right: 12, top: 12 }}>
            <CartesianGrid vertical={false} strokeDasharray="3 6" />
            <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={10} minTickGap={20} fontSize={12} />
            <YAxis
              width={44}
              tickLine={false}
              axisLine={false}
              fontSize={12}
              domain={[(min: number) => Math.floor(min - 2), (max: number) => Math.ceil(max + 2)]}
            />
            <ChartTooltip cursor={{ stroke: "var(--border)" }} content={<ChartTooltipContent />} />
            <Line
              dataKey="value"
              type="monotone"
              stroke="var(--water)"
              strokeWidth={3}
              dot={{ r: 3.5, fill: "var(--card)", stroke: "var(--water)", strokeWidth: 2 }}
              activeDot={{ r: 6, fill: "var(--water)", stroke: "var(--card)", strokeWidth: 3 }}
              animationDuration={800}
            />
          </LineChart>
        </ChartContainer>
      )}
    </section>
  )
}

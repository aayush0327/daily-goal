"use client"

import Link from "next/link"
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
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

export function WeightChart({ points, range }: { points: WeightPoint[]; range: WeightRange }) {
  return (
    <Card>
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3">
        <div>
          <CardTitle>Weight trend</CardTitle>
          <p className="text-sm text-muted-foreground">{DESCRIPTIONS[range]}</p>
        </div>
        <div className="flex rounded-lg bg-muted/50 p-1" role="tablist" aria-label="Chart range">
          {RANGES.map((r) => (
            <Link
              key={r.value}
              href={r.value === "daily" ? "/weight" : `/weight?range=${r.value}`}
              role="tab"
              aria-selected={r.value === range}
              scroll={false}
              className={cn(
                "rounded-md px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors",
                r.value === range && "bg-primary text-primary-foreground"
              )}
            >
              {r.label}
            </Link>
          ))}
        </div>
      </CardHeader>
      <CardContent>
        {points.length === 0 ? (
          <div className="flex h-56 items-center justify-center text-sm text-muted-foreground">
            No weight logged in this period yet.
          </div>
        ) : (
          <ChartContainer config={chartConfig} className="aspect-auto h-56 w-full sm:h-72">
            <AreaChart accessibilityLayer data={points} margin={{ left: 0, right: 8, top: 8 }}>
              <defs>
                <linearGradient id="weightFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--color-kg)" stopOpacity={0.35} />
                  <stop offset="100%" stopColor="var(--color-kg)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} />
              <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={8} minTickGap={16} />
              <YAxis
                width={40}
                tickLine={false}
                axisLine={false}
                domain={[(min: number) => Math.floor(min - 1), (max: number) => Math.ceil(max + 1)]}
              />
              <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
              <Area
                dataKey="kg"
                type="monotone"
                stroke="var(--color-kg)"
                strokeWidth={2.5}
                fill="url(#weightFill)"
                dot={{ r: 3, fill: "var(--color-kg)" }}
                activeDot={{ r: 5 }}
              />
            </AreaChart>
          </ChartContainer>
        )}
      </CardContent>
    </Card>
  )
}

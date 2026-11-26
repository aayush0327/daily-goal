"use client"

import { Bar, BarChart, Cell, XAxis } from "recharts"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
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
}: {
  days: WeekDay[]
  selected?: string
  title?: string
}) {
  const past = days.filter((d) => !d.future)
  const avg = past.length ? Math.round(past.reduce((s, d) => s + d.percent, 0) / past.length) : 0

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>
          <span className="text-2xl font-bold text-primary tabular-nums">{avg}%</span> average
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="aspect-auto h-32 w-full">
          <BarChart accessibilityLayer data={days} margin={{ left: 0, right: 0 }}>
            <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={6} />
            <ChartTooltip cursor={false} content={<ChartTooltipContent hideIndicator />} />
            <Bar dataKey="percent" radius={6} maxBarSize={28}>
              {days.map((d) => (
                <Cell
                  key={d.date}
                  fill={
                    d.percent >= 100
                      ? "var(--success)"
                      : d.date === selected
                        ? "var(--primary)"
                        : "color-mix(in oklch, var(--primary) 50%, transparent)"
                  }
                />
              ))}
            </Bar>
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}

import { Suspense } from "react"
import { ArrowDownRight, ArrowUpRight, Minus, Scale, TrendingDown, TrendingUp } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { StatTiles } from "@/components/history/stat-tiles"
import { WeightChart } from "@/components/weight/weight-chart"
import { WeightForm } from "@/components/weight/weight-form"
import { WeightList } from "@/components/weight/weight-list"
import { getWeights } from "@/lib/data/weight"
import { todayIST } from "@/lib/tracker/dates"
import { weightSeries, weightStats, type WeightRange } from "@/lib/tracker/weight"

export default function WeightPage({ searchParams }: PageProps<"/weight">) {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-card" />}>
      <WeightContent searchParams={searchParams} />
    </Suspense>
  )
}

async function WeightContent({ searchParams }: Pick<PageProps<"/weight">, "searchParams">) {
  const { range: param } = await searchParams
  const range: WeightRange = param === "monthly" || param === "yearly" ? param : "daily"

  const entries = await getWeights()
  const today = todayIST()
  const points = weightSeries(entries, range, today)
  const stats = weightStats(points)
  const latest = entries.at(-1)
  const existing = Object.fromEntries(entries.map((e) => [e.date, e.kg]))

  const change = stats?.change ?? 0
  const ChangeIcon = change < 0 ? ArrowDownRight : change > 0 ? ArrowUpRight : Minus

  return (
    <div className="flex flex-col gap-4">
      <StatTiles
        stats={[
          { label: "Current weight", value: latest ? `${latest.kg} kg` : "–", icon: Scale, tint: "bg-primary/15 text-primary" },
          {
            label: `Change (${range})`,
            value: stats ? `${change > 0 ? "+" : ""}${change} kg` : "–",
            icon: ChangeIcon,
            tint: change <= 0 ? "bg-success/15 text-success" : "bg-warning/15 text-warning",
          },
          { label: "Lowest", value: stats ? `${stats.min} kg` : "–", icon: TrendingDown, tint: "bg-water/15 text-water" },
          { label: "Highest", value: stats ? `${stats.max} kg` : "–", icon: TrendingUp, tint: "bg-protein/15 text-protein" },
        ]}
      />
      {/* Phones: form, chart, list. Desktop: form and list left, chart right */}
      <div className="grid items-start gap-4 lg:grid-cols-[2fr_3fr]">
        <Card>
          <CardHeader>
            <CardTitle>Log weight</CardTitle>
          </CardHeader>
          <CardContent>
            <WeightForm today={today} existing={existing} />
          </CardContent>
        </Card>
        <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <WeightChart points={points} range={range} />
        </div>
        <WeightList entries={entries} />
      </div>
    </div>
  )
}

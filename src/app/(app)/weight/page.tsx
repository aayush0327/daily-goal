import { Suspense } from "react"
import { ArrowDownRight, ArrowUpRight, Minus, Scale, TrendingDown, TrendingUp } from "lucide-react"
import { StatTiles } from "@/components/history/stat-tiles"
import { PageSkeleton } from "@/components/page-skeleton"
import { WeightChart } from "@/components/weight/weight-chart"
import { WeightForm } from "@/components/weight/weight-form"
import { WeightList } from "@/components/weight/weight-list"
import { getWeights } from "@/lib/data/weight"
import { formatLong, todayIST } from "@/lib/tracker/dates"
import { latestChange, weightSeries, weightStats, type WeightRange } from "@/lib/tracker/weight"

export default function WeightPage({ searchParams }: PageProps<"/weight">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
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
  const periodStats = weightStats(points)
  const latest = entries.at(-1)
  const change = latestChange(entries)
  const all = entries.map((e) => e.kg)
  const existing = Object.fromEntries(entries.map((e) => [e.date, e.kg]))

  const ChangeIcon = change === null || change === 0 ? Minus : change < 0 ? ArrowDownRight : ArrowUpRight
  const kg = (n: number) => n.toFixed(1)

  return (
    <>
      <header>
        <p className="text-sm font-medium text-muted-foreground">Body transformation</p>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Weight</h1>
      </header>
      <StatTiles
        stats={[
          {
            label: "Current weight",
            value: latest ? kg(latest.kg) : "–",
            unit: latest ? "kg" : undefined,
            hint: latest ? `Logged ${formatLong(latest.date)}` : "No entries yet",
            icon: Scale,
            tint: "bg-primary/12 text-primary",
          },
          {
            label: "Change",
            value: change === null ? "–" : `${change > 0 ? "+" : ""}${kg(change)}`,
            unit: change === null ? undefined : "kg",
            hint: "Since previous entry",
            icon: ChangeIcon,
            tint: change !== null && change > 0 ? "bg-warning/12 text-warning" : "bg-success/12 text-success",
          },
          {
            label: "Lowest",
            value: all.length ? kg(Math.min(...all)) : "–",
            unit: all.length ? "kg" : undefined,
            hint: "All time",
            icon: TrendingDown,
            tint: "bg-water/12 text-water",
          },
          {
            label: "Highest",
            value: all.length ? kg(Math.max(...all)) : "–",
            unit: all.length ? "kg" : undefined,
            hint: "All time",
            icon: TrendingUp,
            tint: "bg-protein/12 text-protein",
          },
        ]}
      />
      {/* Phones: form, chart, list. Desktop: form and list left, chart right */}
      <div className="grid items-start gap-4 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <WeightForm today={today} existing={existing} />
        </div>
        <div className="lg:col-span-7 lg:row-span-2">
          <WeightChart points={points} range={range} change={periodStats?.change ?? null} />
        </div>
        <div className="lg:col-span-5">
          <WeightList entries={entries} />
        </div>
      </div>
    </>
  )
}

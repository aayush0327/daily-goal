import { Suspense } from "react"
import { connection } from "next/server"
import { CalendarCheck, Flame, Percent, Trophy } from "lucide-react"
import { WeekCard, type WeekDay } from "@/components/day/week-card"
import { HistoryCalendar } from "@/components/history/history-calendar"
import { StatTiles } from "@/components/history/stat-tiles"
import { PageSkeleton } from "@/components/page-skeleton"
import { getEntriesRange, getGoalsRange } from "@/lib/data/tracker"
import { addDays, formatMonth, formatShortDay, todayIST } from "@/lib/tracker/dates"
import { summarizeDay } from "@/lib/tracker/progress"
import { streaks } from "@/lib/tracker/streaks"

export default function HistoryPage({ searchParams }: PageProps<"/history">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <HistoryContent searchParams={searchParams} />
    </Suspense>
  )
}

function shiftMonth(month: string, delta: number): string {
  const [y, m] = month.split("-").map(Number)
  const d = new Date(Date.UTC(y, m - 1 + delta, 1))
  return d.toISOString().slice(0, 7)
}

async function HistoryContent({ searchParams }: Pick<PageProps<"/history">, "searchParams">) {
  const { month: param } = await searchParams
  // Today's date depends on the clock, so render per request
  await connection()
  const today = todayIST()
  const currentMonth = today.slice(0, 7)
  const month =
    typeof param === "string" && /^\d{4}-(0[1-9]|1[0-2])$/.test(param) && param <= currentMonth
      ? param
      : currentMonth

  // A year back covers streaks; older months extend the range further
  const yearAgo = addDays(today, -364)
  const start = `${month}-01` < yearAgo ? `${month}-01` : yearAgo
  const [entries, goals] = await Promise.all([
    getEntriesRange(start, today),
    getGoalsRange(start, today),
  ])

  const percentByDate: Record<string, number> = {}
  const dates = new Set(entries.map((e) => e.date))
  for (const d of dates) {
    percentByDate[d] = summarizeDay(d, entries, goals.byDate[d] ?? goals.current).percent
  }

  const last7: WeekDay[] = Array.from({ length: 7 }, (_, i) => {
    const d = addDays(today, i - 6)
    return { date: d, label: formatShortDay(d), percent: percentByDate[d] ?? 0, future: false }
  })
  const { current, best } = streaks(percentByDate, today)
  const perfectThisMonth = Object.entries(percentByDate).filter(
    ([d, p]) => d.startsWith(month) && p === 100
  ).length
  const avg7 = Math.round(last7.reduce((s, d) => s + d.percent, 0) / 7)

  return (
    <>
      <header>
        <p className="text-sm font-medium text-muted-foreground">Analytics</p>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">History</h1>
      </header>
      <StatTiles
        stats={[
          { label: "Current streak", value: String(current), unit: current === 1 ? "day" : "days", hint: "Consecutive 100% days", icon: Flame, tint: "bg-protein/12 text-protein" },
          { label: "Best streak", value: String(best), unit: best === 1 ? "day" : "days", hint: "Your longest run", icon: Trophy, tint: "bg-warning/12 text-warning" },
          { label: "7-day average", value: String(avg7), unit: "%", hint: "Completion, last 7 days", icon: Percent, tint: "bg-primary/12 text-primary" },
          { label: "100% days", value: String(perfectThisMonth), hint: `In ${formatMonth(month)}`, icon: CalendarCheck, tint: "bg-success/12 text-success" },
        ]}
      />
      <div className="grid gap-4 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <HistoryCalendar
            month={month}
            today={today}
            percentByDate={percentByDate}
            prevMonth={shiftMonth(month, -1)}
            nextMonth={month < currentMonth ? shiftMonth(month, 1) : null}
          />
        </div>
        <div className="lg:col-span-5">
          <WeekCard days={last7} title="Last 7 days" highlightBest />
        </div>
      </div>
    </>
  )
}

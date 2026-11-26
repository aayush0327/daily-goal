import { Suspense } from "react"
import { connection } from "next/server"
import { CalendarCheck, Flame, Percent, Trophy } from "lucide-react"
import { WeekCard, type WeekDay } from "@/components/day/week-card"
import { HistoryCalendar } from "@/components/history/history-calendar"
import { StatTiles } from "@/components/history/stat-tiles"
import { getEntriesRange, getGoalsRange } from "@/lib/data/tracker"
import { addDays, formatShortDay, todayIST } from "@/lib/tracker/dates"
import { summarizeDay } from "@/lib/tracker/progress"
import { streaks } from "@/lib/tracker/streaks"

export default function HistoryPage({ searchParams }: PageProps<"/history">) {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-card" />}>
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
    <div className="flex flex-col gap-4">
      <StatTiles
        stats={[
          { label: "Current streak", value: `${current} ${current === 1 ? "day" : "days"}`, icon: Flame, tint: "bg-protein/15 text-protein" },
          { label: "Best streak", value: `${best} ${best === 1 ? "day" : "days"}`, icon: Trophy, tint: "bg-warning/15 text-warning" },
          { label: "7-day average", value: `${avg7}%`, icon: Percent, tint: "bg-primary/15 text-primary" },
          { label: "100% days this month", value: String(perfectThisMonth), icon: CalendarCheck, tint: "bg-success/15 text-success" },
        ]}
      />
      <div className="grid gap-4 lg:grid-cols-[3fr_2fr]">
        <HistoryCalendar
          month={month}
          today={today}
          percentByDate={percentByDate}
          prevMonth={shiftMonth(month, -1)}
          nextMonth={month < currentMonth ? shiftMonth(month, 1) : null}
        />
        <WeekCard days={last7} selected={today} title="Last 7 days" />
      </div>
    </div>
  )
}

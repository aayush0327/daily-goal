import { Suspense } from "react"
import { connection } from "next/server"
import { AmountTaskCard } from "@/components/day/amount-task-card"
import { CheatMealCard } from "@/components/day/cheat-meal-card"
import { CheckTaskCard } from "@/components/day/check-task-card"
import { CompletionToasts } from "@/components/day/completion-toasts"
import { DateSwitcher } from "@/components/day/date-switcher"
import { EntryLog, type LogItem } from "@/components/day/entry-log"
import { formatAmount } from "@/components/day/task-meta"
import { TodayCard } from "@/components/day/today-card"
import { WeekCard, type WeekDay } from "@/components/day/week-card"
import { PageSkeleton } from "@/components/page-skeleton"
import { getEntriesRange, getGoalsRange } from "@/lib/data/tracker"
import {
  addDays,
  dayOfWeek,
  formatLong,
  formatShortDay,
  greetingIST,
  isValidDate,
  todayIST,
} from "@/lib/tracker/dates"
import { summarizeDay } from "@/lib/tracker/progress"
import { QUOTES } from "@/lib/tracker/quotes"
import { TASK_LABELS } from "@/lib/tracker/schedule"
import type { Entry } from "@/lib/tracker/types"
import { cheatMealsInWeek, weekRange } from "@/lib/tracker/week"

export default function DayPage({ searchParams }: PageProps<"/">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <DayContent searchParams={searchParams} />
    </Suspense>
  )
}

const timeFormatter = new Intl.DateTimeFormat("en-IN", {
  timeZone: "Asia/Kolkata",
  hour: "numeric",
  minute: "2-digit",
})

function logItem(e: Entry): LogItem {
  const base = { id: e.id, type: e.type, time: timeFormatter.format(new Date(e.created_at)) }
  switch (e.type) {
    case "water":
      return { ...base, name: "Water", amount: `+${formatAmount(e.amount)} ml` }
    case "protein":
      return { ...base, name: "Protein", amount: `+${formatAmount(e.amount)} g` }
    case "gym":
    case "walk":
      return { ...base, name: `${TASK_LABELS[e.type]} completed`, amount: null }
    case "cheat_meal":
      return { ...base, name: "Cheat meal", amount: null }
  }
}

// Same quote all day, a new one each day
function quoteFor(date: string) {
  const day = Math.floor(Date.parse(`${date}T00:00:00Z`) / 86_400_000)
  return QUOTES[day % QUOTES.length]
}

async function DayContent({ searchParams }: Pick<PageProps<"/">, "searchParams">) {
  const { date: param } = await searchParams
  // Today's date depends on the clock, so render per request
  await connection()
  const today = todayIST()
  const raw = typeof param === "string" ? param : undefined
  const date = isValidDate(raw) && raw <= today ? raw : today
  const isToday = date === today

  const week = weekRange(date)
  const [entries, goals] = await Promise.all([
    getEntriesRange(week.start, week.end),
    getGoalsRange(week.start, week.end),
  ])
  const goalsFor = (d: string) => goals.byDate[d] ?? goals.current

  const summary = summarizeDay(date, entries, goalsFor(date))

  const weekDays: WeekDay[] = Array.from({ length: 7 }, (_, i) => {
    const d = addDays(week.start, i)
    return {
      date: d,
      label: formatShortDay(d),
      percent: d > today ? 0 : summarizeDay(d, entries, goalsFor(d)).percent,
      future: d > today,
    }
  })

  const log = entries.filter((e) => e.date === date).map(logItem)
  const isSunday = dayOfWeek(date) === 0

  return (
    <>
      <CompletionToasts summary={summary} />

      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <p className="text-sm font-medium text-muted-foreground">
            {isToday ? greetingIST() : "Looking back at"}
          </p>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            {isToday ? "Today" : formatLong(date)}
            <span className="ml-3 align-middle text-base font-medium text-faint">
              {isToday ? formatLong(date) : date.slice(0, 4)}
            </span>
          </h1>
          <p className="mt-1 max-w-xl truncate text-sm text-muted-foreground italic">“{quoteFor(date)}”</p>
        </div>
        <DateSwitcher date={date} today={today} />
      </header>

      <div className="grid gap-4 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <TodayCard summary={summary} isToday={isToday} />
        </div>
        <div className="lg:col-span-5">
          <WeekCard days={weekDays} selected={date} />
        </div>
      </div>

      <section className="flex flex-col gap-3">
        <div className="flex items-baseline justify-between">
          <h2 className="text-lg font-semibold tracking-tight">Daily habits</h2>
          <p className="text-xs text-faint">{isSunday ? "Sunday: water & protein only" : "4 habits"}</p>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {summary.tasks.map((task) =>
            task.type === "water" || task.type === "protein" ? (
              <AmountTaskCard key={task.type} task={task} date={date} />
            ) : (
              <CheckTaskCard key={task.type} task={task} date={date} />
            )
          )}
        </div>
      </section>

      <div className="grid gap-4 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <CheatMealCard date={date} usedThisWeek={cheatMealsInWeek(date, entries)} />
        </div>
        <div className="lg:col-span-7">
          <EntryLog items={log} />
        </div>
      </div>
    </>
  )
}

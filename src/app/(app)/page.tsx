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
import { getEntriesRange, getGoalsRange } from "@/lib/data/tracker"
import { addDays, formatShortDay, isValidDate, todayIST } from "@/lib/tracker/dates"
import { summarizeDay } from "@/lib/tracker/progress"
import type { Entry } from "@/lib/tracker/types"
import { cheatMealsInWeek, weekRange } from "@/lib/tracker/week"

export default function DayPage({ searchParams }: PageProps<"/">) {
  return (
    <Suspense fallback={<DaySkeleton />}>
      <DayContent searchParams={searchParams} />
    </Suspense>
  )
}

const timeFormatter = new Intl.DateTimeFormat("en-IN", {
  timeZone: "Asia/Kolkata",
  hour: "numeric",
  minute: "2-digit",
})

function logLabel(e: Entry): string {
  switch (e.type) {
    case "water":
      return `+${formatAmount(e.amount)} ml water`
    case "protein":
      return `+${formatAmount(e.amount)} g protein`
    case "gym":
      return "Gym done"
    case "walk":
      return "5 km walk done"
    case "cheat_meal":
      return "Cheat meal 🍕"
  }
}

async function DayContent({ searchParams }: Pick<PageProps<"/">, "searchParams">) {
  const { date: param } = await searchParams
  // Today's date depends on the clock, so render per request
  await connection()
  const today = todayIST()
  const raw = typeof param === "string" ? param : undefined
  const date = isValidDate(raw) && raw <= today ? raw : today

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

  const log: LogItem[] = entries
    .filter((e) => e.date === date)
    .map((e) => ({ id: e.id, label: logLabel(e), time: timeFormatter.format(new Date(e.created_at)) }))

  return (
    <div className="flex flex-col gap-4">
      <CompletionToasts summary={summary} />
      <DateSwitcher date={date} today={today} />

      <div className="grid gap-4 lg:grid-cols-[3fr_2fr]">
        <TodayCard summary={summary} />
        <WeekCard days={weekDays} selected={date} />
      </div>

      <section className="flex flex-col gap-3">
        <h2 className="text-sm font-semibold text-muted-foreground">
          {summary.tasks.length === 2 ? "Sunday: water & protein only" : "Today's tasks"}
        </h2>
        <div className="grid gap-3 md:grid-cols-2">
          {summary.tasks.map((task) =>
            task.type === "water" || task.type === "protein" ? (
              <AmountTaskCard key={task.type} task={task} date={date} />
            ) : (
              <CheckTaskCard key={task.type} task={task} date={date} />
            )
          )}
        </div>
      </section>

      <div className="grid gap-4 md:grid-cols-2">
        <CheatMealCard date={date} usedThisWeek={cheatMealsInWeek(date, entries)} />
        <EntryLog items={log} />
      </div>
    </div>
  )
}

function DaySkeleton() {
  return (
    <div className="flex animate-pulse flex-col gap-4">
      <div className="h-11 rounded-lg bg-card" />
      <div className="grid gap-4 lg:grid-cols-[3fr_2fr]">
        <div className="h-56 rounded-xl bg-card" />
        <div className="h-56 rounded-xl bg-card" />
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-32 rounded-xl bg-card" />
        ))}
      </div>
    </div>
  )
}

import Link from "next/link"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { buttonVariants } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { addDays, dayOfWeek, formatMonth } from "@/lib/tracker/dates"
import { cn } from "@/lib/utils"

const WEEKDAYS = ["M", "T", "W", "T", "F", "S", "S"]

function cellColor(percent: number | undefined) {
  if (percent === undefined || percent === 0) return "bg-muted/40 text-muted-foreground"
  if (percent >= 100) return "bg-success text-background font-semibold"
  if (percent >= 50) return "bg-primary/60 text-foreground"
  return "bg-primary/25 text-foreground"
}

export function HistoryCalendar({
  month,
  today,
  percentByDate,
  prevMonth,
  nextMonth,
}: {
  month: string
  today: string
  percentByDate: Record<string, number>
  prevMonth: string
  nextMonth: string | null
}) {
  const first = `${month}-01`
  const leading = (dayOfWeek(first) + 6) % 7
  const days: string[] = []
  for (let d = first; d.startsWith(month); d = addDays(d, 1)) days.push(d)

  const navButton = cn(buttonVariants({ variant: "outline" }), "size-10")

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>{formatMonth(month)}</CardTitle>
        <div className="flex gap-2">
          <Link href={`/history?month=${prevMonth}`} className={navButton} aria-label="Previous month">
            <ChevronLeft />
          </Link>
          {nextMonth ? (
            <Link href={`/history?month=${nextMonth}`} className={navButton} aria-label="Next month">
              <ChevronRight />
            </Link>
          ) : (
            <span className={cn(navButton, "pointer-events-none opacity-40")} aria-hidden>
              <ChevronRight />
            </span>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-7 gap-1.5 text-center text-xs sm:gap-2 sm:text-sm">
          {WEEKDAYS.map((w, i) => (
            <div key={i} className="pb-1 font-medium text-muted-foreground">
              {w}
            </div>
          ))}
          {Array.from({ length: leading }, (_, i) => (
            <div key={`pad-${i}`} />
          ))}
          {days.map((d) => {
            const day = Number(d.slice(8))
            if (d > today) {
              return (
                <div key={d} className="flex aspect-square items-center justify-center rounded-lg text-muted-foreground/40">
                  {day}
                </div>
              )
            }
            const percent = percentByDate[d]
            return (
              <Link
                key={d}
                href={d === today ? "/" : `/?date=${d}`}
                title={`${d}: ${percent ?? 0}%`}
                className={cn(
                  "flex aspect-square items-center justify-center rounded-lg transition-transform hover:scale-105",
                  cellColor(percent),
                  d === today && "ring-2 ring-primary ring-offset-2 ring-offset-card"
                )}
              >
                {day}
              </Link>
            )
          })}
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
          <Legend className="bg-muted/40" label="0%" />
          <Legend className="bg-primary/25" label="1–49%" />
          <Legend className="bg-primary/60" label="50–99%" />
          <Legend className="bg-success" label="100%" />
        </div>
      </CardContent>
    </Card>
  )
}

function Legend({ className, label }: { className: string; label: string }) {
  return (
    <span className="flex items-center gap-1.5">
      <span className={cn("size-3 rounded", className)} />
      {label}
    </span>
  )
}

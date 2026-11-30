import Link from "next/link"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { buttonVariants } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { addDays, dayOfWeek, formatMonth } from "@/lib/tracker/dates"
import { cn } from "@/lib/utils"

const WEEKDAYS = ["M", "T", "W", "T", "F", "S", "S"]

// One colour per 10% step (1–9, 10–19 … 90–99), shading from red to green.
// 0% stays empty and 100% gets the brand success green.
const STEP_COLORS = Array.from({ length: 10 }, (_, i) => {
  const t = i / 9
  return `oklch(${(0.62 + t * 0.1).toFixed(3)} 0.17 ${(25 + t * 110).toFixed(1)})`
})

const DARK_TEXT = "oklch(0.16 0.025 275)"

function cellStyle(percent: number | undefined): { className: string; style?: React.CSSProperties } {
  if (!percent) return { className: "bg-muted/40 text-muted-foreground" }
  if (percent >= 100) return { className: "bg-success text-background font-bold" }
  return {
    className: "font-medium",
    style: { backgroundColor: STEP_COLORS[Math.floor(percent / 10)], color: DARK_TEXT },
  }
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
            const { className, style } = cellStyle(percent)
            return (
              <Link
                key={d}
                href={d === today ? "/" : `/?date=${d}`}
                title={`${d}: ${percent ?? 0}%`}
                style={style}
                className={cn(
                  "flex aspect-square items-center justify-center rounded-lg transition-transform hover:scale-105",
                  className,
                  d === today && "ring-2 ring-primary ring-offset-2 ring-offset-card"
                )}
              >
                {day}
              </Link>
            )
          })}
        </div>
        <Legend />
      </CardContent>
    </Card>
  )
}

function Legend() {
  const steps = STEP_COLORS.map((color, i) => ({
    color,
    label: i === 0 ? "1–9%" : `${i * 10}–${i * 10 + 9}%`,
  }))

  return (
    <div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
      <span>0%</span>
      <div className="flex flex-1 gap-0.5">
        <span className="h-3 flex-1 rounded-l bg-muted/40" title="0%" />
        {steps.map((s) => (
          <span key={s.label} className="h-3 flex-1" style={{ backgroundColor: s.color }} title={s.label} />
        ))}
        <span className="h-3 flex-1 rounded-r bg-success" title="100%" />
      </div>
      <span>100%</span>
    </div>
  )
}

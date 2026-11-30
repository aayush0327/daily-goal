import Link from "next/link"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { buttonVariants } from "@/components/ui/button"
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

  const navButton = cn(buttonVariants({ variant: "outline" }), "size-10 rounded-xl")

  return (
    <section className="surface flex flex-col gap-5 p-5 sm:p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold tracking-widest text-faint uppercase">Activity calendar</p>
          <p className="mt-1 text-xl font-bold tracking-tight">{formatMonth(month)}</p>
        </div>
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
      </div>
      <div>
        <div className="grid grid-cols-7 gap-1.5 text-center text-xs sm:gap-2.5 sm:text-sm">
          {WEEKDAYS.map((w, i) => (
            <div key={i} className="pb-1 text-[11px] font-semibold tracking-wider text-faint">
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
                <div key={d} className="flex aspect-square items-center justify-center rounded-xl border border-dashed border-border/60 text-faint/50">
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
                aria-label={`${d}: ${percent ?? 0}% complete`}
                style={style}
                className={cn(
                  "group relative flex aspect-square items-center justify-center rounded-xl transition-transform duration-150 hover:z-10 hover:scale-110",
                  className,
                  d === today && "ring-2 ring-primary ring-offset-2 ring-offset-card"
                )}
              >
                {day}
                {/* Hover tooltip */}
                <span className="pointer-events-none absolute bottom-full left-1/2 mb-2 -translate-x-1/2 rounded-lg border border-border bg-elevated px-2 py-1 text-[11px] font-semibold whitespace-nowrap text-foreground opacity-0 shadow-lg transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                  {percent ?? 0}%{d === today ? " · today" : ""}
                </span>
              </Link>
            )
          })}
        </div>
        <Legend />
      </div>
    </section>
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
      <div className="flex flex-1 gap-1">
        <span className="h-2.5 flex-1 rounded-full bg-muted/40" title="0%" />
        {steps.map((s) => (
          <span key={s.label} className="h-2.5 flex-1 rounded-full" style={{ backgroundColor: s.color }} title={s.label} />
        ))}
        <span className="h-2.5 flex-1 rounded-full bg-success" title="100%" />
      </div>
      <span>100%</span>
    </div>
  )
}

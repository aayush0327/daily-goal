import { Check } from "lucide-react"
import { statusLine } from "@/lib/tracker/quotes"
import { TASK_LABELS } from "@/lib/tracker/schedule"
import type { DaySummary } from "@/lib/tracker/types"
import { cn } from "@/lib/utils"
import { ProgressRing } from "./progress-ring"
import { TASK_META } from "./task-meta"

export function TodayCard({ summary, isToday }: { summary: DaySummary; isToday: boolean }) {
  return (
    <section className="surface relative overflow-hidden p-5 sm:p-6">
      <div className="pointer-events-none absolute -top-24 -left-16 size-64 rounded-full bg-primary/10 blur-3xl" />
      <div className="relative flex flex-col items-center gap-6 sm:flex-row sm:gap-8">
        <div className="relative shrink-0">
          <ProgressRing percent={summary.percent} />
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-5xl font-bold tracking-tight tabular-nums">
              {summary.percent}
              <span className="text-2xl text-muted-foreground">%</span>
            </span>
            <span className="mt-1 text-xs font-medium text-muted-foreground">
              {isToday ? "today" : "that day"}
            </span>
          </div>
        </div>

        <div className="flex w-full flex-1 flex-col gap-4">
          <div className="text-center sm:text-left">
            <p className="text-xs font-semibold tracking-widest text-faint uppercase">Daily progress</p>
            <p className="mt-1 text-2xl font-bold tracking-tight">{statusLine(summary.percent)}</p>
            <p className="mt-1 text-sm text-muted-foreground">
              <span className="font-semibold text-foreground tabular-nums">{summary.doneCount}</span> of{" "}
              {summary.tasks.length} habits completed
            </p>
          </div>

          <ul className="grid grid-cols-2 gap-2">
            {summary.tasks.map((t) => {
              const Icon = TASK_META[t.type].icon
              return (
                <li
                  key={t.type}
                  className={cn(
                    "flex items-center gap-2 rounded-xl border border-border bg-surface/60 px-3 py-2 text-sm",
                    t.done && "border-success/30 bg-success/8"
                  )}
                >
                  <Icon className={cn("size-4", t.done ? "text-success" : "text-faint")} />
                  <span className={cn("flex-1 truncate", !t.done && "text-muted-foreground")}>
                    {TASK_LABELS[t.type]}
                  </span>
                  {t.done ? (
                    <Check className="size-4 text-success" strokeWidth={3} />
                  ) : (
                    <span className="text-xs text-faint tabular-nums">{Math.round(t.progress * 100)}%</span>
                  )}
                </li>
              )
            })}
          </ul>
        </div>
      </div>
    </section>
  )
}

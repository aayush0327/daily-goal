import { Card, CardContent } from "@/components/ui/card"
import { statusLine } from "@/lib/tracker/quotes"
import { TASK_LABELS } from "@/lib/tracker/schedule"
import type { DaySummary } from "@/lib/tracker/types"
import { cn } from "@/lib/utils"
import { ProgressRing } from "./progress-ring"

export function TodayCard({ summary }: { summary: DaySummary }) {
  return (
    <Card>
      <CardContent className="flex flex-col items-center gap-5 sm:flex-row sm:gap-8">
        <div className="relative">
          <ProgressRing percent={summary.percent} />
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-4xl font-bold tabular-nums">{summary.percent}%</span>
            <span className="text-xs text-muted-foreground">
              {summary.doneCount} of {summary.tasks.length} done
            </span>
          </div>
        </div>
        <div className="flex w-full flex-1 flex-col gap-3 text-center sm:text-left">
          <div>
            <p className="text-lg font-semibold">{statusLine(summary.percent)}</p>
            <p className="text-sm text-muted-foreground">Keep your momentum going</p>
          </div>
          <div className="flex gap-1.5">
            {summary.tasks.map((t) => (
              <div
                key={t.type}
                title={TASK_LABELS[t.type]}
                className={cn("h-1.5 flex-1 rounded-full", t.done ? "bg-success" : "bg-muted")}
              />
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

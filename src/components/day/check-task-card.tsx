"use client"

import { useTransition } from "react"
import { Check, Circle } from "lucide-react"
import { toast } from "sonner"
import { setDone } from "@/app/(app)/actions"
import { TASK_LABELS } from "@/lib/tracker/schedule"
import type { TaskProgress } from "@/lib/tracker/types"
import { cn } from "@/lib/utils"
import { TASK_META } from "./task-meta"

export function CheckTaskCard({ task, date }: { task: TaskProgress; date: string }) {
  const type = task.type as "gym" | "walk"
  const meta = TASK_META[type]
  const Icon = meta.icon
  const [pending, startTransition] = useTransition()

  function toggle() {
    startTransition(async () => {
      const result = await setDone(date, type, !task.done)
      if (!result.ok) toast.error(result.error)
    })
  }

  return (
    <div
      className={cn(
        "surface surface-hover flex h-full flex-col gap-5 p-5",
        task.done && "border-success/30 bg-[linear-gradient(180deg,color-mix(in_oklab,var(--success)_7%,var(--card)),var(--card))]"
      )}
    >
      <div className="flex items-start gap-3">
        <div className={cn("flex size-12 shrink-0 items-center justify-center rounded-2xl", meta.tint)}>
          <Icon className="size-6" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-base font-semibold tracking-tight">{TASK_LABELS[type]}</div>
          <div className="text-sm text-muted-foreground">{meta.hint}</div>
        </div>
        <span
          className={cn(
            "rounded-full px-2.5 py-1 text-xs font-semibold",
            task.done ? "bg-success/15 text-success" : "bg-muted text-muted-foreground"
          )}
        >
          {task.done ? "Completed" : "Pending"}
        </span>
      </div>

      <button
        type="button"
        onClick={toggle}
        disabled={pending}
        aria-pressed={task.done}
        className={cn(
          "mt-auto flex h-14 items-center justify-center gap-3 rounded-2xl border text-base font-semibold transition-all duration-200 active:scale-[0.98] disabled:opacity-60",
          task.done
            ? "border-success/40 bg-success/12 text-success glow-success"
            : "border-dashed border-border bg-surface/60 text-muted-foreground hover:border-primary/50 hover:text-foreground"
        )}
      >
        {task.done ? (
          <span key="done" className="animate-pop flex size-7 items-center justify-center rounded-full bg-success text-background">
            <Check className="size-4" strokeWidth={3.5} />
          </span>
        ) : (
          <Circle className="size-6" />
        )}
        {task.done ? "Done for today" : "Mark as complete"}
      </button>
    </div>
  )
}

"use client"

import { useTransition } from "react"
import { Check } from "lucide-react"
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
    <button
      type="button"
      onClick={toggle}
      disabled={pending}
      aria-pressed={task.done}
      className={cn(
        "flex items-center gap-3 rounded-xl bg-card p-4 text-left ring-1 ring-border transition-colors hover:bg-accent active:scale-[0.99] disabled:opacity-70",
        task.done && "bg-success/5 ring-success/40 hover:bg-success/10"
      )}
    >
      <div className={cn("flex size-11 shrink-0 items-center justify-center rounded-lg", meta.tint)}>
        <Icon className="size-5" />
      </div>
      <div className="flex-1">
        <div className="font-semibold">{TASK_LABELS[type]}</div>
        <div className="text-sm text-muted-foreground">{task.done ? "Done" : "Tap to mark done"}</div>
      </div>
      <div
        className={cn(
          "flex size-8 items-center justify-center rounded-lg ring-1 ring-border",
          task.done && "bg-success text-background ring-success"
        )}
      >
        {task.done && <Check className="size-4" strokeWidth={3} />}
      </div>
    </button>
  )
}

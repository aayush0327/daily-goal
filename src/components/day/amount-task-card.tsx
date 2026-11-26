"use client"

import { useState, useTransition } from "react"
import { Plus } from "lucide-react"
import { toast } from "sonner"
import { addAmount } from "@/app/(app)/actions"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { TASK_LABELS } from "@/lib/tracker/schedule"
import type { TaskProgress } from "@/lib/tracker/types"
import { cn } from "@/lib/utils"
import { TASK_META, formatAmount } from "./task-meta"

export function AmountTaskCard({ task, date }: { task: TaskProgress; date: string }) {
  const type = task.type as "water" | "protein"
  const meta = TASK_META[type]
  const Icon = meta.icon
  const [custom, setCustom] = useState("")
  const [pending, startTransition] = useTransition()

  function add(amount: number) {
    startTransition(async () => {
      const result = await addAmount(date, type, amount)
      if (!result.ok) toast.error(result.error)
      else setCustom("")
    })
  }

  return (
    <div
      className={cn(
        "flex flex-col gap-3 rounded-xl bg-card p-4 ring-1 ring-border transition-colors",
        task.done && "bg-success/5 ring-success/40"
      )}
    >
      <div className="flex items-center gap-3">
        <div className={cn("flex size-11 shrink-0 items-center justify-center rounded-lg", meta.tint)}>
          <Icon className="size-5" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="font-semibold">{TASK_LABELS[type]}</div>
          <div className="text-sm text-muted-foreground tabular-nums">
            {formatAmount(task.value)} / {formatAmount(task.goal)} {meta.unit}
          </div>
        </div>
        <span className="text-sm font-semibold tabular-nums">{Math.round(task.progress * 100)}%</span>
      </div>

      <div className="h-2 overflow-hidden rounded-full bg-muted">
        <div
          className={cn(
            "h-full rounded-full transition-[width] duration-500",
            task.done ? "bg-success" : meta.bar
          )}
          style={{ width: `${task.progress * 100}%` }}
        />
      </div>

      <div className="grid grid-cols-3 gap-2">
        {meta.quickAdd!.map((n) => (
          <Button
            key={n}
            variant="secondary"
            className="h-11 text-sm"
            disabled={pending}
            onClick={() => add(n)}
          >
            +{formatAmount(n)} {meta.unit}
          </Button>
        ))}
      </div>
      <form
        className="flex items-center gap-2"
        onSubmit={(e) => {
          e.preventDefault()
          add(Number(custom))
        }}
      >
        {/* text-base keeps iOS from zooming in on focus */}
        <Input
          type="number"
          inputMode="numeric"
          min={1}
          max={10000}
          step={1}
          placeholder={`Custom amount (${meta.unit})`}
          value={custom}
          onChange={(e) => setCustom(e.target.value)}
          className="h-11 flex-1 text-base"
          aria-label={`Custom ${TASK_LABELS[type]} amount in ${meta.unit}`}
        />
        <Button type="submit" className="size-11" disabled={pending || !custom} aria-label="Add">
          <Plus />
        </Button>
      </form>
    </div>
  )
}

"use client"

import { useState, useTransition } from "react"
import { Check, Plus } from "lucide-react"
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
  const remaining = Math.max(task.goal - task.value, 0)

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
        "surface surface-hover flex h-full flex-col gap-4 p-5",
        task.done && "border-success/30"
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
        {task.done ? (
          <span className="animate-pop flex items-center gap-1 rounded-full bg-success/15 px-2.5 py-1 text-xs font-semibold text-success">
            <Check className="size-3.5" strokeWidth={3} /> Goal hit
          </span>
        ) : (
          <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-semibold text-muted-foreground tabular-nums">
            {Math.round(task.progress * 100)}%
          </span>
        )}
      </div>

      <div>
        <div className="flex items-baseline gap-1.5">
          <span className={cn("text-4xl font-bold tracking-tight tabular-nums", task.done ? "text-success" : meta.text)}>
            {formatAmount(task.value)}
          </span>
          <span className="text-sm text-muted-foreground">
            / {formatAmount(task.goal)} {meta.unit}
          </span>
        </div>
        <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-muted">
          <div
            className={cn("h-full rounded-full transition-[width] duration-700 ease-out", task.done ? "bg-success" : meta.bar)}
            style={{ width: `${task.progress * 100}%` }}
          />
        </div>
        <p className="mt-2 text-xs text-faint">
          {task.done ? "Daily target reached" : `${formatAmount(remaining)} ${meta.unit} to go`}
        </p>
      </div>

      <div className="mt-auto flex flex-col gap-2">
        <div
          className="grid gap-2"
          style={{ gridTemplateColumns: `repeat(${meta.quickAdd!.length}, minmax(0, 1fr))` }}
        >
          {meta.quickAdd!.map((n) => (
            <Button
              key={n}
              variant="secondary"
              className="h-11 rounded-xl border border-border bg-surface text-sm font-semibold hover:border-white/15 hover:bg-elevated"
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
            className="h-11 flex-1 rounded-xl bg-surface text-base"
            aria-label={`Custom ${TASK_LABELS[type]} amount in ${meta.unit}`}
          />
          <Button type="submit" className="size-11 rounded-xl" disabled={pending || !custom} aria-label="Add">
            <Plus />
          </Button>
        </form>
      </div>
    </div>
  )
}

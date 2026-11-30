"use client"

import { useTransition } from "react"
import { Pizza, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { deleteEntry } from "@/app/(app)/actions"
import { Button } from "@/components/ui/button"
import type { EntryType } from "@/lib/tracker/types"
import { cn } from "@/lib/utils"
import { TASK_META } from "./task-meta"

export type LogItem = { id: string; type: EntryType; name: string; amount: string | null; time: string }

export function EntryLog({ items }: { items: LogItem[] }) {
  const [pending, startTransition] = useTransition()

  function remove(id: string) {
    startTransition(async () => {
      const result = await deleteEntry(id)
      if (!result.ok) toast.error(result.error)
    })
  }

  return (
    <section className="surface flex flex-col gap-4 p-5 sm:p-6">
      <div className="flex items-baseline justify-between">
        <p className="text-base font-semibold tracking-tight">Activity log</p>
        <p className="text-xs text-faint">{items.length} {items.length === 1 ? "entry" : "entries"}</p>
      </div>
      {items.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border px-4 py-8 text-center text-sm text-muted-foreground">
          Nothing logged for this day yet.
        </p>
      ) : (
        <ol className="relative flex flex-col">
          {/* Timeline rail */}
          <span className="absolute top-3 bottom-3 left-[19px] w-px bg-border" aria-hidden />
          {[...items].reverse().map((item) => {
            const meta = item.type === "cheat_meal" ? null : TASK_META[item.type]
            const Icon = meta?.icon ?? Pizza
            return (
              <li key={item.id} className="relative flex items-center gap-3 py-1.5">
                <span
                  className={cn(
                    "relative z-10 flex size-10 shrink-0 items-center justify-center rounded-xl bg-card",
                    meta?.tint ?? "bg-protein/12 text-protein ring-1 ring-protein/25"
                  )}
                >
                  <Icon className="size-4.5" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{item.name}</p>
                  <p className="text-xs text-faint tabular-nums">{item.time}</p>
                </div>
                {item.amount && (
                  <span className={cn("text-sm font-semibold tabular-nums", meta?.text)}>{item.amount}</span>
                )}
                <Button
                  variant="ghost"
                  className="size-10 rounded-xl text-faint hover:bg-destructive/10 hover:text-destructive"
                  disabled={pending}
                  onClick={() => remove(item.id)}
                  aria-label={`Delete ${item.name} at ${item.time}`}
                >
                  <Trash2 />
                </Button>
              </li>
            )
          })}
        </ol>
      )}
    </section>
  )
}

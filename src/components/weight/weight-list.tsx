"use client"

import { useTransition } from "react"
import { ArrowDownRight, ArrowUpRight, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { deleteWeight } from "@/app/(app)/weight/actions"
import { Button } from "@/components/ui/button"
import { formatLong } from "@/lib/tracker/dates"
import type { WeightEntry } from "@/lib/tracker/weight"
import { cn } from "@/lib/utils"

export function WeightList({ entries }: { entries: WeightEntry[] }) {
  const [pending, startTransition] = useTransition()
  // Newest first, each compared with the entry before it
  const rows = entries
    .map((e, i) => ({ ...e, diff: i > 0 ? Math.round((e.kg - entries[i - 1].kg) * 10) / 10 : null }))
    .reverse()
    .slice(0, 15)

  function remove(date: string) {
    startTransition(async () => {
      const result = await deleteWeight(date)
      if (!result.ok) toast.error(result.error)
    })
  }

  return (
    <section className="surface flex flex-col gap-4 p-5 sm:p-6">
      <p className="text-base font-semibold tracking-tight">Recent entries</p>
      {rows.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border px-4 py-8 text-center text-sm text-muted-foreground">
          No weight logged yet.
        </p>
      ) : (
        <ul className="flex flex-col divide-y divide-border">
          {rows.map((row) => (
            <li key={row.date} className="flex items-center gap-3 py-2">
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium">{formatLong(row.date)}</p>
                <p className="text-xs text-faint">{row.date.slice(0, 4)}</p>
              </div>
              {row.diff !== null && row.diff !== 0 && (
                <span
                  className={cn(
                    "flex items-center gap-0.5 rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums",
                    row.diff < 0 ? "bg-success/12 text-success" : "bg-warning/12 text-warning"
                  )}
                >
                  {row.diff < 0 ? <ArrowDownRight className="size-3.5" /> : <ArrowUpRight className="size-3.5" />}
                  {Math.abs(row.diff).toFixed(1)}
                </span>
              )}
              <span className="w-20 text-right text-base font-bold tabular-nums">
                {row.kg.toFixed(1)} <span className="text-xs font-medium text-muted-foreground">kg</span>
              </span>
              <Button
                variant="ghost"
                className="size-10 rounded-xl text-faint hover:bg-destructive/10 hover:text-destructive"
                disabled={pending}
                onClick={() => remove(row.date)}
                aria-label={`Delete weight for ${row.date}`}
              >
                <Trash2 />
              </Button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

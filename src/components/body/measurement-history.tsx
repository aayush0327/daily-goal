"use client"

import { useTransition } from "react"
import { Trash2 } from "lucide-react"
import { toast } from "sonner"
import { deleteMeasurements } from "@/app/(app)/body/actions"
import { Button } from "@/components/ui/button"
import { formatLong } from "@/lib/tracker/dates"
import { MEASUREMENT_KEYS, MEASUREMENT_LABELS, type Measurement } from "@/lib/tracker/measurements"

export function MeasurementHistory({ entries }: { entries: Measurement[] }) {
  const [pending, startTransition] = useTransition()
  const rows = [...entries].reverse()

  function remove(date: string) {
    startTransition(async () => {
      const result = await deleteMeasurements(date)
      if (!result.ok) toast.error(result.error)
    })
  }

  return (
    <section className="surface flex flex-col gap-4 p-5 sm:p-6">
      <p className="text-base font-semibold tracking-tight">Transformation history</p>
      {rows.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border px-4 py-8 text-center text-sm text-muted-foreground">
          No measurements logged yet.
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {rows.map((m) => (
            <li key={m.date} className="rounded-xl border border-border bg-surface/60 p-3">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-semibold">
                  {formatLong(m.date)} <span className="font-normal text-faint">{m.date.slice(0, 4)}</span>
                </p>
                <Button
                  variant="ghost"
                  className="size-9 rounded-xl text-faint hover:bg-destructive/10 hover:text-destructive"
                  disabled={pending}
                  onClick={() => remove(m.date)}
                  aria-label={`Delete measurements for ${m.date}`}
                >
                  <Trash2 />
                </Button>
              </div>
              <dl className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm">
                {MEASUREMENT_KEYS.filter((k) => m[k] !== null).map((k) => (
                  <div key={k} className="flex gap-1.5">
                    <dt className="text-faint">{MEASUREMENT_LABELS[k]}</dt>
                    <dd className="font-semibold tabular-nums">{m[k]!.toFixed(1)}</dd>
                  </div>
                ))}
              </dl>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

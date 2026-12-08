"use client"

import { useActionState, useEffect, useState } from "react"
import { Ruler } from "lucide-react"
import { toast } from "sonner"
import { saveMeasurements } from "@/app/(app)/body/actions"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  MEASUREMENT_KEYS,
  MEASUREMENT_LABELS,
  MEASUREMENT_MAX,
  MEASUREMENT_MIN,
  MEASUREMENT_UNIT,
  type Measurement,
  type MeasurementKey,
} from "@/lib/tracker/measurements"

type Values = Record<MeasurementKey, string>

function valuesFor(m: Measurement | undefined): Values {
  return Object.fromEntries(
    MEASUREMENT_KEYS.map((k) => [k, m?.[k] == null ? "" : String(m[k])])
  ) as Values
}

export function MeasurementForm({ today, byDate }: { today: string; byDate: Record<string, Measurement> }) {
  const [result, action, pending] = useActionState(saveMeasurements, null)
  const [date, setDate] = useState(today)
  const [values, setValues] = useState<Values>(() => valuesFor(byDate[today]))
  const existing = byDate[date]

  useEffect(() => {
    if (result?.ok) toast.success("Measurements saved")
  }, [result])

  function changeDate(next: string) {
    setDate(next)
    setValues(valuesFor(byDate[next]))
  }

  return (
    <section className="surface flex flex-col gap-5 p-5 sm:p-6">
      <div className="flex items-center gap-3">
        <div className="flex size-11 items-center justify-center rounded-2xl bg-primary/12 text-primary ring-1 ring-primary/25">
          <Ruler className="size-5" />
        </div>
        <div>
          <p className="text-base font-semibold tracking-tight">Log measurements</p>
          <p className="text-sm text-muted-foreground">In inches. Leave a field empty to skip it.</p>
        </div>
      </div>

      <form action={action} className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <Label htmlFor="measure-date" className="text-xs text-muted-foreground">Date</Label>
          <Input
            id="measure-date"
            name="date"
            type="date"
            value={date}
            max={today}
            onChange={(e) => changeDate(e.target.value)}
            className="h-12 w-full min-w-0 rounded-xl bg-surface text-base [color-scheme:dark]"
            required
          />
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3">
          {MEASUREMENT_KEYS.map((key) => (
            <div key={key} className="flex min-w-0 flex-col gap-1.5">
              <Label htmlFor={`m-${key}`} className="text-xs text-muted-foreground">
                {MEASUREMENT_LABELS[key]}
              </Label>
              <div className="relative">
                <Input
                  id={`m-${key}`}
                  name={key}
                  type="number"
                  inputMode="decimal"
                  min={MEASUREMENT_MIN}
                  max={MEASUREMENT_MAX}
                  step={0.1}
                  value={values[key]}
                  onChange={(e) => setValues((v) => ({ ...v, [key]: e.target.value }))}
                  className="h-12 rounded-xl bg-surface pr-10 text-base font-semibold tabular-nums"
                />
                <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-xs text-faint">{MEASUREMENT_UNIT}</span>
              </div>
            </div>
          ))}
        </div>
        {existing && (
          <p className="rounded-xl border border-primary/25 bg-primary/8 px-3 py-2 text-sm text-muted-foreground">
            Measurements already logged for this date are filled in. Saving replaces them.
          </p>
        )}
        {result && !result.ok && <p className="text-sm text-destructive">{result.error}</p>}
        <Button type="submit" className="h-12 rounded-xl text-base" disabled={pending}>
          {pending ? "Saving…" : existing ? "Update measurements" : "Save measurements"}
        </Button>
      </form>
    </section>
  )
}

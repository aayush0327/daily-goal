"use client"

import { useActionState, useEffect, useState } from "react"
import { Info, Scale } from "lucide-react"
import { toast } from "sonner"
import { saveWeight } from "@/app/(app)/weight/actions"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export function WeightForm({ today, existing }: { today: string; existing: Record<string, number> }) {
  const [result, action, pending] = useActionState(saveWeight, null)
  const [date, setDate] = useState(today)
  const [kg, setKg] = useState(existing[today] !== undefined ? String(existing[today]) : "")
  const current = existing[date]

  useEffect(() => {
    if (result?.ok) {
      toast.success("Weight saved")
    }
  }, [result])

  return (
    <section className="surface flex flex-col gap-5 p-5 sm:p-6">
      <div className="flex items-center gap-3">
        <div className="flex size-11 items-center justify-center rounded-2xl bg-primary/12 text-primary ring-1 ring-primary/25">
          <Scale className="size-5" />
        </div>
        <div>
          <p className="text-base font-semibold tracking-tight">Log weight</p>
          <p className="text-sm text-muted-foreground">One entry per day, in kg</p>
        </div>
      </div>

      <form action={action} className="flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-3">
          <div className="flex min-w-0 flex-col gap-2">
            <Label htmlFor="weight-date" className="text-xs text-muted-foreground">Date</Label>
            <Input
              id="weight-date"
              name="date"
              type="date"
              value={date}
              max={today}
              onChange={(e) => {
                setDate(e.target.value)
                const saved = existing[e.target.value]
                setKg(saved !== undefined ? String(saved) : "")
              }}
              className="h-12 w-full min-w-0 rounded-xl bg-surface text-base [color-scheme:dark]"
              required
            />
          </div>
          <div className="flex min-w-0 flex-col gap-2">
            <Label htmlFor="weight-kg" className="text-xs text-muted-foreground">Weight (kg)</Label>
            <Input
              id="weight-kg"
              name="kg"
              type="number"
              inputMode="decimal"
              min={20}
              max={400}
              step={0.1}
              placeholder="e.g. 72.5"
              value={kg}
              onChange={(e) => setKg(e.target.value)}
              className="h-12 w-full min-w-0 rounded-xl bg-surface text-lg font-semibold tabular-nums"
              aria-invalid={result?.ok === false || undefined}
              required
            />
          </div>
        </div>
        {current !== undefined && (
          <p className="flex items-center gap-2 rounded-xl border border-primary/25 bg-primary/8 px-3 py-2 text-sm text-muted-foreground">
            <Info className="size-4 shrink-0 text-primary" />
            <span>
              Already logged <span className="font-semibold text-foreground">{current} kg</span> for this date. Edit it
              and save to update.
            </span>
          </p>
        )}
        {result && !result.ok && <p className="text-sm text-destructive">{result.error}</p>}
        <Button type="submit" className="h-12 rounded-xl text-base" disabled={pending || !kg}>
          {pending ? "Saving…" : current !== undefined ? "Update weight" : "Save weight"}
        </Button>
      </form>
    </section>
  )
}

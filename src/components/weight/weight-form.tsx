"use client"

import { useActionState, useEffect, useState } from "react"
import { toast } from "sonner"
import { saveWeight } from "@/app/(app)/weight/actions"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export function WeightForm({ today, existing }: { today: string; existing: Record<string, number> }) {
  const [result, action, pending] = useActionState(saveWeight, null)
  const [date, setDate] = useState(today)
  const [kg, setKg] = useState("")
  const current = existing[date]

  useEffect(() => {
    if (result?.ok) {
      toast.success("Weight saved")
      setKg("")
    } else if (result) {
      toast.error(result.error)
    }
  }, [result])

  return (
    <form action={action} className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-2">
          <Label htmlFor="weight-date">Date</Label>
          <Input
            id="weight-date"
            name="date"
            type="date"
            value={date}
            max={today}
            onChange={(e) => setDate(e.target.value)}
            className="h-11 text-base [color-scheme:dark]"
            required
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="weight-kg">Weight (kg)</Label>
          <Input
            id="weight-kg"
            name="kg"
            type="number"
            inputMode="decimal"
            min={20}
            max={400}
            step={0.1}
            placeholder={current ? String(current) : "e.g. 72.5"}
            value={kg}
            onChange={(e) => setKg(e.target.value)}
            className="h-11 text-base"
            required
          />
        </div>
      </div>
      {current !== undefined && (
        <p className="text-sm text-muted-foreground">
          {current} kg is already logged for this date. Saving will replace it.
        </p>
      )}
      <Button type="submit" className="h-11" disabled={pending || !kg}>
        {pending ? "Saving…" : current !== undefined ? "Update weight" : "Save weight"}
      </Button>
    </form>
  )
}

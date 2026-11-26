"use client"

import { useActionState, useEffect } from "react"
import { toast } from "sonner"
import { updateSettings } from "@/app/(app)/actions"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type { Goals } from "@/lib/tracker/types"

export function SettingsForm({ goals }: { goals: Goals }) {
  const [result, action, pending] = useActionState(updateSettings, null)

  useEffect(() => {
    if (result?.ok) toast.success("Goals saved. They apply from today")
  }, [result])

  return (
    <form action={action} className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <Label htmlFor="water_goal_ml">Daily water goal (ml)</Label>
        <Input
          id="water_goal_ml"
          name="water_goal_ml"
          type="number"
          inputMode="numeric"
          min={1}
          max={10000}
          step={1}
          defaultValue={goals.water_goal_ml}
          className="h-11 text-base"
          required
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="protein_goal_g">Daily protein goal (g)</Label>
        <Input
          id="protein_goal_g"
          name="protein_goal_g"
          type="number"
          inputMode="numeric"
          min={1}
          max={10000}
          step={1}
          defaultValue={goals.protein_goal_g}
          className="h-11 text-base"
          required
        />
      </div>
      {result && !result.ok && <p className="text-sm text-destructive">{result.error}</p>}
      <p className="text-sm text-muted-foreground">
        Changes apply from today. Earlier days keep the goals they had.
      </p>
      <Button type="submit" className="h-11" disabled={pending}>
        {pending ? "Saving…" : "Save goals"}
      </Button>
    </form>
  )
}

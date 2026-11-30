"use client"

import { useActionState, useEffect } from "react"
import { Drumstick, GlassWater, type LucideIcon } from "lucide-react"
import { toast } from "sonner"
import { updateSettings } from "@/app/(app)/actions"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type { Goals } from "@/lib/tracker/types"
import { cn } from "@/lib/utils"

export function SettingsForm({ goals }: { goals: Goals }) {
  const [result, action, pending] = useActionState(updateSettings, null)

  useEffect(() => {
    if (result?.ok) toast.success("Goals saved. They apply from today")
  }, [result])

  return (
    <form action={action} className="flex flex-col gap-4">
      <GoalField
        id="water_goal_ml"
        label="Water target"
        unit="ml"
        icon={GlassWater}
        tint="bg-water/12 text-water"
        defaultValue={goals.water_goal_ml}
      />
      <GoalField
        id="protein_goal_g"
        label="Protein target"
        unit="g"
        icon={Drumstick}
        tint="bg-protein/12 text-protein"
        defaultValue={goals.protein_goal_g}
      />
      {result && !result.ok && <p className="text-sm text-destructive">{result.error}</p>}
      <p className="text-sm text-muted-foreground">
        Changes apply from today. Earlier days keep the goals they had.
      </p>
      <Button type="submit" className="h-12 rounded-xl text-base" disabled={pending}>
        {pending ? "Saving…" : "Save goals"}
      </Button>
    </form>
  )
}

function GoalField({
  id,
  label,
  unit,
  icon: Icon,
  tint,
  defaultValue,
}: {
  id: string
  label: string
  unit: string
  icon: LucideIcon
  tint: string
  defaultValue: number
}) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-border bg-surface/60 p-3">
      <div className={cn("flex size-10 shrink-0 items-center justify-center rounded-xl", tint)}>
        <Icon className="size-5" />
      </div>
      <Label htmlFor={id} className="flex-1 text-sm font-medium">
        {label}
      </Label>
      <div className="relative w-36">
        <Input
          id={id}
          name={id}
          type="number"
          inputMode="numeric"
          min={1}
          max={10000}
          step={1}
          defaultValue={defaultValue}
          className="h-11 rounded-xl bg-card pr-10 text-right text-base font-semibold tabular-nums"
          required
        />
        <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-sm text-faint">{unit}</span>
      </div>
    </div>
  )
}

"use client"

import { useTransition } from "react"
import { Pizza, TriangleAlert } from "lucide-react"
import { toast } from "sonner"
import { logCheatMeal } from "@/app/(app)/actions"
import { Button } from "@/components/ui/button"
import { CHEAT_MEALS_PER_WEEK } from "@/lib/tracker/week"
import { cn } from "@/lib/utils"

export function CheatMealCard({ date, usedThisWeek }: { date: string; usedThisWeek: number }) {
  const [pending, startTransition] = useTransition()
  const over = usedThisWeek > CHEAT_MEALS_PER_WEEK
  const remaining = Math.max(CHEAT_MEALS_PER_WEEK - usedThisWeek, 0)
  const available = remaining > 0

  function use() {
    startTransition(async () => {
      const result = await logCheatMeal(date)
      if (!result.ok) toast.error(result.error)
      else if (!available) toast.warning("Cheat meal logged, over this week's allowance")
      else toast.success("Cheat meal logged. Enjoy it!")
    })
  }

  return (
    <section
      className={cn(
        "surface relative flex flex-col gap-5 overflow-hidden p-5 sm:p-6",
        over && "border-warning/35"
      )}
    >
      <div
        className={cn(
          "pointer-events-none absolute -right-12 -bottom-16 size-48 rounded-full blur-3xl",
          over ? "bg-warning/10" : available ? "bg-protein/10" : "bg-muted/40"
        )}
      />
      <div className="relative flex items-start gap-3">
        <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-protein/12 text-protein ring-1 ring-protein/25">
          <Pizza className="size-6" />
        </div>
        <div className="flex-1">
          <p className="text-base font-semibold tracking-tight">Weekly cheat meal</p>
          <p className={cn("text-sm", over ? "text-warning" : "text-muted-foreground")}>
            {over
              ? "Allowance exceeded this week"
              : available
                ? "Available. Enjoy it when you're ready"
                : "Used for this week"}
          </p>
        </div>
        {over && <TriangleAlert className="size-5 text-warning" />}
      </div>

      <div className="relative grid grid-cols-2 gap-3">
        <div className="rounded-xl border border-border bg-surface/60 p-3">
          <p className="text-[11px] font-semibold tracking-widest text-faint uppercase">Used</p>
          <p className={cn("text-3xl font-bold tabular-nums", over && "text-warning")}>{usedThisWeek}</p>
        </div>
        <div className="rounded-xl border border-border bg-surface/60 p-3">
          <p className="text-[11px] font-semibold tracking-widest text-faint uppercase">Remaining</p>
          <p className={cn("text-3xl font-bold tabular-nums", available ? "text-success" : "text-muted-foreground")}>
            {remaining}
          </p>
        </div>
      </div>

      <Button
        onClick={use}
        disabled={pending}
        variant={available ? "default" : "outline"}
        className={cn("relative h-12 rounded-xl text-base", !available && "border-warning/40 text-warning hover:bg-warning/10")}
      >
        <Pizza /> {available ? "Use cheat meal" : "Log another cheat meal"}
      </Button>
    </section>
  )
}

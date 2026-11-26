"use client"

import { useTransition } from "react"
import { Pizza } from "lucide-react"
import { toast } from "sonner"
import { logCheatMeal } from "@/app/(app)/actions"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { CHEAT_MEALS_PER_WEEK } from "@/lib/tracker/week"
import { cn } from "@/lib/utils"

export function CheatMealCard({ date, usedThisWeek }: { date: string; usedThisWeek: number }) {
  const [pending, startTransition] = useTransition()
  const over = usedThisWeek > CHEAT_MEALS_PER_WEEK

  let message = "You have 1 cheat meal this week. Enjoy it!"
  if (usedThisWeek === CHEAT_MEALS_PER_WEEK) message = "Cheat meal used this week"
  if (over) message = `Already used your cheat meal (${usedThisWeek} logged this week)`

  function use() {
    startTransition(async () => {
      const result = await logCheatMeal(date)
      if (!result.ok) toast.error(result.error)
      else if (usedThisWeek >= CHEAT_MEALS_PER_WEEK) {
        toast.warning("Cheat meal logged, over this week's limit")
      } else toast.success("Cheat meal logged. Enjoy! 🍕")
    })
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Pizza className="size-4 text-protein" /> Cheat meal
        </CardTitle>
        <CardDescription className={cn(over && "text-warning")}>{message}</CardDescription>
      </CardHeader>
      <CardContent className="flex items-center justify-between gap-4">
        <div className="text-sm">
          <span
            className={cn(
              "text-2xl font-bold tabular-nums",
              over ? "text-warning" : usedThisWeek ? "text-muted-foreground" : "text-success"
            )}
          >
            {usedThisWeek}
          </span>
          <span className="text-muted-foreground"> / {CHEAT_MEALS_PER_WEEK} this week</span>
        </div>
        <Button
          variant={usedThisWeek ? "outline" : "default"}
          className="h-11 px-4"
          disabled={pending}
          onClick={use}
        >
          Use cheat meal
        </Button>
      </CardContent>
    </Card>
  )
}

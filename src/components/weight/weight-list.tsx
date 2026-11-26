"use client"

import { useTransition } from "react"
import { Trash2 } from "lucide-react"
import { toast } from "sonner"
import { deleteWeight } from "@/app/(app)/weight/actions"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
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
    <Card>
      <CardHeader>
        <CardTitle>Recent entries</CardTitle>
      </CardHeader>
      <CardContent>
        {rows.length === 0 ? (
          <p className="text-sm text-muted-foreground">No weight logged yet.</p>
        ) : (
          <ul className="flex flex-col divide-y divide-border">
            {rows.map((row) => (
              <li key={row.date} className="flex items-center gap-3 py-1.5 text-sm">
                <span className="flex-1 text-muted-foreground">
                  {formatLong(row.date)} {row.date.slice(0, 4)}
                </span>
                {row.diff !== null && row.diff !== 0 && (
                  <span
                    className={cn("text-xs tabular-nums", row.diff < 0 ? "text-success" : "text-warning")}
                  >
                    {row.diff > 0 ? "+" : ""}
                    {row.diff}
                  </span>
                )}
                <span className="w-16 text-right font-semibold tabular-nums">{row.kg} kg</span>
                <Button
                  variant="ghost"
                  className="size-10 text-muted-foreground hover:text-destructive"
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
      </CardContent>
    </Card>
  )
}

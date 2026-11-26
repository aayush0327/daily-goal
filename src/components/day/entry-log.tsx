"use client"

import { useTransition } from "react"
import { Trash2 } from "lucide-react"
import { toast } from "sonner"
import { deleteEntry } from "@/app/(app)/actions"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export type LogItem = { id: string; label: string; time: string }

export function EntryLog({ items }: { items: LogItem[] }) {
  const [pending, startTransition] = useTransition()

  function remove(id: string) {
    startTransition(async () => {
      const result = await deleteEntry(id)
      if (!result.ok) toast.error(result.error)
    })
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Log</CardTitle>
      </CardHeader>
      <CardContent>
        {items.length === 0 ? (
          <p className="text-sm text-muted-foreground">Nothing logged for this day yet.</p>
        ) : (
          <ul className="flex flex-col divide-y divide-border">
            {[...items].reverse().map((item) => (
              <li key={item.id} className="flex items-center gap-3 py-1.5 text-sm">
                <span className="w-16 text-muted-foreground tabular-nums">{item.time}</span>
                <span className="flex-1">{item.label}</span>
                <Button
                  variant="ghost"
                  className="size-10 text-muted-foreground hover:text-destructive"
                  disabled={pending}
                  onClick={() => remove(item.id)}
                  aria-label={`Delete ${item.label}`}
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

"use client"

import { useEffect, useRef } from "react"
import { toast } from "sonner"
import { randomQuote } from "@/lib/tracker/quotes"
import { TASK_LABELS } from "@/lib/tracker/schedule"
import type { DaySummary } from "@/lib/tracker/types"

// Shows a motivational toast when a task (or the whole day) becomes complete
export function CompletionToasts({ summary }: { summary: DaySummary }) {
  const prev = useRef<DaySummary | null>(null)

  useEffect(() => {
    const before = prev.current
    prev.current = summary
    if (!before || before.date !== summary.date) return

    if (summary.percent === 100 && before.percent < 100) {
      toast.success("100% done! Every goal hit today 🎉", { description: randomQuote() })
      return
    }

    const newlyDone = summary.tasks.find(
      (t) => t.done && !before.tasks.find((b) => b.type === t.type)?.done
    )
    if (newlyDone) {
      toast(`${TASK_LABELS[newlyDone.type]} complete ✅`, { description: randomQuote() })
    }
  }, [summary])

  return null
}

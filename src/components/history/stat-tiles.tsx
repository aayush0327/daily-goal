import type { LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"

export type Stat = { label: string; value: string; icon: LucideIcon; tint: string }

export function StatTiles({ stats }: { stats: Stat[] }) {
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {stats.map(({ label, value, icon: Icon, tint }) => (
        <div key={label} className="flex items-center gap-3 rounded-xl bg-card p-4 ring-1 ring-border">
          <div className={cn("flex size-10 shrink-0 items-center justify-center rounded-lg", tint)}>
            <Icon className="size-5" />
          </div>
          <div className="min-w-0">
            <div className="text-xl font-bold tabular-nums">{value}</div>
            <div className="truncate text-xs text-muted-foreground">{label}</div>
          </div>
        </div>
      ))}
    </div>
  )
}

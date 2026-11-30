import type { LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"

export type Stat = {
  label: string
  value: string
  unit?: string
  hint?: string
  icon: LucideIcon
  tint: string
}

export function StatTiles({ stats }: { stats: Stat[] }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      {stats.map(({ label, value, unit, hint, icon: Icon, tint }) => (
        <div key={label} className="surface surface-hover flex flex-col gap-3 p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <p className="truncate text-xs font-semibold tracking-wide text-muted-foreground">{label}</p>
            <div className={cn("flex size-9 shrink-0 items-center justify-center rounded-xl", tint)}>
              <Icon className="size-4.5" />
            </div>
          </div>
          <p className="text-3xl font-bold tracking-tight tabular-nums sm:text-4xl">
            {value}
            {unit && <span className="ml-1 text-base font-medium text-muted-foreground">{unit}</span>}
          </p>
          {hint && <p className="-mt-2 truncate text-xs text-faint">{hint}</p>}
        </div>
      ))}
    </div>
  )
}

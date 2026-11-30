import {
  CalendarCheck,
  Drumstick,
  Dumbbell,
  Flame,
  Footprints,
  GlassWater,
  Lock,
  Ruler,
  Scale,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react"
import type { Badge, BadgeCategory } from "@/lib/tracker/achievements"
import { cn } from "@/lib/utils"

export const CATEGORY_META: Record<BadgeCategory, { label: string; icon: LucideIcon; tint: string; bar: string }> = {
  consistency: { label: "Consistency", icon: Flame, tint: "bg-protein/12 text-protein ring-protein/30", bar: "bg-protein" },
  perfect: { label: "Perfect days", icon: CalendarCheck, tint: "bg-success/12 text-success ring-success/30", bar: "bg-success" },
  gym: { label: "Gym", icon: Dumbbell, tint: "bg-primary/12 text-primary ring-primary/30", bar: "bg-primary" },
  walk: { label: "Walking", icon: Footprints, tint: "bg-success/12 text-success ring-success/30", bar: "bg-success" },
  water: { label: "Hydration", icon: GlassWater, tint: "bg-water/12 text-water ring-water/30", bar: "bg-water" },
  protein: { label: "Protein", icon: Drumstick, tint: "bg-protein/12 text-protein ring-protein/30", bar: "bg-protein" },
  weight: { label: "Weight", icon: Scale, tint: "bg-primary/12 text-primary ring-primary/30", bar: "bg-primary" },
  body: { label: "Body", icon: Ruler, tint: "bg-water/12 text-water ring-water/30", bar: "bg-water" },
  discipline: { label: "Discipline", icon: ShieldCheck, tint: "bg-warning/12 text-warning ring-warning/30", bar: "bg-warning" },
}

function formatValue(n: number) {
  return Number.isInteger(n) ? n.toLocaleString("en-IN") : n.toFixed(1)
}

export function BadgeCard({ badge }: { badge: Badge }) {
  const meta = CATEGORY_META[badge.category]
  const Icon = meta.icon

  return (
    <div
      className={cn(
        "surface surface-hover relative flex flex-col gap-3 overflow-hidden p-4",
        badge.achieved && "border-white/12"
      )}
    >
      {badge.achieved && (
        <div className={cn("pointer-events-none absolute -top-10 -right-10 size-28 rounded-full opacity-25 blur-2xl", meta.bar)} />
      )}
      <div className="relative flex items-start gap-3">
        <div
          className={cn(
            "flex size-12 shrink-0 items-center justify-center rounded-2xl ring-1",
            badge.achieved ? meta.tint : "bg-muted text-faint ring-border"
          )}
        >
          {badge.achieved ? <Icon className="size-6" /> : <Lock className="size-5" />}
        </div>
        <div className="min-w-0 flex-1">
          <p className={cn("font-semibold tracking-tight", !badge.achieved && "text-muted-foreground")}>{badge.title}</p>
          <p className="text-xs text-faint">{badge.description}</p>
        </div>
      </div>
      <div className="relative">
        <div className="h-1.5 overflow-hidden rounded-full bg-muted">
          <div
            className={cn("h-full rounded-full transition-[width] duration-700", badge.achieved ? meta.bar : "bg-faint")}
            style={{ width: `${badge.progress * 100}%` }}
          />
        </div>
        <p className="mt-1.5 text-xs text-muted-foreground tabular-nums">
          {badge.achieved ? (
            <span className="font-semibold text-foreground">Unlocked</span>
          ) : (
            <>
              {formatValue(Math.min(badge.value, badge.target))} / {formatValue(badge.target)} {badge.unit}
            </>
          )}
        </p>
      </div>
    </div>
  )
}

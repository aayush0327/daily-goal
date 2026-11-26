import { Drumstick, Dumbbell, Footprints, GlassWater, type LucideIcon } from "lucide-react"
import type { TaskType } from "@/lib/tracker/types"

type TaskMeta = {
  icon: LucideIcon
  unit?: string
  quickAdd?: number[]
  tint: string
  bar: string
}

export const TASK_META: Record<TaskType, TaskMeta> = {
  gym: { icon: Dumbbell, tint: "bg-primary/15 text-primary", bar: "bg-primary" },
  water: {
    icon: GlassWater,
    unit: "ml",
    quickAdd: [250, 500, 1000],
    tint: "bg-water/15 text-water",
    bar: "bg-water",
  },
  walk: { icon: Footprints, tint: "bg-success/15 text-success", bar: "bg-success" },
  protein: {
    icon: Drumstick,
    unit: "g",
    quickAdd: [10, 20, 30],
    tint: "bg-protein/15 text-protein",
    bar: "bg-protein",
  },
}

export function formatAmount(n: number) {
  return n.toLocaleString("en-IN")
}

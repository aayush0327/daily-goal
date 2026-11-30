import { Drumstick, Dumbbell, Footprints, GlassWater, type LucideIcon } from "lucide-react"
import type { TaskType } from "@/lib/tracker/types"

type TaskMeta = {
  icon: LucideIcon
  unit?: string
  quickAdd?: number[]
  // icon tile, progress bar and text accent
  tint: string
  bar: string
  text: string
  hint: string
}

export const TASK_META: Record<TaskType, TaskMeta> = {
  gym: {
    icon: Dumbbell,
    tint: "bg-primary/12 text-primary ring-1 ring-primary/25",
    bar: "bg-brand-gradient",
    text: "text-primary",
    hint: "Strength session",
  },
  water: {
    icon: GlassWater,
    unit: "ml",
    quickAdd: [250, 500, 1000],
    tint: "bg-water/12 text-water ring-1 ring-water/25",
    bar: "bg-[linear-gradient(90deg,color-mix(in_oklab,var(--water)_70%,var(--primary)),var(--water))]",
    text: "text-water",
    hint: "Hydration",
  },
  walk: {
    icon: Footprints,
    tint: "bg-success/12 text-success ring-1 ring-success/25",
    bar: "bg-success",
    text: "text-success",
    hint: "5 km cardio",
  },
  protein: {
    icon: Drumstick,
    unit: "g",
    quickAdd: [10, 20, 30],
    tint: "bg-protein/12 text-protein ring-1 ring-protein/25",
    bar: "bg-[linear-gradient(90deg,var(--warning),var(--protein))]",
    text: "text-protein",
    hint: "Nutrition",
  },
}

export function formatAmount(n: number) {
  return n.toLocaleString("en-IN")
}

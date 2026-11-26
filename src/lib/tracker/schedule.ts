import { dayOfWeek } from "./dates"
import type { TaskType } from "./types"

export const TASK_LABELS: Record<TaskType, string> = {
  gym: "Gym",
  water: "Water",
  walk: "5 km walk",
  protein: "Protein",
}

// Sunday is a rest day: only water and protein count
export function tasksFor(date: string): TaskType[] {
  return dayOfWeek(date) === 0
    ? ["water", "protein"]
    : ["gym", "water", "walk", "protein"]
}

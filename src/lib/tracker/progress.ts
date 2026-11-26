import { tasksFor } from "./schedule"
import type { DaySummary, Entry, Goals, TaskProgress, TaskType } from "./types"

function taskProgress(type: TaskType, entries: Entry[], goals: Goals): TaskProgress {
  const ofType = entries.filter((e) => e.type === type)

  if (type === "water" || type === "protein") {
    const goal = type === "water" ? goals.water_goal_ml : goals.protein_goal_g
    const value = ofType.reduce((sum, e) => sum + e.amount, 0)
    const progress = Math.min(value / goal, 1)
    return { type, value, goal, progress, done: progress >= 1 }
  }

  const done = ofType.length > 0
  return { type, value: done ? 1 : 0, goal: 1, progress: done ? 1 : 0, done }
}

export function summarizeDay(date: string, entries: Entry[], goals: Goals): DaySummary {
  const dayEntries = entries.filter((e) => e.date === date)
  const tasks = tasksFor(date).map((t) => taskProgress(t, dayEntries, goals))
  const avg = tasks.reduce((sum, t) => sum + t.progress, 0) / tasks.length
  return {
    date,
    tasks,
    percent: Math.round(avg * 100),
    doneCount: tasks.filter((t) => t.done).length,
  }
}

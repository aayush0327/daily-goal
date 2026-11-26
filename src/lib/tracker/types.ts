export type TaskType = "gym" | "water" | "walk" | "protein"
export type EntryType = TaskType | "cheat_meal"

export type Entry = {
  id: string
  date: string
  type: EntryType
  amount: number
  created_at: string
}

export type Goals = {
  water_goal_ml: number
  protein_goal_g: number
}

export type TaskProgress = {
  type: TaskType
  value: number
  goal: number
  progress: number
  done: boolean
}

export type DaySummary = {
  date: string
  tasks: TaskProgress[]
  percent: number
  doneCount: number
}

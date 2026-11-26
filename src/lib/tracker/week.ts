import { addDays, dayOfWeek } from "./dates"
import type { Entry } from "./types"

export const CHEAT_MEALS_PER_WEEK = 1

// Weeks run Monday to Sunday
export function weekRange(date: string): { start: string; end: string } {
  const offset = (dayOfWeek(date) + 6) % 7
  const start = addDays(date, -offset)
  return { start, end: addDays(start, 6) }
}

export function cheatMealsInWeek(date: string, entries: Entry[]): number {
  const { start, end } = weekRange(date)
  return entries.filter(
    (e) => e.type === "cheat_meal" && e.date >= start && e.date <= end
  ).length
}

import { addDays } from "./dates"

// A streak is consecutive days at 100%. Today only breaks the current streak
// once it's over, so an unfinished today counts from yesterday instead.
export function streaks(
  percentByDate: Record<string, number>,
  today: string
): { current: number; best: number } {
  const complete = (d: string) => percentByDate[d] === 100

  let current = 0
  let day = complete(today) ? today : addDays(today, -1)
  while (complete(day)) {
    current++
    day = addDays(day, -1)
  }

  let best = 0
  let run = 0
  let prev: string | null = null
  for (const d of Object.keys(percentByDate).filter(complete).sort()) {
    run = prev && addDays(prev, 1) === d ? run + 1 : 1
    best = Math.max(best, run)
    prev = d
  }

  return { current, best }
}

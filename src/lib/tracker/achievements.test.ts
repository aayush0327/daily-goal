import { describe, expect, it } from "vitest"
import { computeAchievements, type AchievementInput } from "./achievements"
import { addDays } from "./dates"
import type { Entry } from "./types"

let n = 0
const e = (date: string, type: Entry["type"], amount = 0): Entry => ({
  id: String(n++),
  date,
  type,
  amount,
  created_at: "",
})

const goals = { water_goal_ml: 5000, protein_goal_g: 50 }

// A fully completed day (any weekday or Sunday)
function perfectDay(date: string): Entry[] {
  return [e(date, "gym"), e(date, "walk"), e(date, "water", 5000), e(date, "protein", 50)]
}

function input(partial: Partial<AchievementInput>): AchievementInput {
  return {
    entries: [],
    goalsFor: () => goals,
    weights: [],
    measurements: [],
    today: "2026-11-30",
    ...partial,
  }
}

const find = (badges: ReturnType<typeof computeAchievements>, id: string) => {
  const badge = badges.find((b) => b.id === id)
  if (!badge) throw new Error(`no badge ${id}`)
  return badge
}

describe("computeAchievements", () => {
  it("awards the 7-day consistency badge for a 7-day 100% streak", () => {
    const entries = Array.from({ length: 7 }, (_, i) => perfectDay(addDays("2026-11-24", i))).flat()
    const badges = computeAchievements(input({ entries }))
    expect(find(badges, "streak-7")).toMatchObject({ achieved: true, value: 7, progress: 1 })
    expect(find(badges, "streak-30")).toMatchObject({ achieved: false, value: 7 })
    expect(find(badges, "perfect-1").achieved).toBe(true)
  })

  it("counts gym sessions and walking distance per day", () => {
    const entries = Array.from({ length: 20 }, (_, i) => {
      const d = addDays("2026-10-01", i)
      return [e(d, "gym"), e(d, "walk")]
    }).flat()
    const badges = computeAchievements(input({ entries }))
    expect(find(badges, "gym-10").achieved).toBe(true)
    expect(find(badges, "gym-100")).toMatchObject({ achieved: false, value: 20, progress: 0.2 })
    expect(find(badges, "walk-100")).toMatchObject({ achieved: true, value: 100 })
  })

  it("tracks the first 5 kg lost from the starting weight", () => {
    const weights = [
      { date: "2026-09-01", kg: 90 },
      { date: "2026-10-01", kg: 84.5 },
      { date: "2026-11-01", kg: 86 },
    ]
    const badges = computeAchievements(input({ weights }))
    expect(find(badges, "weight-5")).toMatchObject({ achieved: true, value: 5.5 })
    expect(find(badges, "weight-10").achieved).toBe(false)
  })

  it("counts hydration and protein goal days and total litres", () => {
    const entries = Array.from({ length: 7 }, (_, i) => {
      const d = addDays("2026-11-01", i)
      return [e(d, "water", 5000), e(d, "protein", 60)]
    }).flat()
    const badges = computeAchievements(input({ entries }))
    expect(find(badges, "hydration-7").achieved).toBe(true)
    expect(find(badges, "protein-7").achieved).toBe(true)
    expect(find(badges, "litres-100").value).toBe(35)
  })

  it("counts finished weeks that stayed within the cheat meal allowance", () => {
    const entries = [
      e("2026-11-02", "water", 100),
      e("2026-11-03", "cheat_meal"),
      e("2026-11-10", "cheat_meal"),
      e("2026-11-11", "cheat_meal"),
    ]
    // Weeks of 2 Nov, 9 Nov, 16 Nov and 23 Nov are finished; 30 Nov is the current week
    const badges = computeAchievements(input({ entries }))
    expect(find(badges, "discipline-4").value).toBe(3)
  })

  it("tracks inches taken off the waist", () => {
    const blank = { chest: null, belly: null, hips: null, arms: null, thighs: null, neck: null }
    const measurements = [
      { date: "2026-09-01", waist: 44, ...blank },
      { date: "2026-10-01", waist: 41.5, ...blank },
    ]
    const badges = computeAchievements(input({ measurements }))
    expect(find(badges, "waist-2")).toMatchObject({ achieved: true, value: 2.5, unit: "in" })
    expect(find(badges, "waist-4").achieved).toBe(false)
    expect(find(badges, "measured-1").achieved).toBe(true)
  })

  it("gives zero progress with no data and orders badges by category", () => {
    const badges = computeAchievements(input({}))
    expect(badges.every((b) => !b.achieved && b.progress === 0)).toBe(true)
    expect(badges[0].category).toBe("consistency")
  })
})

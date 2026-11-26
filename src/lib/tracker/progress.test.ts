import { describe, expect, it } from "vitest"
import { summarizeDay } from "./progress"
import type { Entry } from "./types"

const goals = { water_goal_ml: 5000, protein_goal_g: 50 }
let n = 0
const e = (date: string, type: Entry["type"], amount = 0): Entry => ({
  id: String(n++),
  date,
  type,
  amount,
  created_at: "",
})

describe("summarizeDay", () => {
  it("averages task progress and caps each task at 100%", () => {
    const d = "2026-11-26"
    const s = summarizeDay(d, [
      e(d, "gym"),
      e(d, "water", 2000),
      e(d, "water", 500),
      e(d, "protein", 30),
      e(d, "protein", 30),
    ], goals)
    expect(s.percent).toBe(63)
    expect(s.doneCount).toBe(2)
    expect(s.tasks.map((t) => t.type)).toEqual(["gym", "water", "walk", "protein"])
    expect(s.tasks[1]).toMatchObject({ value: 2500, goal: 5000, progress: 0.5, done: false })
    expect(s.tasks[3]).toMatchObject({ value: 60, progress: 1, done: true })
  })

  it("ignores gym and walk entries on Sunday", () => {
    const d = "2026-11-29"
    const s = summarizeDay(d, [e(d, "gym"), e(d, "water", 5000)], goals)
    expect(s.tasks.map((t) => t.type)).toEqual(["water", "protein"])
    expect(s.percent).toBe(50)
  })

  it("ignores cheat meals and other dates", () => {
    const d = "2026-11-26"
    const s = summarizeDay(d, [e(d, "cheat_meal"), e("2026-11-25", "gym")], goals)
    expect(s.percent).toBe(0)
  })

  it("reaches 100% when everything is done", () => {
    const d = "2026-11-26"
    const s = summarizeDay(d, [
      e(d, "gym"), e(d, "walk"), e(d, "water", 5000), e(d, "protein", 50),
    ], goals)
    expect(s.percent).toBe(100)
    expect(s.doneCount).toBe(4)
  })
})

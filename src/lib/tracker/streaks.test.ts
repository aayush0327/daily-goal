import { describe, expect, it } from "vitest"
import { streaks } from "./streaks"

describe("streaks", () => {
  it("counts the current streak from today when today is complete", () => {
    const p = { "2026-11-24": 100, "2026-11-25": 100, "2026-11-26": 100 }
    expect(streaks(p, "2026-11-26")).toEqual({ current: 3, best: 3 })
  })

  it("counts from yesterday when today is not complete yet", () => {
    const p = { "2026-11-24": 100, "2026-11-25": 100, "2026-11-26": 40 }
    expect(streaks(p, "2026-11-26").current).toBe(2)
  })

  it("breaks on a missed day and tracks the best run", () => {
    const p = {
      "2026-11-18": 100, "2026-11-19": 100, "2026-11-20": 100, "2026-11-21": 100,
      "2026-11-22": 50,
      "2026-11-25": 100,
    }
    expect(streaks(p, "2026-11-26")).toEqual({ current: 1, best: 4 })
  })

  it("is zero with no complete days", () => {
    expect(streaks({}, "2026-11-26")).toEqual({ current: 0, best: 0 })
  })
})

import { describe, expect, it } from "vitest"
import { cheatMealsInWeek, weekRange } from "./week"
import type { Entry } from "./types"

describe("weekRange", () => {
  it("runs Monday to Sunday", () => {
    expect(weekRange("2026-11-29")).toEqual({ start: "2026-11-23", end: "2026-11-29" })
    expect(weekRange("2026-11-30")).toEqual({ start: "2026-11-30", end: "2026-12-06" })
    expect(weekRange("2026-11-26")).toEqual({ start: "2026-11-23", end: "2026-11-29" })
  })
})

describe("cheatMealsInWeek", () => {
  it("counts cheat meals in the date's week only", () => {
    const entries = [
      { date: "2026-11-22", type: "cheat_meal" },
      { date: "2026-11-23", type: "cheat_meal" },
      { date: "2026-11-29", type: "cheat_meal" },
      { date: "2026-11-25", type: "water" },
    ] as Entry[]
    expect(cheatMealsInWeek("2026-11-26", entries)).toBe(2)
  })
})

import { describe, expect, it } from "vitest"
import { tasksFor } from "./schedule"

describe("tasksFor", () => {
  it("only schedules water and protein on Sunday", () => {
    expect(tasksFor("2026-11-29")).toEqual(["water", "protein"])
  })

  it("schedules all four tasks on other days", () => {
    expect(tasksFor("2026-11-30")).toEqual(["gym", "water", "walk", "protein"])
  })
})

import { describe, expect, it } from "vitest"
import { weightSeries, weightStats } from "./weight"

const w = (date: string, kg: number) => ({ date, kg })

describe("weightSeries", () => {
  const entries = [
    w("2025-06-10", 82),
    w("2026-10-01", 80),
    w("2026-10-31", 79),
    w("2026-11-20", 78.5),
    w("2026-11-26", 77.9),
  ]

  it("daily shows each entry from the last 30 days", () => {
    expect(weightSeries(entries, "daily", "2026-11-26")).toEqual([
      { key: "2026-10-31", label: "31 Oct", kg: 79 },
      { key: "2026-11-20", label: "20 Nov", kg: 78.5 },
      { key: "2026-11-26", label: "26 Nov", kg: 77.9 },
    ])
  })

  it("monthly averages each of the last 12 months that has data", () => {
    expect(weightSeries(entries, "monthly", "2026-11-26")).toEqual([
      { key: "2026-10", label: "Oct 26", kg: 79.5 },
      { key: "2026-11", label: "Nov 26", kg: 78.2 },
    ])
  })

  it("yearly averages every year", () => {
    expect(weightSeries(entries, "yearly", "2026-11-26")).toEqual([
      { key: "2025", label: "2025", kg: 82 },
      { key: "2026", label: "2026", kg: 78.85 },
    ])
  })

  it("ignores entry order", () => {
    const shuffled = [entries[3], entries[0], entries[4]]
    expect(weightSeries(shuffled, "daily", "2026-11-26").map((p) => p.key)).toEqual([
      "2026-11-20",
      "2026-11-26",
    ])
  })
})

describe("weightStats", () => {
  it("reports latest, change and range over the points", () => {
    const points = [
      { key: "a", label: "", kg: 80 },
      { key: "b", label: "", kg: 81.2 },
      { key: "c", label: "", kg: 78.4 },
    ]
    expect(weightStats(points)).toEqual({ latest: 78.4, change: -1.6, min: 78.4, max: 81.2 })
  })

  it("returns null with no points", () => {
    expect(weightStats([])).toBeNull()
  })
})

describe("latestChange", () => {
  it("compares the newest entry with the one before it", async () => {
    const { latestChange } = await import("./weight")
    expect(latestChange([w("2026-11-01", 80), w("2026-11-03", 79.4)])).toBe(-0.6)
    expect(latestChange([w("2026-11-01", 80)])).toBeNull()
  })
})

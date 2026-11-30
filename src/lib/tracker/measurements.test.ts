import { describe, expect, it } from "vitest"
import { measurementComparison, measurementSeries, type Measurement } from "./measurements"

const m = (date: string, values: Partial<Measurement>): Measurement => ({
  date,
  chest: null,
  waist: null,
  belly: null,
  hips: null,
  arms: null,
  thighs: null,
  neck: null,
  ...values,
})

const entries = [
  m("2026-09-05", { chest: 110, waist: 100, arms: 36 }),
  m("2026-10-02", { chest: 108, waist: 97 }),
  m("2026-10-20", { waist: 96 }),
  m("2026-11-15", { chest: 106, waist: 94, arms: 37 }),
]

describe("measurementComparison", () => {
  it("compares this month with the previous month and the first record", () => {
    const rows = measurementComparison(entries)
    const waist = rows.find((r) => r.key === "waist")!
    expect(waist).toMatchObject({ start: 100, previous: 96, current: 94, sincePrevious: -2, sinceStart: -6 })
    const arms = rows.find((r) => r.key === "arms")!
    // October has no arm value, so "previous" falls back to the latest earlier month that has one
    expect(arms).toMatchObject({ start: 36, previous: 36, current: 37, sincePrevious: 1, sinceStart: 1 })
  })

  it("leaves values empty when a measurement was never taken", () => {
    const neck = measurementComparison(entries).find((r) => r.key === "neck")!
    expect(neck).toMatchObject({ start: null, current: null, sinceStart: null })
  })

  it("returns no rows without data", () => {
    expect(measurementComparison([])).toEqual([])
  })
})

describe("measurementSeries", () => {
  it("lists one point per date that has the measurement", () => {
    expect(measurementSeries(entries, "chest")).toEqual([
      { date: "2026-09-05", value: 110 },
      { date: "2026-10-02", value: 108 },
      { date: "2026-11-15", value: 106 },
    ])
  })
})

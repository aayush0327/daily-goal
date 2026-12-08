export const MEASUREMENT_KEYS = ["chest", "waist", "belly", "hips", "arms", "thighs", "neck"] as const
export type MeasurementKey = (typeof MEASUREMENT_KEYS)[number]

export const MEASUREMENT_LABELS: Record<MeasurementKey, string> = {
  chest: "Chest",
  waist: "Waist",
  belly: "Belly",
  hips: "Hips",
  arms: "Arms",
  thighs: "Thighs",
  neck: "Neck",
}

// Body measurements are stored and shown in inches
export const MEASUREMENT_UNIT = "in"
export const MEASUREMENT_MIN = 4
export const MEASUREMENT_MAX = 120

// All values in inches; a measurement not taken that day is null
export type Measurement = { date: string } & Record<MeasurementKey, number | null>

export type ComparisonRow = {
  key: MeasurementKey
  label: string
  start: number | null
  previous: number | null
  current: number | null
  sincePrevious: number | null
  sinceStart: number | null
}

const round1 = (n: number) => Math.round(n * 10) / 10

export function measurementSeries(entries: Measurement[], key: MeasurementKey) {
  return [...entries]
    .sort((a, b) => a.date.localeCompare(b.date))
    .filter((m) => m.date && m[key] !== null)
    .map((m) => ({ date: m.date, value: m[key] as number }))
}

// For each measurement: the first value ever, the latest value, and the latest
// value from an earlier month than the latest one
export function measurementComparison(entries: Measurement[]): ComparisonRow[] {
  if (entries.length === 0) return []

  return MEASUREMENT_KEYS.map((key) => {
    const series = measurementSeries(entries, key)
    const latest = series.at(-1)
    const earlier = latest
      ? series.filter((p) => p.date.slice(0, 7) < latest.date.slice(0, 7)).at(-1)
      : undefined

    const start = series[0]?.value ?? null
    const current = latest?.value ?? null
    const previous = earlier?.value ?? null
    return {
      key,
      label: MEASUREMENT_LABELS[key],
      start,
      previous,
      current,
      sincePrevious: current !== null && previous !== null ? round1(current - previous) : null,
      sinceStart: current !== null && start !== null ? round1(current - start) : null,
    }
  })
}

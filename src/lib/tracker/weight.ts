import { MONTHS, addDays } from "./dates"

export type WeightEntry = { date: string; kg: number }
export type WeightRange = "daily" | "monthly" | "yearly"
export type WeightPoint = { key: string; label: string; kg: number }

const round2 = (n: number) => Math.round(n * 100) / 100

function monthsBack(month: string, n: number): string {
  const [y, m] = month.split("-").map(Number)
  return new Date(Date.UTC(y, m - 1 - n, 1)).toISOString().slice(0, 7)
}

function average(groups: Map<string, number[]>, label: (key: string) => string): WeightPoint[] {
  return [...groups.keys()].sort().map((key) => {
    const values = groups.get(key)!
    return { key, label: label(key), kg: round2(values.reduce((s, v) => s + v, 0) / values.length) }
  })
}

// Daily: each entry from the last 30 days. Monthly: averages for the last
// 12 months. Yearly: averages for every year.
export function weightSeries(entries: WeightEntry[], range: WeightRange, today: string): WeightPoint[] {
  if (range === "daily") {
    const from = addDays(today, -29)
    return entries
      .filter((e) => e.date >= from && e.date <= today)
      .sort((a, b) => a.date.localeCompare(b.date))
      .map((e) => ({
        key: e.date,
        label: `${Number(e.date.slice(8))} ${MONTHS[Number(e.date.slice(5, 7)) - 1]}`,
        kg: e.kg,
      }))
  }

  const keyLength = range === "monthly" ? 7 : 4
  const from = range === "monthly" ? monthsBack(today.slice(0, 7), 11) : ""
  const groups = new Map<string, number[]>()
  for (const e of entries) {
    const key = e.date.slice(0, keyLength)
    if (key < from || e.date > today) continue
    groups.set(key, [...(groups.get(key) ?? []), e.kg])
  }

  return average(groups, (key) =>
    range === "monthly" ? `${MONTHS[Number(key.slice(5)) - 1]} ${key.slice(2, 4)}` : key
  )
}

export function weightStats(points: WeightPoint[]) {
  if (points.length === 0) return null
  const values = points.map((p) => p.kg)
  return {
    latest: values[values.length - 1],
    change: round2(values[values.length - 1] - values[0]),
    min: Math.min(...values),
    max: Math.max(...values),
  }
}

// Change from the previous recorded weight to the latest one
export function latestChange(entries: WeightEntry[]): number | null {
  const sorted = [...entries].sort((a, b) => a.date.localeCompare(b.date))
  if (sorted.length < 2) return null
  return round2(sorted[sorted.length - 1].kg - sorted[sorted.length - 2].kg)
}

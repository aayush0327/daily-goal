import { addDays } from "./dates"
import type { Measurement } from "./measurements"
import { summarizeDay } from "./progress"
import { streaks } from "./streaks"
import type { Entry, Goals } from "./types"
import { CHEAT_MEALS_PER_WEEK, weekRange } from "./week"
import type { WeightEntry } from "./weight"

export type BadgeCategory =
  | "consistency"
  | "perfect"
  | "gym"
  | "walk"
  | "water"
  | "protein"
  | "weight"
  | "body"
  | "discipline"

export type Badge = {
  id: string
  title: string
  description: string
  category: BadgeCategory
  target: number
  value: number
  unit: string
  achieved: boolean
  progress: number
}

export type AchievementInput = {
  entries: Entry[]
  goalsFor: (date: string) => Goals
  weights: WeightEntry[]
  measurements: Measurement[]
  today: string
}

type Stats = Record<
  | "bestStreak"
  | "perfectDays"
  | "gymSessions"
  | "walkKm"
  | "hydrationDays"
  | "litres"
  | "proteinDays"
  | "kgLost"
  | "weighIns"
  | "measurementLogs"
  | "waistLostIn"
  | "disciplinedWeeks",
  number
>

type Ladder = {
  key: string
  category: BadgeCategory
  stat: keyof Stats
  unit: string
  describe: (n: number) => string
  tiers: [number, string][]
}

// Badge ladders, in display order. Each tier is [target, name].
const LADDERS: Ladder[] = [
  {
    key: "streak",
    category: "consistency",
    stat: "bestStreak",
    unit: "days",
    describe: (n) => `Hit 100% for ${n} days in a row`,
    tiers: [[3, "Warm-up"], [7, "Week Warrior"], [14, "Fortnight Force"], [30, "Monthly Machine"], [60, "Iron Habit"], [100, "Centurion"], [365, "Year of Discipline"]],
  },
  {
    key: "perfect",
    category: "perfect",
    stat: "perfectDays",
    unit: "days",
    describe: (n) => (n === 1 ? "Complete every task in a day" : `Reach 100% on ${n} days`),
    tiers: [[1, "First Perfect Day"], [10, "Perfect 10"], [25, "Quarter Century"], [50, "Half Hundred"], [100, "Perfect Hundred"]],
  },
  {
    key: "gym",
    category: "gym",
    stat: "gymSessions",
    unit: "sessions",
    describe: (n) => (n === 1 ? "Log your first gym session" : `Log ${n} gym sessions`),
    tiers: [[1, "First Rep"], [10, "Gym Regular"], [25, "Iron Committed"], [50, "Gym Rat"], [100, "Century Lifter"], [250, "Iron Legend"]],
  },
  {
    key: "walk",
    category: "walk",
    stat: "walkKm",
    unit: "km",
    describe: (n) => `Walk ${n.toLocaleString("en-IN")} km in total`,
    tiers: [[25, "First Steps"], [50, "Trailblazer"], [100, "100 km Club"], [250, "Road Warrior"], [500, "Marathon Mind"], [1000, "1,000 km Legend"]],
  },
  {
    key: "hydration",
    category: "water",
    stat: "hydrationDays",
    unit: "days",
    describe: (n) => (n === 1 ? "Reach your water goal" : `Reach your water goal on ${n} days`),
    tiers: [[1, "Hydrated"], [7, "Hydration Week"], [30, "Water Wise"], [100, "Hydro Hero"]],
  },
  {
    key: "litres",
    category: "water",
    stat: "litres",
    unit: "L",
    describe: (n) => `Drink ${n.toLocaleString("en-IN")} litres in total`,
    tiers: [[100, "100 Litres"], [500, "Half a Tanker"], [1000, "1,000 Litres"]],
  },
  {
    key: "protein",
    category: "protein",
    stat: "proteinDays",
    unit: "days",
    describe: (n) => (n === 1 ? "Reach your protein goal" : `Reach your protein goal on ${n} days`),
    tiers: [[1, "Fuelled"], [7, "Protein Week"], [30, "Muscle Fuel"], [100, "Protein Pro"]],
  },
  {
    key: "weight",
    category: "weight",
    stat: "kgLost",
    unit: "kg",
    describe: (n) => `Lose ${n} kg from your starting weight`,
    tiers: [[1, "First Kilo"], [5, "First 5 kg"], [10, "10 kg Down"], [15, "15 kg Down"], [20, "20 kg Down"], [25, "25 kg Down"], [30, "30 kg Down"]],
  },
  {
    key: "weighins",
    category: "weight",
    stat: "weighIns",
    unit: "weigh-ins",
    describe: (n) => `Log your weight ${n} times`,
    tiers: [[7, "Weigh-in Week"], [30, "Scale Regular"], [100, "Data Driven"]],
  },
  {
    key: "measured",
    category: "body",
    stat: "measurementLogs",
    unit: "logs",
    describe: (n) => (n === 1 ? "Log your first body measurements" : `Log body measurements ${n} times`),
    tiers: [[1, "Measured Up"], [6, "Tracking Shape"], [12, "Transformation Journal"]],
  },
  {
    key: "waist",
    category: "body",
    stat: "waistLostIn",
    unit: "in",
    describe: (n) => `Take ${n} inches off your waist`,
    tiers: [[2, "Waist Down 2 in"], [4, "Waist Down 4 in"], [8, "Waist Down 8 in"]],
  },
  {
    key: "discipline",
    category: "discipline",
    stat: "disciplinedWeeks",
    unit: "weeks",
    describe: (n) => `Finish ${n} ${n === 1 ? "week" : "weeks"} within your cheat meal allowance`,
    tiers: [[1, "Controlled"], [4, "Disciplined Month"], [12, "Quarter of Control"], [26, "Half-Year Hold"], [52, "Year of Control"]],
  },
]

const round1 = (n: number) => Math.round(n * 10) / 10

function computeStats({ entries, goalsFor, weights, measurements, today }: AchievementInput): Stats {
  const byDate = new Map<string, Entry[]>()
  for (const e of entries) byDate.set(e.date, [...(byDate.get(e.date) ?? []), e])

  const percentByDate: Record<string, number> = {}
  let gymSessions = 0
  let walks = 0
  let hydrationDays = 0
  let proteinDays = 0
  let waterMl = 0

  for (const [date, dayEntries] of byDate) {
    const goals = goalsFor(date)
    percentByDate[date] = summarizeDay(date, dayEntries, goals).percent
    const total = (type: Entry["type"]) =>
      dayEntries.filter((e) => e.type === type).reduce((s, e) => s + e.amount, 0)
    const has = (type: Entry["type"]) => dayEntries.some((e) => e.type === type)

    if (has("gym")) gymSessions++
    if (has("walk")) walks++
    waterMl += total("water")
    if (total("water") >= goals.water_goal_ml) hydrationDays++
    if (total("protein") >= goals.protein_goal_g) proteinDays++
  }

  const sortedWeights = [...weights].sort((a, b) => a.date.localeCompare(b.date))
  const startKg = sortedWeights[0]?.kg
  const kgLost = startKg === undefined ? 0 : Math.max(0, round1(startKg - Math.min(...sortedWeights.map((w) => w.kg))))

  const waists = [...measurements]
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((m) => m.waist)
    .filter((v): v is number => v !== null)
  const waistLostIn = waists.length ? Math.max(0, round1(waists[0] - Math.min(...waists))) : 0

  return {
    bestStreak: streaks(percentByDate, today).best,
    perfectDays: Object.values(percentByDate).filter((p) => p === 100).length,
    gymSessions,
    walkKm: walks * 5,
    hydrationDays,
    litres: Math.floor(waterMl / 1000),
    proteinDays,
    kgLost,
    weighIns: weights.length,
    measurementLogs: measurements.length,
    waistLostIn,
    disciplinedWeeks: disciplinedWeeks(entries, today),
  }
}

// Finished Monday–Sunday weeks, from the first logged week to last week,
// with no more cheat meals than allowed
function disciplinedWeeks(entries: Entry[], today: string): number {
  if (entries.length === 0) return 0
  const first = entries.reduce((min, e) => (e.date < min ? e.date : min), entries[0].date)
  const cheats = new Map<string, number>()
  for (const e of entries) {
    if (e.type !== "cheat_meal") continue
    const start = weekRange(e.date).start
    cheats.set(start, (cheats.get(start) ?? 0) + 1)
  }

  const thisWeek = weekRange(today).start
  let count = 0
  for (let week = weekRange(first).start; week < thisWeek; week = addDays(week, 7)) {
    if ((cheats.get(week) ?? 0) <= CHEAT_MEALS_PER_WEEK) count++
  }
  return count
}

export function computeAchievements(input: AchievementInput): Badge[] {
  const stats = computeStats(input)
  return LADDERS.flatMap((ladder) =>
    ladder.tiers.map(([target, title]) => {
      const value = stats[ladder.stat]
      return {
        id: `${ladder.key}-${target}`,
        title,
        description: ladder.describe(target),
        category: ladder.category,
        target,
        value,
        unit: ladder.unit,
        achieved: value >= target,
        progress: Math.min(value / target, 1),
      }
    })
  )
}

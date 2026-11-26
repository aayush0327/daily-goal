import { requireUser } from "./auth"
import type { Entry, Goals } from "@/lib/tracker/types"

export const DEFAULT_GOALS: Goals = { water_goal_ml: 5000, protein_goal_g: 50 }

export async function getSettings(): Promise<Goals> {
  const { supabase, userId } = await requireUser()
  const { data } = await supabase
    .from("settings")
    .select("water_goal_ml, protein_goal_g")
    .maybeSingle()
  if (data) return data

  await supabase.from("settings").insert({ user_id: userId, ...DEFAULT_GOALS })
  return DEFAULT_GOALS
}

// Supabase caps each response at 1000 rows, so long ranges are fetched in pages
const PAGE_SIZE = 1000

export async function getEntriesRange(start: string, end: string): Promise<Entry[]> {
  const { supabase } = await requireUser()
  const all: Entry[] = []
  for (let from = 0; ; from += PAGE_SIZE) {
    const { data, error } = await supabase
      .from("entries")
      .select("id, date, type, amount, created_at")
      .gte("date", start)
      .lte("date", end)
      .order("created_at", { ascending: true })
      .order("id", { ascending: true })
      .range(from, from + PAGE_SIZE - 1)
    if (error) throw new Error(error.message)
    all.push(...data)
    if (data.length < PAGE_SIZE) return all
  }
}

// Goals saved per day; days without a row fall back to current settings
export async function getGoalsRange(
  start: string,
  end: string
): Promise<{ byDate: Record<string, Goals>; current: Goals }> {
  const { supabase } = await requireUser()
  const [current, { data, error }] = await Promise.all([
    getSettings(),
    supabase
      .from("day_goals")
      .select("date, water_goal_ml, protein_goal_g")
      .gte("date", start)
      .lte("date", end),
  ])
  if (error) throw new Error(error.message)

  const byDate: Record<string, Goals> = {}
  for (const { date, ...goals } of data) byDate[date] = goals
  return { byDate, current }
}

export async function ensureDayGoals(date: string) {
  const { supabase, userId } = await requireUser()
  const settings = await getSettings()
  await supabase
    .from("day_goals")
    .upsert(
      { user_id: userId, date, ...settings },
      { onConflict: "user_id,date", ignoreDuplicates: true }
    )
}

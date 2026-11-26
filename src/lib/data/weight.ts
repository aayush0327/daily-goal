import { requireUser } from "./auth"
import type { WeightEntry } from "@/lib/tracker/weight"

export async function getWeights(): Promise<WeightEntry[]> {
  const { supabase } = await requireUser()
  const { data, error } = await supabase
    .from("weights")
    .select("date, kg")
    .order("date", { ascending: true })
  if (error) throw new Error(error.message)
  // numeric columns come back as strings
  return data.map((row) => ({ date: row.date, kg: Number(row.kg) }))
}

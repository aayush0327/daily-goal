import { requireUser } from "./auth"
import { MEASUREMENT_KEYS, type Measurement } from "@/lib/tracker/measurements"

export async function getMeasurements(): Promise<Measurement[]> {
  const { supabase } = await requireUser()
  const { data, error } = await supabase
    .from("measurements")
    .select(`date, ${MEASUREMENT_KEYS.join(", ")}`)
    .order("date", { ascending: true })
  if (error) throw new Error(error.message)

  // numeric columns come back as strings
  return (data as unknown as Record<string, string | null>[]).map((row) => {
    const m = { date: row.date } as Measurement
    for (const key of MEASUREMENT_KEYS) m[key] = row[key] === null ? null : Number(row[key])
    return m
  })
}

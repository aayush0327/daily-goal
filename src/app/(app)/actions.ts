"use server"

import { refresh } from "next/cache"
import { redirect } from "next/navigation"
import { requireUser } from "@/lib/data/auth"
import { ensureDayGoals } from "@/lib/data/tracker"
import { isValidDate, todayIST } from "@/lib/tracker/dates"

export type ActionResult = { ok: true } | { ok: false; error: string }

function checkDate(date: string): string | null {
  if (!isValidDate(date)) return "Invalid date"
  if (date > todayIST()) return "Can't log for a future date"
  return null
}

export async function addAmount(
  date: string,
  type: "water" | "protein",
  amount: number
): Promise<ActionResult> {
  const dateError = checkDate(date)
  if (dateError) return { ok: false, error: dateError }
  if (!Number.isInteger(amount) || amount < 1 || amount > 10000) {
    return { ok: false, error: "Enter a whole number from 1 to 10,000" }
  }

  const { supabase } = await requireUser()
  await ensureDayGoals(date)
  const { error } = await supabase.from("entries").insert({ date, type, amount })
  if (error) return { ok: false, error: error.message }

  refresh()
  return { ok: true }
}

export async function setDone(
  date: string,
  type: "gym" | "walk",
  done: boolean
): Promise<ActionResult> {
  const dateError = checkDate(date)
  if (dateError) return { ok: false, error: dateError }

  const { supabase } = await requireUser()
  if (done) {
    await ensureDayGoals(date)
    const { error } = await supabase.from("entries").insert({ date, type })
    if (error) return { ok: false, error: error.message }
  } else {
    const { error } = await supabase.from("entries").delete().eq("date", date).eq("type", type)
    if (error) return { ok: false, error: error.message }
  }

  refresh()
  return { ok: true }
}

export async function logCheatMeal(date: string): Promise<ActionResult> {
  const dateError = checkDate(date)
  if (dateError) return { ok: false, error: dateError }

  const { supabase } = await requireUser()
  const { error } = await supabase.from("entries").insert({ date, type: "cheat_meal" })
  if (error) return { ok: false, error: error.message }

  refresh()
  return { ok: true }
}

export async function deleteEntry(id: string): Promise<ActionResult> {
  const { supabase } = await requireUser()
  const { error } = await supabase.from("entries").delete().eq("id", id)
  if (error) return { ok: false, error: error.message }

  refresh()
  return { ok: true }
}

export async function updateSettings(
  _prev: ActionResult | null,
  formData: FormData
): Promise<ActionResult> {
  const water = Number(formData.get("water_goal_ml"))
  const protein = Number(formData.get("protein_goal_g"))
  const valid = (n: number) => Number.isInteger(n) && n >= 1 && n <= 10000
  if (!valid(water) || !valid(protein)) {
    return { ok: false, error: "Goals must be whole numbers from 1 to 10,000" }
  }

  const { supabase, userId } = await requireUser()
  const { error } = await supabase
    .from("settings")
    .upsert({ user_id: userId, water_goal_ml: water, protein_goal_g: protein })
  if (error) return { ok: false, error: error.message }

  // New goals apply from today onward; earlier days keep the goals they had
  await supabase
    .from("day_goals")
    .update({ water_goal_ml: water, protein_goal_g: protein })
    .eq("date", todayIST())

  refresh()
  return { ok: true }
}

export async function signOut() {
  const { supabase } = await requireUser()
  await supabase.auth.signOut()
  redirect("/login")
}

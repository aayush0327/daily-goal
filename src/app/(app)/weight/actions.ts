"use server"

import { refresh } from "next/cache"
import { requireUser } from "@/lib/data/auth"
import { isValidDate, todayIST } from "@/lib/tracker/dates"
import type { ActionResult } from "../actions"

export async function saveWeight(
  _prev: ActionResult | null,
  formData: FormData
): Promise<ActionResult> {
  const date = String(formData.get("date") ?? "")
  const kg = Math.round(Number(formData.get("kg")) * 10) / 10

  if (!isValidDate(date)) return { ok: false, error: "Pick a valid date" }
  if (date > todayIST()) return { ok: false, error: "Can't log weight for a future date" }
  if (!Number.isFinite(kg) || kg < 20 || kg > 400) {
    return { ok: false, error: "Enter a weight between 20 and 400 kg" }
  }

  const { supabase, userId } = await requireUser()
  const { error } = await supabase
    .from("weights")
    .upsert({ user_id: userId, date, kg }, { onConflict: "user_id,date" })
  if (error) return { ok: false, error: error.message }

  refresh()
  return { ok: true }
}

export async function deleteWeight(date: string): Promise<ActionResult> {
  const { supabase } = await requireUser()
  const { error } = await supabase.from("weights").delete().eq("date", date)
  if (error) return { ok: false, error: error.message }

  refresh()
  return { ok: true }
}

"use server"

import { refresh } from "next/cache"
import { requireUser } from "@/lib/data/auth"
import { isValidDate, todayIST } from "@/lib/tracker/dates"
import {
  MEASUREMENT_KEYS,
  MEASUREMENT_LABELS,
  MEASUREMENT_MAX,
  MEASUREMENT_MIN,
} from "@/lib/tracker/measurements"
import type { ActionResult } from "../actions"

export async function saveMeasurements(
  _prev: ActionResult | null,
  formData: FormData
): Promise<ActionResult> {
  const date = String(formData.get("date") ?? "")
  if (!isValidDate(date)) return { ok: false, error: "Pick a valid date" }
  if (date > todayIST()) return { ok: false, error: "Can't log measurements for a future date" }

  const values: Record<string, number | null> = {}
  for (const key of MEASUREMENT_KEYS) {
    const raw = String(formData.get(key) ?? "").trim()
    if (raw === "") {
      values[key] = null
      continue
    }
    const inches = Math.round(Number(raw) * 10) / 10
    if (!Number.isFinite(inches) || inches < MEASUREMENT_MIN || inches > MEASUREMENT_MAX) {
      return {
        ok: false,
        error: `${MEASUREMENT_LABELS[key]} must be between ${MEASUREMENT_MIN} and ${MEASUREMENT_MAX} inches`,
      }
    }
    values[key] = inches
  }
  if (Object.values(values).every((v) => v === null)) {
    return { ok: false, error: "Enter at least one measurement" }
  }

  const { supabase, userId } = await requireUser()
  const { error } = await supabase
    .from("measurements")
    .upsert({ user_id: userId, date, ...values }, { onConflict: "user_id,date" })
  if (error) return { ok: false, error: error.message }

  refresh()
  return { ok: true }
}

export async function deleteMeasurements(date: string): Promise<ActionResult> {
  const { supabase } = await requireUser()
  const { error } = await supabase.from("measurements").delete().eq("date", date)
  if (error) return { ok: false, error: error.message }

  refresh()
  return { ok: true }
}

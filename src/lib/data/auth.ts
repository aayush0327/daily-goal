import { redirect } from "next/navigation"
import { connection } from "next/server"
import { createClient } from "@/lib/supabase/server"

// Returns a Supabase client and the signed-in user's id, or redirects to /login.
// User data is always per request, so this also opts out of prerendering.
export async function requireUser() {
  await connection()
  const supabase = await createClient()
  const { data } = await supabase.auth.getClaims()
  const userId = data?.claims?.sub
  if (!userId) redirect("/login")
  const email = typeof data.claims.email === "string" ? data.claims.email : null
  return { supabase, userId, email }
}

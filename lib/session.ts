import "server-only"

import { createClient } from "@/lib/supabase/server"

export type SessionUser = {
  uid: string
  email?: string
  name?: string
}

export function isAdminUser(user: SessionUser | null | undefined) {
  if (!user?.email) return false
  const allowed = (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((value) => value.trim().toLowerCase())
    .filter(Boolean)
  return allowed.includes(user.email.toLowerCase())
}

export async function getSessionUser(): Promise<SessionUser | null> {
  const supabase = await createClient()
  const { data, error } = await supabase.auth.getUser()
  const user = data.user
  if (error || !user?.email || !user.email_confirmed_at) return null
  const name = user.user_metadata?.name
  return {
    uid: user.id,
    email: user.email,
    name: typeof name === "string" ? name : undefined,
  }
}

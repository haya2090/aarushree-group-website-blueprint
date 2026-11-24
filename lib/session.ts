import "server-only"

import { cookies } from "next/headers"
import type { DecodedIdToken } from "firebase-admin/auth"
import { FirebaseNotConfiguredError, getFirebaseAdmin } from "@/lib/firebase-admin"

export const sessionCookieName = "aarushree_session"
export const sessionDurationMs = 5 * 24 * 60 * 60 * 1000

export function isAdminPhone(phoneNumber?: string) {
  if (!phoneNumber) return false
  const allowed = (process.env.FIREBASE_ADMIN_PHONE_NUMBERS ?? "")
    .split(",")
    .map((value) => value.trim().replace(/\s/g, ""))
    .filter(Boolean)
  return allowed.includes(phoneNumber)
}

export async function getSessionUser(): Promise<DecodedIdToken | null> {
  try {
    const cookieStore = await cookies()
    const cookie = cookieStore.get(sessionCookieName)?.value
    if (!cookie) return null
    const { auth } = getFirebaseAdmin()
    return await auth.verifySessionCookie(cookie, true)
  } catch (error) {
    if (error instanceof FirebaseNotConfiguredError) return null
    return null
  }
}

import { NextResponse } from "next/server"
import { FirebaseNotConfiguredError } from "@/lib/firebase-admin"

export function apiError(error: unknown) {
  if (error instanceof FirebaseNotConfiguredError) {
    return NextResponse.json({ error: "Firebase is not configured yet. Add the Firebase project settings in Vercel Vars." }, { status: 503 })
  }
  return NextResponse.json({ error: "The request could not be completed." }, { status: 500 })
}

export function isSameOrigin(request: Request) {
  const origin = request.headers.get("origin")
  if (!origin) return false
  try {
    return new URL(origin).origin === new URL(request.url).origin
  } catch {
    return false
  }
}

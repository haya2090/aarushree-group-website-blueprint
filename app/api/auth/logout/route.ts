import { cookies } from "next/headers"
import { NextResponse } from "next/server"
import { apiError, isSameOrigin } from "@/lib/api-response"
import { getFirebaseAdmin } from "@/lib/firebase-admin"
import { sessionCookieName } from "@/lib/session"

export const runtime = "nodejs"

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return NextResponse.json({ error: "Request origin is not allowed." }, { status: 403 })
  try {
    const cookieStore = await cookies()
    const cookie = cookieStore.get(sessionCookieName)?.value
    if (cookie) {
      try {
        const { auth } = getFirebaseAdmin()
        const decoded = await auth.verifySessionCookie(cookie)
        await auth.revokeRefreshTokens(decoded.uid)
      } catch {
        // Clearing a stale cookie is safe even when Firebase cannot verify it.
      }
    }
    cookieStore.set(sessionCookieName, "", { httpOnly: true, secure: process.env.NODE_ENV === "production" || request.headers.get("x-forwarded-proto") === "https", sameSite: "lax", path: "/", maxAge: 0 })
    return NextResponse.json({ success: true })
  } catch (error) {
    return apiError(error)
  }
}

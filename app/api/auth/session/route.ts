import { cookies } from "next/headers"
import { NextResponse } from "next/server"
import { z } from "zod"
import { getFirebaseAdmin } from "@/lib/firebase-admin"
import { apiError, isSameOrigin } from "@/lib/api-response"
import { isAdminPhone, sessionCookieName, sessionDurationMs } from "@/lib/session"

export const runtime = "nodejs"
const sessionSchema = z.object({ idToken: z.string().min(20).max(10000), name: z.string().trim().max(100).optional(), email: z.union([z.string().trim().email().max(160), z.literal("")]).optional() })

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return NextResponse.json({ error: "Request origin is not allowed." }, { status: 403 })
  try {
    const body = sessionSchema.parse(await request.json())
    const { auth, db } = getFirebaseAdmin()
    const decoded = await auth.verifyIdToken(body.idToken, true)
    const hasVerifiedPhone = Boolean(decoded.phone_number)
    const hasVerifiedEmail = Boolean(decoded.email && decoded.email_verified)
    if (!hasVerifiedPhone && !hasVerifiedEmail) return NextResponse.json({ error: "Verify your email address to open your dashboard." }, { status: 403 })
    const userRef = db.collection("users").doc(decoded.uid)
    const current = await userRef.get()
    const profileName = body.name?.trim() || decoded.name || current.data()?.name || ""
    await userRef.set({
      uid: decoded.uid,
      phone: decoded.phone_number ?? "",
      name: profileName,
      email: body.email?.trim() || decoded.email || current.data()?.email || "",
      admin: isAdminPhone(decoded.phone_number),
      createdAt: current.exists ? current.data()?.createdAt : new Date(),
      updatedAt: new Date(),
    }, { merge: true })
    const session = await auth.createSessionCookie(body.idToken, { expiresIn: sessionDurationMs })
    const cookieStore = await cookies()
    cookieStore.set(sessionCookieName, session, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production" || request.headers.get("x-forwarded-proto") === "https",
      sameSite: "lax",
      path: "/",
      maxAge: sessionDurationMs / 1000,
    })
    return NextResponse.json({ user: { uid: decoded.uid, phone: decoded.phone_number ?? "", name: profileName, isAdmin: isAdminPhone(decoded.phone_number) } })
  } catch (error) {
    if (error instanceof z.ZodError) return NextResponse.json({ error: "Please check your sign-in details." }, { status: 400 })
    if (error && typeof error === "object" && "code" in error && String(error.code).startsWith("auth/")) return NextResponse.json({ error: "Your verification session has expired. Log in again to continue." }, { status: 401 })
    return apiError(error)
  }
}

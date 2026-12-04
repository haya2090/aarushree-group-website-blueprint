import { NextResponse } from "next/server"
import { getFirebaseAdmin } from "@/lib/firebase-admin"
import { apiError } from "@/lib/api-response"
import { getSessionUser, isAdminPhone } from "@/lib/session"

export const runtime = "nodejs"

export async function GET() {
  try {
    const session = await getSessionUser()
    if (!session) return NextResponse.json({ user: null }, { status: 401 })
    const { db } = getFirebaseAdmin()
    const profile = await db.collection("users").doc(session.uid).get()
    return NextResponse.json({ user: { uid: session.uid, phone: session.phone_number ?? "", name: profile.data()?.name ?? session.name ?? "", email: profile.data()?.email ?? session.email ?? "", isAdmin: isAdminPhone(session.phone_number) } })
  } catch (error) {
    return apiError(error)
  }
}

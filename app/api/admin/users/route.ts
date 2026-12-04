import { NextResponse } from "next/server"
import { apiError } from "@/lib/api-response"
import { getFirebaseAdmin } from "@/lib/firebase-admin"
import { serializeFirestoreValue } from "@/lib/firestore-json"
import { getSessionUser, isAdminPhone } from "@/lib/session"

export const runtime = "nodejs"

export async function GET() {
  try {
    const session = await getSessionUser()
    if (!session || !isAdminPhone(session.phone_number)) return NextResponse.json({ error: "Admin access required." }, { status: 403 })
    const { db } = getFirebaseAdmin()
    const snapshot = await db.collection("users").limit(500).get()
    const users = snapshot.docs.map((doc) => ({ uid: doc.id, ...serializeFirestoreValue(doc.data()) as Record<string, unknown> }))
    return NextResponse.json({ users })
  } catch (error) {
    return apiError(error)
  }
}

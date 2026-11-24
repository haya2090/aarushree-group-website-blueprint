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
    const snapshot = await db.collection("propertyVisits").limit(300).get()
    const visits = snapshot.docs.map((doc) => ({ id: doc.id, ...serializeFirestoreValue(doc.data()) as Record<string, unknown> } as { id: string; requestedDate?: unknown })).sort((a, b) => String(a.requestedDate ?? "").localeCompare(String(b.requestedDate ?? "")))
    return NextResponse.json({ visits })
  } catch (error) {
    return apiError(error)
  }
}

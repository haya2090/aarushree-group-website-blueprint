import { NextResponse } from "next/server"
import { apiError } from "@/lib/api-response"
import { getFirebaseAdmin } from "@/lib/firebase-admin"
import { serializeFirestoreValue } from "@/lib/firestore-json"
import { getSessionUser, isAdminPhone } from "@/lib/session"

export const runtime = "nodejs"

export async function GET(request: Request) {
  try {
    const session = await getSessionUser()
    if (!session || !isAdminPhone(session.phone_number)) return NextResponse.json({ error: "Admin access required." }, { status: 403 })
    const status = new URL(request.url).searchParams.get("status")
    const { db } = getFirebaseAdmin()
    let query = db.collection("enquiries").limit(300)
    if (status && status !== "all") query = db.collection("enquiries").where("status", "==", status).limit(300)
    const result = await query.get()
    const enquiries = result.docs.map((doc) => ({ id: doc.id, ...serializeFirestoreValue(doc.data()) as Record<string, unknown> } as { id: string; createdAt?: unknown })).sort((a, b) => String(b.createdAt ?? "").localeCompare(String(a.createdAt ?? "")))
    return NextResponse.json({ enquiries })
  } catch (error) {
    return apiError(error)
  }
}

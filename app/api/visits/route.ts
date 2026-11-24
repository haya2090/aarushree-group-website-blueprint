import { NextResponse } from "next/server"
import { z } from "zod"
import { apiError } from "@/lib/api-response"
import { getFirebaseAdmin } from "@/lib/firebase-admin"
import { serializeFirestoreValue } from "@/lib/firestore-json"
import { visitSchema } from "@/lib/property-schema"
import { getSessionUser } from "@/lib/session"

export const runtime = "nodejs"

export async function GET() {
  try {
    const session = await getSessionUser()
    if (!session) return NextResponse.json({ error: "Sign in to view your visits." }, { status: 401 })
    const { db } = getFirebaseAdmin()
    const results = await db.collection("propertyVisits").where("userId", "==", session.uid).limit(100).get()
    const visits = results.docs.map((doc) => ({ id: doc.id, ...serializeFirestoreValue(doc.data()) as Record<string, unknown> } as { id: string; createdAt?: unknown }))
    visits.sort((a, b) => String(b.createdAt ?? "").localeCompare(String(a.createdAt ?? "")))
    return NextResponse.json({ visits })
  } catch (error) {
    return apiError(error)
  }
}

export async function POST(request: Request) {
  try {
    const session = await getSessionUser()
    if (!session) return NextResponse.json({ error: "Sign in to request a property visit." }, { status: 401 })
    const input = visitSchema.parse(await request.json())
    const requestedDate = new Date(`${input.requestedDate}T00:00:00`)
    const today = new Date(); today.setHours(0, 0, 0, 0)
    if (requestedDate < today || requestedDate.getTime() > today.getTime() + 90 * 24 * 60 * 60 * 1000) {
      return NextResponse.json({ error: "Choose a visit date within the next 90 days." }, { status: 400 })
    }
    const { db } = getFirebaseAdmin()
    const property = await db.collection("properties").doc(input.propertyId).get()
    if (!property.exists || property.data()?.availability !== "available") return NextResponse.json({ error: "This property is no longer available." }, { status: 404 })
    const profile = await db.collection("users").doc(session.uid).get()
    const ref = db.collection("propertyVisits").doc()
    await ref.set({ ...input, propertyTitle: property.data()?.title, userId: session.uid, userName: profile.data()?.name ?? session.name ?? "", phone: session.phone_number, status: "Requested", createdAt: new Date(), updatedAt: new Date() })
    return NextResponse.json({ success: true, visitId: ref.id }, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) return NextResponse.json({ error: "Please check your visit request." }, { status: 400 })
    return apiError(error)
  }
}

import { NextResponse } from "next/server"
import { z } from "zod"
import { apiError } from "@/lib/api-response"
import { getFirebaseAdmin } from "@/lib/firebase-admin"
import { getSessionUser } from "@/lib/session"

export const runtime = "nodejs"
const favouriteSchema = z.object({ propertyId: z.string().min(1).max(100), saved: z.boolean() })

export async function GET() {
  try {
    const session = await getSessionUser()
    if (!session) return NextResponse.json({ error: "Sign in to view saved properties." }, { status: 401 })
    const { db } = getFirebaseAdmin()
    const saved = await db.collection("users").doc(session.uid).collection("savedProperties").get()
    return NextResponse.json({ propertyIds: saved.docs.map((doc) => doc.id) })
  } catch (error) {
    return apiError(error)
  }
}

export async function POST(request: Request) {
  try {
    const session = await getSessionUser()
    if (!session) return NextResponse.json({ error: "Sign in to save properties." }, { status: 401 })
    const { propertyId, saved } = favouriteSchema.parse(await request.json())
    const { db } = getFirebaseAdmin()
    const property = await db.collection("properties").doc(propertyId).get()
    if (!property.exists) return NextResponse.json({ error: "Property not found." }, { status: 404 })
    const ref = db.collection("users").doc(session.uid).collection("savedProperties").doc(propertyId)
    if (saved) await ref.set({ propertyId, savedAt: new Date() })
    else await ref.delete()
    return NextResponse.json({ success: true, saved })
  } catch (error) {
    if (error instanceof z.ZodError) return NextResponse.json({ error: "Invalid property selection." }, { status: 400 })
    return apiError(error)
  }
}

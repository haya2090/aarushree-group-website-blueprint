import { NextResponse } from "next/server"
import { z } from "zod"
import { apiError } from "@/lib/api-response"
import { getFirebaseAdmin } from "@/lib/firebase-admin"
import { serializeFirestoreValue } from "@/lib/firestore-json"
import { getSessionUser, isAdminPhone } from "@/lib/session"

export const runtime = "nodejs"
const reviewSchema = z.object({ name: z.string().trim().min(2).max(100), quote: z.string().trim().min(20).max(1200), propertyTitle: z.string().trim().max(160).default(""), rating: z.coerce.number().int().min(1).max(5).optional(), approved: z.boolean().default(false) })

export async function GET() {
  try {
    const session = await getSessionUser()
    if (!session || !isAdminPhone(session.phone_number)) return NextResponse.json({ error: "Admin access required." }, { status: 403 })
    const { db } = getFirebaseAdmin()
    const snapshot = await db.collection("testimonials").limit(100).get()
    return NextResponse.json({ testimonials: snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })) })
  } catch (error) {
    return apiError(error)
  }
}

export async function POST(request: Request) {
  try {
    const session = await getSessionUser()
    if (!session || !isAdminPhone(session.phone_number)) return NextResponse.json({ error: "Admin access required." }, { status: 403 })
    const input = reviewSchema.parse(await request.json())
    const { db } = getFirebaseAdmin()
    const doc = await db.collection("testimonials").add({ ...input, createdAt: new Date(), createdBy: session.uid })
    return NextResponse.json({ id: doc.id }, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) return NextResponse.json({ error: "Check the review details." }, { status: 400 })
    return apiError(error)
  }
}

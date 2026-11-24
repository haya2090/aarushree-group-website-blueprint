import { NextResponse } from "next/server"
import { z } from "zod"
import { apiError } from "@/lib/api-response"
import { getFirebaseAdmin } from "@/lib/firebase-admin"
import { getSessionUser, isAdminPhone } from "@/lib/session"

export const runtime = "nodejs"
const reviewUpdateSchema = z.object({ approved: z.boolean().optional(), name: z.string().trim().min(2).max(100).optional(), quote: z.string().trim().min(20).max(1200).optional() })

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getSessionUser()
    if (!session || !isAdminPhone(session.phone_number)) return NextResponse.json({ error: "Admin access required." }, { status: 403 })
    const { id } = await params
    const input = reviewUpdateSchema.parse(await request.json())
    const { db } = getFirebaseAdmin()
    const ref = db.collection("testimonials").doc(id)
    if (!(await ref.get()).exists) return NextResponse.json({ error: "Review not found." }, { status: 404 })
    await ref.update({ ...input, updatedAt: new Date() })
    return NextResponse.json({ success: true })
  } catch (error) {
    if (error instanceof z.ZodError) return NextResponse.json({ error: "Check the review details." }, { status: 400 })
    return apiError(error)
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getSessionUser()
    if (!session || !isAdminPhone(session.phone_number)) return NextResponse.json({ error: "Admin access required." }, { status: 403 })
    const { id } = await params
    const { db } = getFirebaseAdmin()
    await db.collection("testimonials").doc(id).delete()
    return NextResponse.json({ success: true })
  } catch (error) {
    return apiError(error)
  }
}

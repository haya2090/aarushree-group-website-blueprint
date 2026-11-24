import { NextResponse } from "next/server"
import { z } from "zod"
import { apiError } from "@/lib/api-response"
import { getFirebaseAdmin } from "@/lib/firebase-admin"
import { getSessionUser, isAdminPhone } from "@/lib/session"

export const runtime = "nodejs"
const updateSchema = z.object({ status: z.enum(["New", "Contacted", "Follow-up", "Visit Scheduled", "Closed"]), internalNotes: z.string().trim().max(2000).optional() })

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getSessionUser()
    if (!session || !isAdminPhone(session.phone_number)) return NextResponse.json({ error: "Admin access required." }, { status: 403 })
    const { id } = await params
    const input = updateSchema.parse(await request.json())
    const { db } = getFirebaseAdmin()
    const ref = db.collection("enquiries").doc(id)
    if (!(await ref.get()).exists) return NextResponse.json({ error: "Enquiry not found." }, { status: 404 })
    await ref.update({ ...input, updatedAt: new Date() })
    return NextResponse.json({ success: true })
  } catch (error) {
    if (error instanceof z.ZodError) return NextResponse.json({ error: "Invalid enquiry update." }, { status: 400 })
    return apiError(error)
  }
}

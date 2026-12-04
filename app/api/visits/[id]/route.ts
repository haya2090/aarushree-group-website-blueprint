import { NextResponse } from "next/server"
import { z } from "zod"
import { apiError } from "@/lib/api-response"
import { getFirebaseAdmin } from "@/lib/firebase-admin"
import { getSessionUser } from "@/lib/session"

export const runtime = "nodejs"
const rescheduleSchema = z.object({ requestedDate: z.string().date(), requestedTime: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/) })

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getSessionUser()
    if (!session) return NextResponse.json({ error: "Sign in to update your visit." }, { status: 401 })
    const { id } = await params
    const input = rescheduleSchema.parse(await request.json())
    const requestedDate = new Date(`${input.requestedDate}T00:00:00`)
    const today = new Date(); today.setHours(0, 0, 0, 0)
    if (requestedDate < today || requestedDate.getTime() > today.getTime() + 90 * 24 * 60 * 60 * 1000) return NextResponse.json({ error: "Choose a date within the next 90 days." }, { status: 400 })
    const { db } = getFirebaseAdmin()
    const ref = db.collection("propertyVisits").doc(id)
    const doc = await ref.get()
    if (!doc.exists || doc.data()?.userId !== session.uid) return NextResponse.json({ error: "Visit request not found." }, { status: 404 })
    if (["Completed", "Cancelled"].includes(doc.data()?.status)) return NextResponse.json({ error: "This visit can no longer be changed." }, { status: 409 })
    await ref.update({ ...input, status: "Reschedule requested", updatedAt: new Date() })
    return NextResponse.json({ success: true })
  } catch (error) {
    if (error instanceof z.ZodError) return NextResponse.json({ error: "Check the visit date and time." }, { status: 400 })
    return apiError(error)
  }
}

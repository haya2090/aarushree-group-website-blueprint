import { NextResponse } from "next/server"
import { z } from "zod"
import { apiError } from "@/lib/api-response"
import { getFirebaseAdmin } from "@/lib/firebase-admin"
import { getSessionUser, isAdminPhone } from "@/lib/session"

export const runtime = "nodejs"
const statusSchema = z.object({ status: z.enum(["Requested", "Confirmed", "Reschedule requested", "Completed", "Cancelled"]) })

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getSessionUser()
    if (!session || !isAdminPhone(session.phone_number)) return NextResponse.json({ error: "Admin access required." }, { status: 403 })
    const { id } = await params
    const input = statusSchema.parse(await request.json())
    const { db } = getFirebaseAdmin()
    const ref = db.collection("propertyVisits").doc(id)
    if (!(await ref.get()).exists) return NextResponse.json({ error: "Visit request not found." }, { status: 404 })
    await ref.update({ status: input.status, updatedAt: new Date() })
    return NextResponse.json({ success: true })
  } catch (error) {
    if (error instanceof z.ZodError) return NextResponse.json({ error: "Invalid visit status." }, { status: 400 })
    return apiError(error)
  }
}

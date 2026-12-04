import { NextResponse } from "next/server"
import { z } from "zod"
import { apiError } from "@/lib/api-response"
import { getFirebaseAdmin } from "@/lib/firebase-admin"
import { propertySchema } from "@/lib/property-schema"
import { getSessionUser, isAdminPhone } from "@/lib/session"

export const runtime = "nodejs"

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getSessionUser()
    if (!session || !isAdminPhone(session.phone_number)) return NextResponse.json({ error: "Admin access required." }, { status: 403 })
    const { id } = await params
    const input = propertySchema.partial().parse(await request.json())
    const { db } = getFirebaseAdmin()
    const ref = db.collection("properties").doc(id)
    const doc = await ref.get()
    if (!doc.exists) return NextResponse.json({ error: "Property not found." }, { status: 404 })
    await ref.update({ ...input, updatedAt: new Date() })
    return NextResponse.json({ success: true })
  } catch (error) {
    if (error instanceof z.ZodError) return NextResponse.json({ error: "Check the property details and try again.", issues: error.issues }, { status: 400 })
    return apiError(error)
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getSessionUser()
    if (!session || !isAdminPhone(session.phone_number)) return NextResponse.json({ error: "Admin access required." }, { status: 403 })
    const { id } = await params
    const { db } = getFirebaseAdmin()
    await db.collection("properties").doc(id).delete()
    return NextResponse.json({ success: true })
  } catch (error) {
    return apiError(error)
  }
}

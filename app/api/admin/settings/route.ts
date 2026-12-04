import { NextResponse } from "next/server"
import { z } from "zod"
import { apiError } from "@/lib/api-response"
import { defaultBusinessSettings } from "@/lib/site-settings"
import { getFirebaseAdmin } from "@/lib/firebase-admin"
import { getSessionUser, isAdminPhone } from "@/lib/session"

export const runtime = "nodejs"
const settingsSchema = z.object({
  phonePrimary: z.string().trim().max(30),
  phoneSecondary: z.string().trim().max(30),
  email: z.string().trim().email().max(160),
  whatsapp: z.string().trim().regex(/^\d{10,15}$/),
  address: z.string().trim().min(10).max(300),
  officeHours: z.string().trim().min(3).max(80),
  focusAreas: z.array(z.string().trim().min(2).max(80)).min(1).max(20),
})

export async function GET() {
  try {
    const session = await getSessionUser()
    if (!session || !isAdminPhone(session.phone_number)) return NextResponse.json({ error: "Admin access required." }, { status: 403 })
    const { db } = getFirebaseAdmin()
    const doc = await db.collection("settings").doc("site").get()
    return NextResponse.json({ settings: { ...defaultBusinessSettings, ...doc.data() } })
  } catch (error) {
    return apiError(error)
  }
}

export async function PATCH(request: Request) {
  try {
    const session = await getSessionUser()
    if (!session || !isAdminPhone(session.phone_number)) return NextResponse.json({ error: "Admin access required." }, { status: 403 })
    const settings = settingsSchema.parse(await request.json())
    const { db } = getFirebaseAdmin()
    await db.collection("settings").doc("site").set({ ...settings, updatedAt: new Date(), updatedBy: session.uid }, { merge: true })
    return NextResponse.json({ success: true })
  } catch (error) {
    if (error instanceof z.ZodError) return NextResponse.json({ error: "Check the business settings and try again." }, { status: 400 })
    return apiError(error)
  }
}

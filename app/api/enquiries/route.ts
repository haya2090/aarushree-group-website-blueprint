import { createHash } from "node:crypto"
import { NextResponse } from "next/server"
import { z } from "zod"
import { apiError } from "@/lib/api-response"
import { getFirebaseAdmin } from "@/lib/firebase-admin"
import { enquirySchema } from "@/lib/property-schema"
import { getSessionUser } from "@/lib/session"

export const runtime = "nodejs"

export async function POST(request: Request) {
  try {
    const input = enquirySchema.parse(await request.json())
    const { db } = getFirebaseAdmin()
    const session = await getSessionUser()
    const property = input.propertyId ? await db.collection("properties").doc(input.propertyId).get() : null
    if (input.propertyId && (!property?.exists || property.data()?.availability !== "available")) {
      return NextResponse.json({ error: "This property is no longer available." }, { status: 404 })
    }
    const forwardedIp = request.headers.get("x-vercel-forwarded-for") ?? request.headers.get("x-real-ip") ?? request.headers.get("x-forwarded-for")?.split(",")[0] ?? "unknown"
    const day = new Date().toISOString().slice(0, 10)
    const rateId = createHash("sha256").update(`${forwardedIp}:${day}`).digest("hex")
    const rateRef = db.collection("enquiryRateLimits").doc(rateId)
    await db.runTransaction(async (transaction) => {
      const current = await transaction.get(rateRef)
      if ((current.data()?.count ?? 0) >= 5) throw new Error("ENQUIRY_RATE_LIMIT")
      transaction.set(rateRef, { count: (current.data()?.count ?? 0) + 1, day, expiresAt: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000) }, { merge: true })
    })
    const profile = session ? await db.collection("users").doc(session.uid).get() : null
    const now = new Date()
    const enquiryRef = db.collection("enquiries").doc()
    await enquiryRef.set({
      ...input,
      email: input.email || profile?.data()?.email || session?.email || "",
      name: input.name || profile?.data()?.name || "",
      phone: input.phone || session?.phone_number || "",
      propertyTitle: property?.data()?.title ?? input.propertyTitle ?? "General enquiry",
      userId: session?.uid ?? null,
      status: "New",
      internalNotes: "",
      createdAt: now,
      updatedAt: now,
      source: "website",
    })
    return NextResponse.json({ success: true, enquiryId: enquiryRef.id }, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) return NextResponse.json({ error: "Please check the enquiry details and try again." }, { status: 400 })
    if (error instanceof Error && error.message === "ENQUIRY_RATE_LIMIT") return NextResponse.json({ error: "Too many enquiries from this connection. Please try again tomorrow." }, { status: 429 })
    return apiError(error)
  }
}

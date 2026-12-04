import { randomUUID } from "node:crypto"
import { NextResponse } from "next/server"
import { z } from "zod"
import { apiError } from "@/lib/api-response"
import { getFirebaseAdmin } from "@/lib/firebase-admin"
import { propertySchema } from "@/lib/property-schema"
import { getSessionUser, isAdminPhone } from "@/lib/session"
import { filterProperties, serializeProperty } from "@/lib/property-data"

export const runtime = "nodejs"

async function requireAdmin() {
  const session = await getSessionUser()
  return session && isAdminPhone(session.phone_number) ? session : null
}

export async function GET(request: Request) {
  try {
    if (!await requireAdmin()) return NextResponse.json({ error: "Admin access required." }, { status: 403 })
    const { db } = getFirebaseAdmin()
    const snapshot = await db.collection("properties").limit(500).get()
    const params = new URL(request.url).searchParams
    const search = params.get("q")?.trim().toLowerCase()
    const records = snapshot.docs.map(serializeProperty).filter((property) => {
      if (!search) return true
      return `${property.title} ${property.city} ${property.locality} ${property.propertyCode}`.toLowerCase().includes(search)
    })
    records.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    return NextResponse.json({ properties: records })
  } catch (error) {
    return apiError(error)
  }
}

export async function POST(request: Request) {
  try {
    if (!await requireAdmin()) return NextResponse.json({ error: "Admin access required." }, { status: 403 })
    const input = propertySchema.parse(await request.json())
    const { db } = getFirebaseAdmin()
    const id = randomUUID()
    const propertyCode = `AAR-${Date.now().toString().slice(-7)}`
    const now = new Date()
    await db.collection("properties").doc(id).set({ ...input, propertyCode, createdAt: now, updatedAt: now })
    return NextResponse.json({ property: { ...input, id, propertyCode, createdAt: now.toISOString(), updatedAt: now.toISOString() } }, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) return NextResponse.json({ error: "Check the property details and try again.", issues: error.issues }, { status: 400 })
    return apiError(error)
  }
}

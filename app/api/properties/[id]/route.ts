import { NextResponse } from "next/server"
import { apiError } from "@/lib/api-response"
import { getFirebaseAdmin } from "@/lib/firebase-admin"
import { serializeProperty } from "@/lib/property-data"

export const runtime = "nodejs"

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const { db } = getFirebaseAdmin()
    const doc = await db.collection("properties").doc(id).get()
    if (!doc.exists || doc.data()?.availability !== "available") {
      return NextResponse.json({ error: "This property is no longer available." }, { status: 404 })
    }
    return NextResponse.json({ property: serializeProperty(doc) })
  } catch (error) {
    return apiError(error)
  }
}

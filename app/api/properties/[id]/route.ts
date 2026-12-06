import { NextResponse } from "next/server"
import { apiError } from "@/lib/api-response"
import { getPropertyById } from "@/lib/property-data"

export const runtime = "nodejs"

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const property = await getPropertyById(id)
    if (!property) {
      return NextResponse.json({ error: "This property is no longer available." }, { status: 404 })
    }
    return NextResponse.json({ property })
  } catch (error) {
    return apiError(error)
  }
}

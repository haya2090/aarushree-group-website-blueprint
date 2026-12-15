import { randomUUID } from "node:crypto"
import { NextResponse } from "next/server"
import { z } from "zod"
import { apiError } from "@/lib/api-response"
import { createClient } from "@/lib/supabase/server"
import { propertySchema } from "@/lib/property-schema"
import { getSessionUser, isAdminUser } from "@/lib/session"
import { serializeProperty } from "@/lib/property-data"

export const runtime = "nodejs"

async function requireAdmin() {
  const session = await getSessionUser()
  return session && isAdminUser(session) ? session : null
}

export async function GET(request: Request) {
  try {
    if (!await requireAdmin()) {
      return NextResponse.json({ error: "Admin access required." }, { status: 403 })
    }

    const supabase = await createClient()
    const { data, error } = await supabase
      .from("properties")
      .select("*")
      .order("updated_at", { ascending: false })
      .limit(500)

    if (error) throw error

    const search = new URL(request.url).searchParams.get("q")?.trim().toLowerCase()
    const records = (data ?? []).map(serializeProperty).filter((property) => {
      if (!search) return true
      return `${property.title} ${property.city} ${property.locality} ${property.propertyCode}`
        .toLowerCase()
        .includes(search)
    })

    return NextResponse.json({ properties: records })
  } catch (error) {
    return apiError(error)
  }
}

export async function POST(request: Request) {
  try {
    if (!await requireAdmin()) {
      return NextResponse.json({ error: "Admin access required." }, { status: 403 })
    }

    const input = propertySchema.parse(await request.json())
    const supabase = await createClient()
    const now = new Date().toISOString()
    const id = randomUUID()
    const propertyCode = `AAR-${Date.now().toString().slice(-7)}`

    const { data, error } = await supabase
      .from("properties")
      .insert({
        id,
        property_code: propertyCode,
        title: input.title,
        purpose: input.purpose,
        category: input.category,
        city: input.city,
        locality: input.locality,
        address: input.address,
        price_inr: input.priceInr,
        bedrooms: input.bedrooms,
        bathrooms: input.bathrooms,
        area_sq_ft: input.areaSqFt,
        furnishing: input.furnishing,
        description: input.description,
        amenities: input.amenities,
        images: input.images,
        availability: input.availability,
        featured: input.featured,
        created_at: now,
        updated_at: now,
      })
      .select("*")
      .single()

    if (error) throw error

    return NextResponse.json({ property: serializeProperty(data) }, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({
        error: "Check the property details and try again.",
        issues: error.issues,
      }, { status: 400 })
    }
    return apiError(error)
  }
}

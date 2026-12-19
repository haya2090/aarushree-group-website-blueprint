import { NextResponse } from "next/server"
import { z } from "zod"
import { apiError } from "@/lib/api-response"
import { createClient } from "@/lib/supabase/server"
import { propertySchema } from "@/lib/property-schema"
import { getSessionUser, isAdminUser } from "@/lib/session"

export const runtime = "nodejs"

const fieldMap: Record<string, string> = {
  title: "title",
  purpose: "purpose",
  category: "category",
  city: "city",
  locality: "locality",
  address: "address",
  priceInr: "price_inr",
  bedrooms: "bedrooms",
  bathrooms: "bathrooms",
  areaSqFt: "area_sq_ft",
  furnishing: "furnishing",
  description: "description",
  amenities: "amenities",
  images: "images",
  availability: "availability",
  featured: "featured",
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const session = await getSessionUser()

    if (!session || !isAdminUser(session)) {
      return NextResponse.json(
        { error: "Admin access required." },
        { status: 403 },
      )
    }

    const { id } = await params
    const input = propertySchema.partial().parse(await request.json())

    const updateData = Object.fromEntries(
      Object.entries(input).map(([key, value]) => [
        fieldMap[key],
        value,
      ]),
    )

    updateData.updated_at = new Date().toISOString()

    const supabase = await createClient()

    const { data: property, error: fetchError } = await supabase
      .from("properties")
      .select("id")
      .eq("id", id)
      .maybeSingle()

    if (fetchError) throw fetchError

    if (!property) {
      return NextResponse.json(
        { error: "Property not found." },
        { status: 404 },
      )
    }

    const { error: updateError } = await supabase
      .from("properties")
      .update(updateData)
      .eq("id", id)

    if (updateError) throw updateError

    return NextResponse.json({ success: true })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          error: "Check the property details and try again.",
          issues: error.issues,
        },
        { status: 400 },
      )
    }

    return apiError(error)
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const session = await getSessionUser()

    if (!session || !isAdminUser(session)) {
      return NextResponse.json(
        { error: "Admin access required." },
        { status: 403 },
      )
    }

    const { id } = await params
    const supabase = await createClient()

    const { data: property, error: fetchError } = await supabase
      .from("properties")
      .select("id")
      .eq("id", id)
      .maybeSingle()

    if (fetchError) throw fetchError

    if (!property) {
      return NextResponse.json(
        { error: "Property not found." },
        { status: 404 },
      )
    }

    const { error: deleteError } = await supabase
      .from("properties")
      .delete()
      .eq("id", id)

    if (deleteError) throw deleteError

    return NextResponse.json({ success: true })
  } catch (error) {
    return apiError(error)
  }
}

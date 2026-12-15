import { NextResponse } from "next/server"
import { z } from "zod"
import { apiError } from "@/lib/api-response"
import { createClient } from "@/lib/supabase/server"
import { enquirySchema } from "@/lib/property-schema"
import { getSessionUser } from "@/lib/session"

export const runtime = "nodejs"

export async function POST(request: Request) {
  try {
    const input = enquirySchema.parse(await request.json())
    const supabase = await createClient()
    const session = await getSessionUser()

    let propertyTitle = input.propertyTitle || "General enquiry"

    if (input.propertyId) {
      const { data: property, error } = await supabase
        .from("properties")
        .select("title,availability")
        .eq("id", input.propertyId)
        .maybeSingle()

      if (error) throw error

      if (!property || property.availability !== "available") {
        return NextResponse.json(
          { error: "This property is no longer available." },
          { status: 404 },
        )
      }

      propertyTitle = property.title
    }

    let profile: { name?: string | null; email?: string | null } | null = null

    if (session) {
      const { data, error } = await supabase
        .from("profiles")
        .select("name,email")
        .eq("id", session.uid)
        .maybeSingle()

      if (error) throw error
      profile = data
    }

    const { data: enquiry, error } = await supabase
      .from("enquiries")
      .insert({
        name: input.name || profile?.name || "",
        email: input.email || profile?.email || session?.email || "",
        phone: input.phone,
        property_id: input.propertyId || null,
        property_title: propertyTitle,
        purpose: input.purpose || null,
        budget_inr: input.budgetInr ?? null,
        message: input.message,
        preferred_contact: input.preferredContact,
        user_id: session?.uid ?? null,
        status: "New",
        internal_notes: "",
        source: "website",
      })
      .select("id")
      .single()

    if (error) throw error

    return NextResponse.json(
      { success: true, enquiryId: enquiry.id },
      { status: 201 },
    )
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Please check the enquiry details and try again." },
        { status: 400 },
      )
    }

    return apiError(error)
  }
}

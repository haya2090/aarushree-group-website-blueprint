import { NextResponse } from "next/server"
import { z } from "zod"
import { apiError } from "@/lib/api-response"
import { createClient } from "@/lib/supabase/server"
import { getPropertyById } from "@/lib/property-data"
import { getSessionUser } from "@/lib/session"

export const runtime = "nodejs"

const favouriteSchema = z.object({
  propertyId: z.string().min(1).max(100),
  saved: z.boolean(),
})

export async function GET() {
  try {
    const session = await getSessionUser()
    if (!session) {
      return NextResponse.json(
        { error: "Sign in to view saved properties." },
        { status: 401 },
      )
    }

    if (session.uid === "local-dev-user") {
      return NextResponse.json({ propertyIds: [], previewOnly: true })
    }

    const supabase = await createClient()
    const { data, error } = await supabase
      .from("favourites")
      .select("property_id")
      .eq("user_id", session.uid)

    if (error) throw error

    return NextResponse.json({
      propertyIds: (data ?? []).map((item) => item.property_id),
    })
  } catch (error) {
    return apiError(error)
  }
}

export async function POST(request: Request) {
  try {
    const session = await getSessionUser()
    if (!session) {
      return NextResponse.json(
        { error: "Sign in to save properties." },
        { status: 401 },
      )
    }

    const { propertyId, saved } = favouriteSchema.parse(await request.json())

    const property = await getPropertyById(propertyId)
    if (!property) {
      return NextResponse.json({ error: "Property not found." }, { status: 404 })
    }

    if (session.uid === "local-dev-user") {
      return NextResponse.json({ success: true, saved, previewOnly: true })
    }

    const supabase = await createClient()

    if (saved) {
      const { error } = await supabase
        .from("favourites")
        .upsert(
          { user_id: session.uid, property_id: propertyId },
          { onConflict: "user_id,property_id" },
        )

      if (error) throw error
    } else {
      const { error } = await supabase
        .from("favourites")
        .delete()
        .eq("user_id", session.uid)
        .eq("property_id", propertyId)

      if (error) throw error
    }

    return NextResponse.json({ success: true, saved })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid property selection." },
        { status: 400 },
      )
    }
    return apiError(error)
  }
}


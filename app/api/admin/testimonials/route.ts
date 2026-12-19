import { NextResponse } from "next/server"
import { z } from "zod"
import { apiError } from "@/lib/api-response"
import { createClient } from "@/lib/supabase/server"
import { getSessionUser, isAdminUser } from "@/lib/session"

export const runtime = "nodejs"

const reviewSchema = z.object({
  name: z.string().trim().min(2).max(100),
  quote: z.string().trim().min(20).max(1200),
  propertyTitle: z.string().trim().max(160).default(""),
  rating: z.coerce.number().int().min(1).max(5).optional(),
  approved: z.boolean().default(false),
})

export async function GET() {
  try {
    const session = await getSessionUser()
    if (!session || !isAdminUser(session)) {
      return NextResponse.json({ error: "Admin access required." }, { status: 403 })
    }

    const supabase = await createClient()
    const { data, error } = await supabase
      .from("testimonials")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(100)

    if (error) throw error

    return NextResponse.json({
      testimonials: (data ?? []).map((review) => ({
        id: review.id,
        name: review.name,
        quote: review.quote,
        propertyTitle: review.property_title,
        rating: review.rating,
        approved: review.approved,
        createdAt: review.created_at,
        createdBy: review.created_by,
      })),
    })
  } catch (error) {
    return apiError(error)
  }
}

export async function POST(request: Request) {
  try {
    const session = await getSessionUser()
    if (!session || !isAdminUser(session)) {
      return NextResponse.json({ error: "Admin access required." }, { status: 403 })
    }

    const input = reviewSchema.parse(await request.json())
    const supabase = await createClient()
    const { data, error } = await supabase
      .from("testimonials")
      .insert({
        name: input.name,
        quote: input.quote,
        property_title: input.propertyTitle,
        rating: input.rating ?? null,
        approved: input.approved,
        created_by: session.uid,
      })
      .select("id")
      .single()

    if (error) throw error

    return NextResponse.json({ id: data.id }, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Check the review details." }, { status: 400 })
    }
    return apiError(error)
  }
}

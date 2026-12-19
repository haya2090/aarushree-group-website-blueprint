import { NextResponse } from "next/server"
import { apiError } from "@/lib/api-response"
import { createClient } from "@/lib/supabase/server"

export const runtime = "nodejs"

export async function GET() {
  try {
    const supabase = await createClient()
    const { data, error } = await supabase
      .from("testimonials")
      .select("id, name, quote, rating, property_title")
      .eq("approved", true)
      .order("created_at", { ascending: false })
      .limit(30)

    if (error) throw error

    return NextResponse.json({
      testimonials: (data ?? []).map((review) => ({
        id: review.id,
        name: review.name,
        quote: review.quote,
        rating: review.rating,
        propertyTitle: review.property_title,
      })),
    })
  } catch (error) {
    return apiError(error)
  }
}

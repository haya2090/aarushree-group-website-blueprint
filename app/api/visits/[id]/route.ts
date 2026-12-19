import { NextResponse } from "next/server"
import { z } from "zod"
import { apiError } from "@/lib/api-response"
import { createClient } from "@/lib/supabase/server"
import { getSessionUser } from "@/lib/session"

export const runtime = "nodejs"

const rescheduleSchema = z.object({
  requestedDate: z.string().date(),
  requestedTime: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/),
})

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const session = await getSessionUser()
    if (!session) {
      return NextResponse.json(
        { error: "Sign in to update your visit." },
        { status: 401 },
      )
    }

    const { id } = await params
    const input = rescheduleSchema.parse(await request.json())

    const requestedDate = new Date(`${input.requestedDate}T00:00:00`)
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    if (
      requestedDate < today ||
      requestedDate.getTime() > today.getTime() + 90 * 24 * 60 * 60 * 1000
    ) {
      return NextResponse.json(
        { error: "Choose a date within the next 90 days." },
        { status: 400 },
      )
    }

    const supabase = await createClient()

    const { data: visit, error: fetchError } = await supabase
      .from("property_visits")
      .select("id,user_id,status")
      .eq("id", id)
      .eq("user_id", session.uid)
      .maybeSingle()

    if (fetchError) throw fetchError

    if (!visit) {
      return NextResponse.json(
        { error: "Visit request not found." },
        { status: 404 },
      )
    }

    if (["Completed", "Cancelled"].includes(visit.status)) {
      return NextResponse.json(
        { error: "This visit can no longer be changed." },
        { status: 409 },
      )
    }

    const { error: updateError } = await supabase
      .from("property_visits")
      .update({
        requested_date: input.requestedDate,
        requested_time: input.requestedTime,
        status: "Reschedule requested",
      })
      .eq("id", id)
      .eq("user_id", session.uid)

    if (updateError) throw updateError

    return NextResponse.json({ success: true })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Check the visit date and time." },
        { status: 400 },
      )
    }

    return apiError(error)
  }
}

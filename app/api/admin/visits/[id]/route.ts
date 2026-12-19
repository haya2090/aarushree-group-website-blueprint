import { NextResponse } from "next/server"
import { z } from "zod"
import { apiError } from "@/lib/api-response"
import { createClient } from "@/lib/supabase/server"
import { getSessionUser, isAdminUser } from "@/lib/session"

export const runtime = "nodejs"

const statusSchema = z.object({
  status: z.enum(["Requested", "Confirmed", "Reschedule requested", "Completed", "Cancelled"]),
})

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
    const input = statusSchema.parse(await request.json())
    const supabase = await createClient()

    const { data: visit, error: fetchError } = await supabase
      .from("property_visits")
      .select("id")
      .eq("id", id)
      .maybeSingle()

    if (fetchError) throw fetchError

    if (!visit) {
      return NextResponse.json(
        { error: "Visit request not found." },
        { status: 404 },
      )
    }

    const { error: updateError } = await supabase
      .from("property_visits")
      .update({ status: input.status })
      .eq("id", id)

    if (updateError) throw updateError

    return NextResponse.json({ success: true })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid visit status." },
        { status: 400 },
      )
    }

    return apiError(error)
  }
}

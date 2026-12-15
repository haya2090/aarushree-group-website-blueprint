import { NextResponse } from "next/server"
import { z } from "zod"
import { apiError } from "@/lib/api-response"
import { createClient } from "@/lib/supabase/server"
import { getSessionUser, isAdminUser } from "@/lib/session"

export const runtime = "nodejs"

const updateSchema = z.object({
  status: z.enum(["New", "Contacted", "Follow-up", "Visit Scheduled", "Closed"]),
  internalNotes: z.string().trim().max(2000).optional(),
})

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getSessionUser()
    if (!session || !isAdminUser(session)) {
      return NextResponse.json({ error: "Admin access required." }, { status: 403 })
    }

    const { id } = await params
    const input = updateSchema.parse(await request.json())
    const supabase = await createClient()

    const { data, error } = await supabase
      .from("enquiries")
      .update({
        status: input.status,
        ...(input.internalNotes !== undefined ? { internal_notes: input.internalNotes } : {}),
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .select("id")

    if (error) throw error
    if (!data?.length) {
      return NextResponse.json({ error: "Enquiry not found." }, { status: 404 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Invalid enquiry update." }, { status: 400 })
    }
    return apiError(error)
  }
}

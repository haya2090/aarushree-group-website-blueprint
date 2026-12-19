import { NextResponse } from "next/server"
import { apiError } from "@/lib/api-response"
import { createAdminClient } from "@/lib/supabase/admin"
import { getSessionUser, isAdminUser } from "@/lib/session"

export const runtime = "nodejs"

export async function GET() {
  try {
    const session = await getSessionUser()

    if (!session || !isAdminUser(session)) {
      return NextResponse.json(
        { error: "Admin access required." },
        { status: 403 },
      )
    }

    const supabase = createAdminClient()
    const { data, error } = await supabase
      .from("property_visits")
      .select("*")
      .order("requested_date", { ascending: true })
      .limit(300)

    if (error) throw error

    return NextResponse.json({ visits: data ?? [] })
  } catch (error) {
    return apiError(error)
  }
}


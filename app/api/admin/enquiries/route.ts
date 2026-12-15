import { NextResponse } from "next/server"
import { apiError } from "@/lib/api-response"
import { createClient } from "@/lib/supabase/server"
import { getSessionUser, isAdminUser } from "@/lib/session"

export const runtime = "nodejs"

export async function GET(request: Request) {
  try {
    const session = await getSessionUser()
    if (!session || !isAdminUser(session)) {
      return NextResponse.json({ error: "Admin access required." }, { status: 403 })
    }

    const status = new URL(request.url).searchParams.get("status")
    const supabase = await createClient()

    let query = supabase
      .from("enquiries")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(300)

    if (status && status !== "all") {
      query = query.eq("status", status)
    }

    const { data, error } = await query
    if (error) throw error

    return NextResponse.json({ enquiries: data ?? [] })
  } catch (error) {
    return apiError(error)
  }
}

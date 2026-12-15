import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { apiError } from "@/lib/api-response"
import { getSessionUser, isAdminUser } from "@/lib/session"

export const runtime = "nodejs"

export async function GET() {
  try {
    const session = await getSessionUser()

    if (!session) {
      return NextResponse.json({ user: null }, { status: 401 })
    }

    const supabase = await createClient()
    const { data: profile, error } = await supabase
      .from("profiles")
      .select("name,email,phone")
      .eq("id", session.uid)
      .maybeSingle()

    if (error) throw error

    return NextResponse.json({
      user: {
        uid: session.uid,
        phone: profile?.phone ?? "",
        name: profile?.name ?? session.name ?? "",
        email: profile?.email ?? session.email ?? "",
        isAdmin: isAdminUser(session),
      },
    })
  } catch (error) {
    return apiError(error)
  }
}

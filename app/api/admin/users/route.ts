import { NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"
import { apiError } from "@/lib/api-response"
import { getSessionUser, isAdminUser } from "@/lib/session"

export const runtime = "nodejs"

export async function GET() {
  try {
    const session = await getSessionUser()
    if (!session || !isAdminUser(session)) {
      return NextResponse.json({ error: "Admin access required." }, { status: 403 })
    }

    const url = process.env.NEXT_PUBLIC_SUPABASE_URL
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY
    if (!url || !key || key === "YOUR_ACTUAL_SECRET_KEY") {
      return NextResponse.json({ error: "Supabase server secret is not configured." }, { status: 503 })
    }

    const supabase = createClient(url, key, {
      auth: { autoRefreshToken: false, persistSession: false },
    })

    const { data: authData, error: authError } = await supabase.auth.admin.listUsers({
      page: 1,
      perPage: 500,
    })
    if (authError) throw authError

    const { data: profiles, error: profilesError } = await supabase
      .from("profiles")
      .select("id,name,email,phone")
    if (profilesError) throw profilesError

    const profileById = new Map((profiles ?? []).map((profile) => [profile.id, profile]))
    const users = authData.users.map((user) => {
      const profile = profileById.get(user.id)
      return {
        uid: user.id,
        name: profile?.name ?? user.user_metadata?.name ?? "Client",
        phone: profile?.phone ?? user.phone ?? "",
        email: profile?.email ?? user.email ?? "",
        createdAt: user.created_at,
      }
    })

    return NextResponse.json({ users })
  } catch (error) {
    return apiError(error)
  }
}

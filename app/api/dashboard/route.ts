import { NextResponse } from "next/server"
import { z } from "zod"
import { apiError } from "@/lib/api-response"
import { createClient } from "@/lib/supabase/server"
import { serializeProperty } from "@/lib/property-data"
import { getSessionUser, isAdminUser } from "@/lib/session"

export const runtime = "nodejs"

const profileSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.union([z.string().trim().email().max(160), z.literal("")]),
})

export async function GET() {
  try {
    const session = await getSessionUser()
    if (!session) {
      return NextResponse.json({ error: "Sign in to open your dashboard." }, { status: 401 })
    }

    if (session.uid === "local-dev-user") {
      return NextResponse.json({
        profile: {
          uid: session.uid,
          name: "Demo Client",
          phone: "",
          email: "demo@aarushree.local",
        },
        isAdmin: false,
        savedProperties: [],
        enquiries: [],
        visits: [],
      })
    }

    const supabase = await createClient()

    const [profileResult, enquiryResult, visitResult, favouriteResult] = await Promise.all([
      supabase.from("profiles").select("name,email,phone").eq("id", session.uid).maybeSingle(),
      supabase.from("enquiries").select("id,property_title,message,status,created_at").eq("user_id", session.uid).order("created_at", { ascending: false }).limit(100),
      supabase.from("property_visits").select("id,property_title,requested_date,requested_time,status,created_at").eq("user_id", session.uid).order("created_at", { ascending: false }).limit(100),
      supabase.from("favourites").select("property_id").eq("user_id", session.uid).limit(100),
    ])

    if (profileResult.error) throw profileResult.error
    if (enquiryResult.error) throw enquiryResult.error
    if (visitResult.error) throw visitResult.error
    if (favouriteResult.error) throw favouriteResult.error

    const savedIds = (favouriteResult.data ?? []).map((item) => item.property_id)
    let savedProperties: ReturnType<typeof serializeProperty>[] = []

    if (savedIds.length > 0) {
      const { data, error } = await supabase
        .from("properties")
        .select("*")
        .in("id", savedIds)
        .eq("availability", "available")

      if (error) throw error
      savedProperties = (data ?? []).map(serializeProperty)
    }

    const profile = profileResult.data

    return NextResponse.json({
      profile: {
        uid: session.uid,
        name: profile?.name ?? session.name ?? "",
        phone: profile?.phone ?? "",
        email: profile?.email ?? session.email ?? "",
      },
      isAdmin: isAdminUser(session),
      savedProperties,
      enquiries: (enquiryResult.data ?? []).map((item) => ({
        id: item.id,
        propertyTitle: item.property_title ?? "",
        message: item.message ?? "",
        status: item.status ?? "",
        createdAt: item.created_at ?? "",
      })),
      visits: (visitResult.data ?? []).map((item) => ({
        id: item.id,
        propertyTitle: item.property_title ?? "",
        requestedDate: item.requested_date ?? "",
        requestedTime: item.requested_time ?? "",
        status: item.status ?? "",
        createdAt: item.created_at ?? "",
      })),
    })
  } catch (error) {
    return apiError(error)
  }
}

export async function PATCH(request: Request) {
  try {
    const session = await getSessionUser()
    if (!session) {
      return NextResponse.json({ error: "Sign in to update your profile." }, { status: 401 })
    }

    const input = profileSchema.parse(await request.json())
    if (session.uid === "local-dev-user") {
      return NextResponse.json({ success: true, previewOnly: true })
    }

    const supabase = await createClient()

    const { error } = await supabase.from("profiles").upsert({
      id: session.uid,
      name: input.name,
      email: input.email,
      updated_at: new Date().toISOString(),
    })

    if (error) throw error

    return NextResponse.json({ success: true })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Please enter a valid name and email." }, { status: 400 })
    }
    return apiError(error)
  }
}




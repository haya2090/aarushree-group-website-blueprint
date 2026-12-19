import { NextResponse } from "next/server"
import { z } from "zod"
import { apiError } from "@/lib/api-response"
import { createClient } from "@/lib/supabase/server"
import { defaultBusinessSettings } from "@/lib/site-settings"
import { getSessionUser, isAdminUser } from "@/lib/session"

export const runtime = "nodejs"

const settingsSchema = z.object({
  phonePrimary: z.string().trim().max(30),
  phoneSecondary: z.string().trim().max(30),
  email: z.string().trim().email().max(160),
  whatsapp: z.string().trim().regex(/^\d{10,15}$/),
  address: z.string().trim().min(10).max(300),
  officeHours: z.string().trim().min(3).max(80),
  focusAreas: z.array(z.string().trim().min(2).max(80)).min(1).max(20),
})

export async function GET() {
  try {
    const session = await getSessionUser()

    if (!session || !isAdminUser(session)) {
      return NextResponse.json(
        { error: "Admin access required." },
        { status: 403 },
      )
    }

    const supabase = await createClient()

    const { data, error } = await supabase
      .from("business_settings")
      .select("*")
      .eq("id", "site")
      .maybeSingle()

    if (error) throw error

    return NextResponse.json({
      settings: {
        ...defaultBusinessSettings,
        phonePrimary: data?.phone_primary ?? defaultBusinessSettings.phonePrimary,
        phoneSecondary: data?.phone_secondary ?? defaultBusinessSettings.phoneSecondary,
        email: data?.email ?? defaultBusinessSettings.email,
        whatsapp: data?.whatsapp ?? defaultBusinessSettings.whatsapp,
        address: data?.address ?? defaultBusinessSettings.address,
        officeHours: data?.office_hours ?? defaultBusinessSettings.officeHours,
        focusAreas: Array.isArray(data?.focus_areas)
          ? data.focus_areas
          : defaultBusinessSettings.focusAreas,
      },
    })
  } catch (error) {
    return apiError(error)
  }
}

export async function PATCH(request: Request) {
  try {
    const session = await getSessionUser()

    if (!session || !isAdminUser(session)) {
      return NextResponse.json(
        { error: "Admin access required." },
        { status: 403 },
      )
    }

    const settings = settingsSchema.parse(await request.json())
    const supabase = await createClient()

    const { error } = await supabase
      .from("business_settings")
      .upsert({
        id: "site",
        phone_primary: settings.phonePrimary,
        phone_secondary: settings.phoneSecondary,
        email: settings.email,
        whatsapp: settings.whatsapp,
        address: settings.address,
        office_hours: settings.officeHours,
        focus_areas: settings.focusAreas,
        updated_at: new Date().toISOString(),
        updated_by: session.uid,
      })

    if (error) throw error

    return NextResponse.json({ success: true })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Check the business settings and try again." },
        { status: 400 },
      )
    }

    return apiError(error)
  }
}

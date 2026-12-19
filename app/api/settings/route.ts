import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { apiError } from "@/lib/api-response"
import { defaultBusinessSettings } from "@/lib/site-settings"

export const runtime = "nodejs"

export async function GET() {
  try {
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

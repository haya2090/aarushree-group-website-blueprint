import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { apiError } from "@/lib/api-response"
import { defaultBusinessSettings } from "@/lib/site-settings"
import { safeMailtoHref, safeTelHref, safeWhatsAppHref } from "@/lib/security-validation.mjs"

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
        phonePrimary: safeTelHref(data?.phone_primary)?.slice(4) ?? defaultBusinessSettings.phonePrimary,
        phoneSecondary: data?.phone_secondary === ""
          ? ""
          : safeTelHref(data?.phone_secondary)?.slice(4) ?? defaultBusinessSettings.phoneSecondary,
        email: safeMailtoHref(data?.email)?.slice(7) ?? defaultBusinessSettings.email,
        whatsapp: safeWhatsAppHref(data?.whatsapp)?.split("/").at(-1) ?? defaultBusinessSettings.whatsapp,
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

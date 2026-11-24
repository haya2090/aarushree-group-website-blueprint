import { NextResponse } from "next/server"
import { getFirebaseAdmin, FirebaseNotConfiguredError } from "@/lib/firebase-admin"
import { apiError } from "@/lib/api-response"
import { defaultBusinessSettings } from "@/lib/site-settings"

export const runtime = "nodejs"

export async function GET() {
  try {
    const { db } = getFirebaseAdmin()
    const settings = (await db.collection("settings").doc("site").get()).data() ?? {}
    return NextResponse.json({ settings: {
      ...defaultBusinessSettings,
      phonePrimary: settings.phonePrimary ?? defaultBusinessSettings.phonePrimary,
      phoneSecondary: settings.phoneSecondary ?? defaultBusinessSettings.phoneSecondary,
      email: settings.email ?? defaultBusinessSettings.email,
      whatsapp: settings.whatsapp ?? defaultBusinessSettings.whatsapp,
      address: settings.address ?? defaultBusinessSettings.address,
      officeHours: settings.officeHours ?? defaultBusinessSettings.officeHours,
      focusAreas: Array.isArray(settings.focusAreas) ? settings.focusAreas : defaultBusinessSettings.focusAreas,
    } })
  } catch (error) {
    if (error instanceof FirebaseNotConfiguredError) return NextResponse.json({ settings: defaultBusinessSettings })
    return apiError(error)
  }
}

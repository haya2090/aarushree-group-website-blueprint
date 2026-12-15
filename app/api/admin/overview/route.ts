import { NextResponse } from "next/server"
import { apiError } from "@/lib/api-response"
import { createClient } from "@/lib/supabase/server"
import { getSessionUser, isAdminUser } from "@/lib/session"

export const runtime = "nodejs"

export async function GET() {
  try {
    const session = await getSessionUser()
    if (!session || !isAdminUser(session)) {
      return NextResponse.json({ error: "Admin access required." }, { status: 403 })
    }

    const supabase = await createClient()

    const [propertiesResult, enquiriesResult, profilesResult, visitsResult] = await Promise.all([
      supabase.from("properties").select("id, availability").limit(500),
      supabase.from("enquiries").select("id, status").limit(500),
      supabase.from("profiles").select("id", { count: "exact", head: true }),
      supabase.from("property_visits").select("id, status").limit(500),
    ])

    if (propertiesResult.error) throw propertiesResult.error
    if (enquiriesResult.error) throw enquiriesResult.error
    if (profilesResult.error) throw profilesResult.error
    if (visitsResult.error) throw visitsResult.error

    const propertyRows = propertiesResult.data ?? []
    const enquiryRows = enquiriesResult.data ?? []
    const visitRows = visitsResult.data ?? []

    return NextResponse.json({
      totalProperties: propertyRows.length,
      activeProperties: propertyRows.filter((row) => row.availability === "available").length,
      soldProperties: propertyRows.filter((row) => row.availability === "sold").length,
      rentedProperties: propertyRows.filter((row) => row.availability === "rented").length,
      totalEnquiries: enquiryRows.length,
      newLeads: enquiryRows.filter((row) => row.status === "New").length,
      registeredUsers: profilesResult.count ?? 0,
      scheduledVisits: visitRows.filter((row) => row.status === "Confirmed" || row.status === "Requested").length,
    })
  } catch (error) {
    return apiError(error)
  }
}


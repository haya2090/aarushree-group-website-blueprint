import { NextResponse } from "next/server"
import { apiError } from "@/lib/api-response"
import { getFirebaseAdmin } from "@/lib/firebase-admin"
import { getSessionUser, isAdminPhone } from "@/lib/session"

export const runtime = "nodejs"

export async function GET() {
  try {
    const session = await getSessionUser()
    if (!session || !isAdminPhone(session.phone_number)) return NextResponse.json({ error: "Admin access required." }, { status: 403 })
    const { db } = getFirebaseAdmin()
    const [properties, enquiries, users, visits] = await Promise.all([
      db.collection("properties").limit(500).get(),
      db.collection("enquiries").limit(500).get(),
      db.collection("users").limit(500).get(),
      db.collection("propertyVisits").limit(500).get(),
    ])
    const propertyRows = properties.docs.map((doc) => doc.data())
    const enquiryRows = enquiries.docs.map((doc) => doc.data())
    const visitRows = visits.docs.map((doc) => doc.data())
    return NextResponse.json({
      totalProperties: propertyRows.length,
      activeProperties: propertyRows.filter((row) => row.availability === "available").length,
      soldProperties: propertyRows.filter((row) => row.availability === "sold").length,
      rentedProperties: propertyRows.filter((row) => row.availability === "rented").length,
      totalEnquiries: enquiryRows.length,
      newLeads: enquiryRows.filter((row) => row.status === "New").length,
      registeredUsers: users.size,
      scheduledVisits: visitRows.filter((row) => row.status === "Confirmed" || row.status === "Requested").length,
    })
  } catch (error) {
    return apiError(error)
  }
}

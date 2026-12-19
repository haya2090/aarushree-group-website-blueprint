import { NextResponse } from "next/server"
import * as XLSX from "xlsx"
import { apiError } from "@/lib/api-response"
import { createAdminClient } from "@/lib/supabase/admin"
import { getSessionUser, isAdminUser } from "@/lib/session"

export const runtime = "nodejs"

export async function GET() {
  try {
    const session = await getSessionUser()

    if (!session || !isAdminUser(session)) {
      return NextResponse.json(
        { error: "Admin access required." },
        { status: 403 },
      )
    }

    const supabase = createAdminClient()
    const { data, error } = await supabase
      .from("property_visits")
      .select("*")
      .order("requested_date", { ascending: true })

    if (error) throw error

    const rows = (data ?? []).map((visit) => ({
      "Booking ID": visit.id,
      "Client Name": visit.user_name,
      "Client Phone": visit.phone,
      "Property": visit.property_title,
      "Visit Date": visit.requested_date,
      "Visit Time": visit.requested_time,
      "Client Notes": visit.note,
      "Status": visit.status,
      "Created At": visit.created_at,
    }))

    const workbook = XLSX.utils.book_new()
    const worksheet = XLSX.utils.json_to_sheet(rows)

    worksheet["!cols"] = [
      { wch: 38 },
      { wch: 24 },
      { wch: 18 },
      { wch: 35 },
      { wch: 15 },
      { wch: 15 },
      { wch: 45 },
      { wch: 22 },
      { wch: 25 },
    ]

    XLSX.utils.book_append_sheet(workbook, worksheet, "Visit Requests")

    const buffer = XLSX.write(workbook, {
      type: "buffer",
      bookType: "xlsx",
    })

    return new NextResponse(buffer, {
      headers: {
        "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": 'attachment; filename="property-visit-requests.xlsx"',
        "Cache-Control": "no-store",
      },
    })
  } catch (error) {
    return apiError(error)
  }
}


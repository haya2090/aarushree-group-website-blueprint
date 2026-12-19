import { NextResponse } from "next/server"
import { z } from "zod"
import { apiError } from "@/lib/api-response"
import { createClient } from "@/lib/supabase/server"
import { visitSchema } from "@/lib/property-schema"
import { getSessionUser } from "@/lib/session"
import { getPropertyById } from "@/lib/property-data"

export const runtime = "nodejs"

export async function GET() {
  try {
    const session = await getSessionUser()

    if (!session) {
      return NextResponse.json(
        { error: "Sign in to view your visits." },
        { status: 401 },
      )
    }

    const supabase = await createClient()
    const { data, error } = await supabase
      .from("property_visits")
      .select("*")
      .eq("user_id", session.uid)
      .order("created_at", { ascending: false })
      .limit(100)

    if (error) throw error

    const visits = (data ?? []).map((item) => ({
      ...item,
      propertyId: item.property_id ?? "",
      propertyTitle: item.property_title ?? "",
      requestedDate: item.requested_date ?? "",
      requestedTime: item.requested_time ?? "",
      userId: item.user_id ?? "",
      userName: item.user_name ?? "",
      createdAt: item.created_at ?? "",
    }))

    return NextResponse.json({ visits })
  } catch (error) {
    return apiError(error)
  }
}

export async function POST(request: Request) {
  try {
    const session = await getSessionUser()

    if (!session) {
      return NextResponse.json(
        { error: "Sign in to request a property visit." },
        { status: 401 },
      )
    }

    const input = visitSchema.parse(await request.json())

    const requestedDate = new Date(`${input.requestedDate}T00:00:00`)
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    if (
      Number.isNaN(requestedDate.getTime()) ||
      requestedDate < today ||
      requestedDate.getTime() > today.getTime() + 90 * 24 * 60 * 60 * 1000
    ) {
      return NextResponse.json(
        { error: "Choose a visit date within the next 90 days." },
        { status: 400 },
      )
    }

    const property = await getPropertyById(input.propertyId)

    if (!property || property.availability !== "available") {
      return NextResponse.json(
        { error: "This property is no longer available." },
        { status: 404 },
      )
    }

    const isDemoProperty = property.id.startsWith("demo-")
    const supabase = await createClient()

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("name,phone")
      .eq("id", session.uid)
      .maybeSingle()

    if (profileError) throw profileError

    const { data: visit, error: insertError } = await supabase
      .from("property_visits")
      .insert({
        property_id: isDemoProperty ? null : property.id,
        property_title: property.title,
        user_id: session.uid,
        user_name: profile?.name ?? session.name ?? "",
        phone: profile?.phone ?? "",
        requested_date: input.requestedDate,
        requested_time: input.requestedTime,
        note: input.note,
        status: "Requested",
      })
      .select("id")
      .single()

    if (insertError) throw insertError

    return NextResponse.json(
      { success: true, visitId: visit.id },
      { status: 201 },
    )
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Please check your visit request." },
        { status: 400 },
      )
    }

    return apiError(error)
  }
}

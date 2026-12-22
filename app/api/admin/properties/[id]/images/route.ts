import { randomUUID } from "node:crypto"
import { NextResponse } from "next/server"
import { apiError } from "@/lib/api-response"
import { createClient } from "@/lib/supabase/server"
import { getSessionUser, isAdminUser } from "@/lib/session"
import { isAllowedPropertyMediaUrl, safePropertyMediaUrl } from "@/lib/security-validation.mjs"

export const runtime = "nodejs"

const maxImageBytes = 4 * 1024 * 1024

function validImage(buffer: Buffer, mime: string) {
  if (mime === "image/jpeg") {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff
  }

  if (mime === "image/png") {
    return buffer
      .subarray(0, 8)
      .equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
  }

  if (mime === "image/webp") {
    return (
      buffer.toString("ascii", 0, 4) === "RIFF" &&
      buffer.toString("ascii", 8, 12) === "WEBP"
    )
  }

  return false
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const session = await getSessionUser()

    if (!session || !isAdminUser(session)) {
      return NextResponse.json(
        { error: "Admin access required." },
        { status: 403 },
      )
    }

    const { id } = await params

    if (!/^[A-Za-z0-9_-]{1,100}$/.test(id)) {
      return NextResponse.json(
        { error: "Invalid property ID." },
        { status: 400 },
      )
    }

    const form = await request.formData()
    const file = form.get("file")

    if (
      !(file instanceof File) ||
      file.size < 1 ||
      file.size > maxImageBytes
    ) {
      return NextResponse.json(
        { error: "Choose an image smaller than 4 MB." },
        { status: 400 },
      )
    }

    const buffer = Buffer.from(await file.arrayBuffer())

    if (!validImage(buffer, file.type)) {
      return NextResponse.json(
        { error: "Use a valid JPEG, PNG or WebP image." },
        { status: 400 },
      )
    }

    const supabase = await createClient()

    const { data: property, error: fetchError } = await supabase
      .from("properties")
      .select("id, images")
      .eq("id", id)
      .maybeSingle()

    if (fetchError) throw fetchError

    if (!property) {
      return NextResponse.json(
        { error: "Property not found." },
        { status: 404 },
      )
    }

    const extension =
      file.type === "image/jpeg" ? "jpg" : file.type.split("/")[1]

    const objectPath = `${id}/${randomUUID()}.${extension}`

    const { error: uploadError } = await supabase.storage
      .from("property-images")
      .upload(objectPath, buffer, {
        contentType: file.type,
        cacheControl: "31536000",
        upsert: false,
      })

    if (uploadError) throw uploadError

    const { data: publicUrlData } = supabase.storage
      .from("property-images")
      .getPublicUrl(objectPath)

    const imageUrl = publicUrlData.publicUrl
    if (!isAllowedPropertyMediaUrl(imageUrl)) {
      return NextResponse.json({ error: "The uploaded image URL is not on approved storage." }, { status: 500 })
    }
    const images = Array.isArray(property.images) ? property.images : []

    const { error: updateError } = await supabase
      .from("properties")
      .update({
        images: [...images.map((image) => safePropertyMediaUrl(image)).filter((image): image is string => image !== null), imageUrl],
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)

    if (updateError) throw updateError

    return NextResponse.json({ imageUrl }, { status: 201 })
  } catch (error) {
    return apiError(error)
  }
}

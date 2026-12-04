import { randomUUID } from "node:crypto"
import { NextResponse } from "next/server"
import { apiError } from "@/lib/api-response"
import { getFirebaseAdmin } from "@/lib/firebase-admin"
import { getSessionUser, isAdminPhone } from "@/lib/session"

export const runtime = "nodejs"
const maxImageBytes = 4 * 1024 * 1024

function validImage(buffer: Buffer, mime: string) {
  if (mime === "image/jpeg") return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff
  if (mime === "image/png") return buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
  if (mime === "image/webp") return buffer.toString("ascii", 0, 4) === "RIFF" && buffer.toString("ascii", 8, 12) === "WEBP"
  return false
}

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getSessionUser()
    if (!session || !isAdminPhone(session.phone_number)) return NextResponse.json({ error: "Admin access required." }, { status: 403 })
    const { id } = await params
    if (!/^[A-Za-z0-9_-]{1,100}$/.test(id)) return NextResponse.json({ error: "Invalid property ID." }, { status: 400 })
    const form = await request.formData()
    const file = form.get("file")
    if (!(file instanceof File) || file.size < 1 || file.size > maxImageBytes) return NextResponse.json({ error: "Choose an image smaller than 4 MB." }, { status: 400 })
    const buffer = Buffer.from(await file.arrayBuffer())
    if (!validImage(buffer, file.type)) return NextResponse.json({ error: "Use a valid JPEG, PNG or WebP image." }, { status: 400 })
    const { db, storage } = getFirebaseAdmin()
    const propertyRef = db.collection("properties").doc(id)
    const propertyDoc = await propertyRef.get()
    if (!propertyDoc.exists) return NextResponse.json({ error: "Property not found." }, { status: 404 })
    const extension = file.type === "image/jpeg" ? "jpg" : file.type.split("/")[1]
    const objectPath = `property-images/${id}/${randomUUID()}.${extension}`
    const token = randomUUID()
    const object = storage.bucket().file(objectPath)
    await object.save(buffer, { resumable: false, metadata: { contentType: file.type, cacheControl: "public,max-age=31536000,immutable", metadata: { firebaseStorageDownloadTokens: token } } })
    const imageUrl = `https://firebasestorage.googleapis.com/v0/b/${encodeURIComponent(storage.bucket().name)}/o/${encodeURIComponent(objectPath)}?alt=media&token=${token}`
    await propertyRef.update({ images: [...(propertyDoc.data()?.images ?? []), imageUrl], updatedAt: new Date() })
    return NextResponse.json({ imageUrl }, { status: 201 })
  } catch (error) {
    return apiError(error)
  }
}

import { NextResponse } from "next/server"
import { z } from "zod"
import { apiError } from "@/lib/api-response"
import { getFirebaseAdmin } from "@/lib/firebase-admin"
import { serializeFirestoreValue } from "@/lib/firestore-json"
import { serializeProperty } from "@/lib/property-data"
import { getSessionUser, isAdminPhone } from "@/lib/session"

export const runtime = "nodejs"
const profileSchema = z.object({ name: z.string().trim().min(2).max(100), email: z.union([z.string().trim().email().max(160), z.literal("")]) })

export async function GET() {
  try {
    const session = await getSessionUser()
    if (!session) return NextResponse.json({ error: "Sign in to open your dashboard." }, { status: 401 })
    const { db } = getFirebaseAdmin()
    const [profileDoc, enquirySnapshot, visitSnapshot, savedSnapshot] = await Promise.all([
      db.collection("users").doc(session.uid).get(),
      db.collection("enquiries").where("userId", "==", session.uid).limit(100).get(),
      db.collection("propertyVisits").where("userId", "==", session.uid).limit(100).get(),
      db.collection("users").doc(session.uid).collection("savedProperties").limit(100).get(),
    ])
    const savedIds = savedSnapshot.docs.map((doc) => doc.id)
    const savedDocs = await Promise.all(savedIds.map((id) => db.collection("properties").doc(id).get()))
    const savedProperties = savedDocs.filter((doc) => doc.exists).map(serializeProperty)
    const sortRecent = (docs: FirebaseFirestore.QueryDocumentSnapshot[]) => docs.map((doc) => { const value = doc.data(); return { id: doc.id, propertyTitle: value.propertyTitle ?? "", message: value.message ?? "", status: value.status ?? "", createdAt: serializeFirestoreValue(value.createdAt) } }).sort((a, b) => String(b.createdAt ?? "").localeCompare(String(a.createdAt ?? "")))
    const profile = profileDoc.data() ?? {}
    return NextResponse.json({
      profile: { uid: session.uid, name: profile.name ?? session.name ?? "", phone: session.phone_number ?? "", email: profile.email ?? session.email ?? "" },
      isAdmin: isAdminPhone(session.phone_number),
      savedProperties,
      enquiries: sortRecent(enquirySnapshot.docs),
      visits: visitSnapshot.docs.map((doc) => { const value = doc.data(); return { id: doc.id, propertyTitle: value.propertyTitle ?? "", requestedDate: value.requestedDate ?? "", requestedTime: value.requestedTime ?? "", status: value.status ?? "", createdAt: serializeFirestoreValue(value.createdAt) } }).sort((a, b) => String(b.createdAt ?? "").localeCompare(String(a.createdAt ?? ""))),
    })
  } catch (error) {
    return apiError(error)
  }
}

export async function PATCH(request: Request) {
  try {
    const session = await getSessionUser()
    if (!session) return NextResponse.json({ error: "Sign in to update your profile." }, { status: 401 })
    const input = profileSchema.parse(await request.json())
    const { db } = getFirebaseAdmin()
    await db.collection("users").doc(session.uid).set({ ...input, uid: session.uid, phone: session.phone_number ?? "", admin: isAdminPhone(session.phone_number), updatedAt: new Date() }, { merge: true })
    return NextResponse.json({ success: true })
  } catch (error) {
    if (error instanceof z.ZodError) return NextResponse.json({ error: "Please enter a valid name and email." }, { status: 400 })
    return apiError(error)
  }
}

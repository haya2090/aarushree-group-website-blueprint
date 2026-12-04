import { NextResponse } from "next/server"
import { FirebaseNotConfiguredError, getFirebaseAdmin } from "@/lib/firebase-admin"
import { apiError } from "@/lib/api-response"

export const runtime = "nodejs"

export async function GET() {
  try {
    const { db } = getFirebaseAdmin()
    const snapshot = await db.collection("testimonials").where("approved", "==", true).limit(30).get()
    return NextResponse.json({ testimonials: snapshot.docs.map((doc) => { const review = doc.data(); return { id: doc.id, name: review.name, quote: review.quote, rating: review.rating, propertyTitle: review.propertyTitle } }) })
  } catch (error) {
    if (error instanceof FirebaseNotConfiguredError) return NextResponse.json({ testimonials: [] })
    return apiError(error)
  }
}

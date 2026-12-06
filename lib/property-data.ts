import "server-only"

import type { QueryDocumentSnapshot } from "firebase-admin/firestore"
import { getFirebaseAdmin, isFirebaseServerConfigured } from "@/lib/firebase-admin"
import { demoListings } from "@/lib/demo-properties"
import type { PropertyInput } from "@/lib/property-schema"
import { normalizeLocationFilter } from "@/lib/property-location-filters"

export type PropertyRecord = PropertyInput & {
  id: string
  propertyCode: string
  createdAt: string
  updatedAt: string
}

const demoRecords = demoListings.map((listing) => ({
  ...listing,
  availability: "available",
  createdAt: "",
  updatedAt: "",
})) as PropertyRecord[]

const categoryKeywords: Record<string, string[]> = {
  apartment: ["apartment", "rk", "studio"],
  house: ["house"],
  villa: ["villa"],
  shop: ["shop", "retail"],
  office: ["office"],
  showroom: ["showroom", "retail"],
  land: ["land", "plot"],
}

function matchesCategory(propertyCategory: string, selectedCategory: string) {
  const text = propertyCategory.toLowerCase()
  return (categoryKeywords[selectedCategory] ?? [selectedCategory]).some((keyword) => text.includes(keyword))
}

function dateValue(value: unknown) {
  if (value && typeof value === "object" && "toDate" in value && typeof value.toDate === "function") {
    return value.toDate().toISOString()
  }
  if (value instanceof Date) return value.toISOString()
  return typeof value === "string" ? value : ""
}

export function serializeProperty(doc: QueryDocumentSnapshot | { id: string; data: () => FirebaseFirestore.DocumentData | undefined }): PropertyRecord {
  const data = doc.data() ?? {}
  return {
    id: doc.id,
    propertyCode: String(data.propertyCode ?? doc.id.slice(0, 8).toUpperCase()),
    title: String(data.title ?? ""),
    purpose: data.purpose,
    category: data.category,
    city: String(data.city ?? ""),
    locality: String(data.locality ?? ""),
    address: String(data.address ?? ""),
    priceInr: Number(data.priceInr ?? 0),
    bedrooms: Number(data.bedrooms ?? 0),
    bathrooms: Number(data.bathrooms ?? 0),
    areaSqFt: Number(data.areaSqFt ?? 0),
    furnishing: data.furnishing,
    description: String(data.description ?? ""),
    amenities: Array.isArray(data.amenities) ? data.amenities.map(String) : [],
    images: Array.isArray(data.images) ? data.images.filter((image: unknown) => typeof image === "string") : [],
    availability: data.availability,
    featured: Boolean(data.featured),
    createdAt: dateValue(data.createdAt),
    updatedAt: dateValue(data.updatedAt),
  } as PropertyRecord
}

export async function getProperties({ includeUnavailable = false, limit = 500 }: { includeUnavailable?: boolean; limit?: number } = {}) {
  if (!isFirebaseServerConfigured()) return demoRecords
  const { db } = getFirebaseAdmin()
  let query = db.collection("properties").limit(Math.min(Math.max(limit, 1), 500))
  if (!includeUnavailable) query = db.collection("properties").where("availability", "==", "available").limit(Math.min(Math.max(limit, 1), 500))
  const snapshot = await query.get()
  return snapshot.docs.map(serializeProperty)
}

export async function getPropertyById(id: string): Promise<PropertyRecord | null> {
  if (!isFirebaseServerConfigured()) return demoRecords.find((property) => property.id === id) ?? null
  const { db } = getFirebaseAdmin()
  const doc = await db.collection("properties").doc(id).get()
  if (!doc.exists || doc.data()?.availability !== "available") return null
  return serializeProperty(doc)
}

export function filterProperties(items: PropertyRecord[], params: URLSearchParams) {
  const purpose = params.get("purpose")?.toLowerCase()
  const location = normalizeLocationFilter(params.get("location") ?? "")
  const category = params.get("category")?.toLowerCase()
  const search = params.get("q")?.trim().toLowerCase()
  const minPrice = Number(params.get("minPrice") || 0)
  const maxPrice = Number(params.get("maxPrice") || 0)
  const minBedrooms = Number(params.get("minBedrooms") || 0)
  const featuredOnly = params.get("featured") === "true"

  return items.filter((property) => {
    const locationText = normalizeLocationFilter(`${property.city} ${property.locality}`)
    const searchable = `${property.title} ${locationText} ${property.address} ${property.category} ${property.description}`.toLowerCase()
    if (purpose && property.purpose !== purpose) return false
    if (location && !locationText.includes(location)) return false
    if (category && !matchesCategory(property.category, category)) return false
    if (search && !searchable.includes(search)) return false
    if (minPrice && property.priceInr < minPrice) return false
    if (maxPrice && property.priceInr > maxPrice) return false
    if (minBedrooms && property.bedrooms < minBedrooms) return false
    if (featuredOnly && !property.featured) return false
    return property.availability === "available"
  })
}

export function paginateProperties(items: PropertyRecord[], params: URLSearchParams) {
  const sort = params.get("sort") || "virar-first"
  const sorted = [...items]
  if (sort === "price-asc") sorted.sort((a, b) => a.priceInr - b.priceInr)
  else if (sort === "price-desc") sorted.sort((a, b) => b.priceInr - a.priceInr)
  else if (sort === "newest") sorted.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  else sorted.sort((a, b) => {
    const aIsVirar = normalizeLocationFilter(`${a.city} ${a.locality}`).includes("virar")
    const bIsVirar = normalizeLocationFilter(`${b.city} ${b.locality}`).includes("virar")
    return Number(!aIsVirar) - Number(!bIsVirar) || b.createdAt.localeCompare(a.createdAt)
  })

  const page = Math.max(1, Number(params.get("page") || 1))
  const pageSize = Math.min(24, Math.max(1, Number(params.get("pageSize") || 12)))
  return { items: sorted.slice((page - 1) * pageSize, page * pageSize), total: sorted.length, page, pageSize }
}

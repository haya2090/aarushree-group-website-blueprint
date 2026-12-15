import "server-only"

import { createClient } from "@/lib/supabase/server"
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
  furnishing: normalizeFurnishing(listing.furnishing),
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
  return (categoryKeywords[selectedCategory] ?? [selectedCategory]).some((keyword) =>
    text.includes(keyword),
  )
}

function normalizeFurnishing(value: unknown): PropertyInput["furnishing"] {
  const normalized = String(value ?? "").trim().toLowerCase()

  if (normalized === "furnished" || normalized === "fully furnished") return "furnished"
  if (normalized === "semi-furnished" || normalized === "semi furnished") return "semi-furnished"
  if (normalized === "unfurnished") return "unfurnished"

  return "not-applicable"
}
function dateValue(value: unknown) {
  if (value instanceof Date) return value.toISOString()
  return typeof value === "string" ? value : ""
}

export function serializeProperty(input: unknown): PropertyRecord {
  const source = input as {
    id?: string
    data?: () => Record<string, unknown> | undefined
  }

  const record: Record<string, unknown> =
    typeof source.data === "function"
      ? { ...(source.data() ?? {}), id: source.id }
      : (input as Record<string, unknown>)

  const id = String(record.id ?? "")

  return {
    id,
    propertyCode: String(record.property_code ?? record.propertyCode ?? id.slice(0, 8).toUpperCase()),
    title: String(record.title ?? ""),
    purpose: record.purpose as PropertyInput["purpose"],
    category: record.category as PropertyInput["category"],
    city: String(record.city ?? ""),
    locality: String(record.locality ?? ""),
    address: String(record.address ?? ""),
    priceInr: Number(record.price_inr ?? record.priceInr ?? 0),
    bedrooms: Number(record.bedrooms ?? 0),
    bathrooms: Number(record.bathrooms ?? 0),
    areaSqFt: Number(record.area_sq_ft ?? record.areaSqFt ?? 0),
    furnishing: normalizeFurnishing(record.furnishing),
    description: String(record.description ?? ""),
    amenities: Array.isArray(record.amenities) ? record.amenities.map(String) : [],
    images: Array.isArray(record.images)
      ? record.images.filter((image): image is string => typeof image === "string")
      : [],
    availability: (record.availability ?? "available") as PropertyInput["availability"],
    featured: Boolean(record.featured),
    createdAt: dateValue(record.created_at ?? record.createdAt),
    updatedAt: dateValue(record.updated_at ?? record.updatedAt),
  }
}

export async function getProperties({
  includeUnavailable = false,
  limit = 500,
}: {
  includeUnavailable?: boolean
  limit?: number
} = {}) {
  const supabase = await createClient()
  let query = supabase.from("properties").select("*").limit(
    Math.min(Math.max(limit, 1), 500),
  )

  if (!includeUnavailable) {
    query = query.eq("availability", "available")
  }

  const { data, error } = await query
  if (error) throw error

  const originalRecords = (data ?? []).map((row) => serializeProperty(row))
  const originalIds = new Set(originalRecords.map((property) => property.id))

  const additionalDemoRecords = demoRecords.filter(
    (property) =>
      !originalIds.has(property.id) &&
      (includeUnavailable || property.availability === "available"),
  )

  return [...originalRecords, ...additionalDemoRecords].slice(
    0,
    Math.min(Math.max(limit, 1), 500),
  )
}

export async function getPropertyById(id: string): Promise<PropertyRecord | null> {
  const demoProperty = demoRecords.find((property) => property.id === id)
  if (demoProperty) return demoProperty

  const supabase = await createClient()
  const { data, error } = await supabase
    .from("properties")
    .select("*")
    .eq("id", id)
    .eq("availability", "available")
    .maybeSingle()

  if (error) throw error
  if (!data) return null

  return serializeProperty(data)
}

export function filterProperties(items: PropertyRecord[], params: URLSearchParams) {
  const purpose = params.get("purpose")?.toLowerCase()
  const location = normalizeLocationFilter(params.get("location") ?? "")
  const category = params.get("category")?.toLowerCase()
  const search = params.get("q")?.trim().toLowerCase()
  const minPrice = Number(params.get("minPrice") || 0)
  const maxPrice = Number(params.get("maxPrice") || 0)
  const minBedrooms = Number(params.get("minBedrooms") || 0)
  const furnishing = params.get("furnishing")?.toLowerCase()
  const featuredOnly = params.get("featured") === "true"

  return items.filter((property) => {
    const locationText = normalizeLocationFilter(`${property.city} ${property.locality}`)
    const searchable =
      `${property.title} ${locationText} ${property.address} ${property.category} ${property.description}`.toLowerCase()

    if (purpose && property.purpose !== purpose) return false
    if (location && !locationText.includes(location)) return false
    if (category && !matchesCategory(property.category, category)) return false
    if (search && !searchable.includes(search)) return false
    if (minPrice && property.priceInr < minPrice) return false
    if (maxPrice && property.priceInr > maxPrice) return false
    if (minBedrooms && property.bedrooms < minBedrooms) return false
    if (furnishing && property.furnishing !== furnishing) return false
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
  else {
    sorted.sort((a, b) => {
      const aIsVirar = normalizeLocationFilter(`${a.city} ${a.locality}`).includes("virar")
      const bIsVirar = normalizeLocationFilter(`${b.city} ${b.locality}`).includes("virar")
      return Number(!aIsVirar) - Number(!bIsVirar) ||
        b.createdAt.localeCompare(a.createdAt)
    })
  }

  const page = Math.max(1, Number(params.get("page") || 1))
  const pageSize = Math.min(24, Math.max(1, Number(params.get("pageSize") || 12)))

  return {
    items: sorted.slice((page - 1) * pageSize, page * pageSize),
    total: sorted.length,
    page,
    pageSize,
  }
}






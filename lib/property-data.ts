import "server-only"

import { readFileSync } from "node:fs"
import { join } from "node:path"
import { createClient } from "@/lib/supabase/server"
import type { PropertyInput } from "@/lib/property-schema"
import { normalizeLocationFilter } from "@/lib/property-location-filters"
import { safePropertyMediaUrl } from "@/lib/security-validation.mjs"

export type PropertyRecord = PropertyInput & {
  id: string
  propertyCode: string
  createdAt: string
  updatedAt: string
}

type DemoPropertySource = Record<string, unknown>

const categoryKeywords: Record<string, string[]> = {
  apartment: ["apartment", "flat", "rk", "studio", "bhk"],
  house: ["house"],
  villa: ["villa"],
  shop: ["shop", "retail"],
  office: ["office"],
  showroom: ["showroom"],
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

function demoPurpose(source: DemoPropertySource): PropertyInput["purpose"] {
  const text = `${String(source.category ?? "")} ${String(source.listing_type ?? "")}`.toLowerCase()

  if (text.includes("rent")) return "rent"
  if (text.includes("commercial")) return "commercial"
  if (text.includes("investment")) return "investment"

  return "buy"
}

function demoCategory(source: DemoPropertySource): PropertyInput["category"] {
  const text = String(source.property_type ?? "").toLowerCase()

  if (text.includes("showroom")) return "showroom"
  if (text.includes("villa")) return "villa"
  if (text.includes("house")) return "house"
  if (text.includes("shop") || text.includes("retail")) return "shop"
  if (text.includes("office")) return "office"
  if (text.includes("land") || text.includes("plot")) return "land"
  if (text.includes("apartment") || text.includes("flat") || text.includes("bhk")) return "apartment"

  return "other"
}

function mapDemoProperty(source: DemoPropertySource): PropertyRecord {
  const propertyCode = String(source.id ?? "")
  const imageUrl = String(source.image_url ?? "").trim()
  const existingImages = Array.isArray(source.images)
    ? source.images.map((image) => safePropertyMediaUrl(image)).filter((image): image is string => image !== null)
    : []

  const images = [
    ...existingImages,
    ...(safePropertyMediaUrl(imageUrl) ? [safePropertyMediaUrl(imageUrl)!] : []),
  ]

  return {
    id: `demo-${propertyCode}`,
    propertyCode: `DEMO-${propertyCode}`,
    title: String(source.title ?? "Demo Property"),
    purpose: demoPurpose(source),
    category: demoCategory(source),
    city: String(source.city ?? ""),
    locality: String(source.location ?? source.locality ?? ""),
    address: String(source.address ?? source.location ?? ""),
    priceInr: Number(source.price ?? source.price_inr ?? 0),
    bedrooms: Number(source.bedrooms ?? 0),
    bathrooms: Number(source.bathrooms ?? 0),
    areaSqFt: Number(source.area_sqft ?? source.area_sq_ft ?? 0),
    furnishing: normalizeFurnishing(source.furnishing),
    description: String(source.description ?? ""),
    amenities: Array.isArray(source.amenities) ? source.amenities.map(String) : [],
    images,
    video: safePropertyMediaUrl(source.video) ?? undefined,
    availability: "available",
    featured: Boolean(source.featured),
    createdAt: dateValue(source.created_at ?? source.createdAt),
    updatedAt: dateValue(source.updated_at ?? source.updatedAt),
  }
}

function getDemoProperties(): PropertyRecord[] {
  const filePath = join(process.cwd(), "data", "demo-properties.json")
  const parsed = JSON.parse(readFileSync(filePath, "utf8")) as unknown

  if (Array.isArray(parsed)) {
    return parsed.map((item) => mapDemoProperty(item as DemoPropertySource))
  }

  if (parsed && typeof parsed === "object") {
    const root = parsed as Record<string, unknown>
    const rows = Array.isArray(root.properties)
      ? root.properties
      : Array.isArray(root.data)
        ? root.data
        : Array.isArray(root.listings)
          ? root.listings
          : []

    return rows.map((item) => mapDemoProperty(item as DemoPropertySource))
  }

  return []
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
      ? record.images.map((image) => safePropertyMediaUrl(image)).filter((image): image is string => image !== null)
      : [],
    video: safePropertyMediaUrl(record.video) ?? undefined,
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
  const safeLimit = Math.min(Math.max(limit, 1), 500)
  const supabase = await createClient()

  const { data, error } = await supabase
    .from("properties")
    .select("*")
    .order("updated_at", { ascending: false })
    .limit(500)

  if (error) throw error

  const records = (data ?? []).map((row) => serializeProperty(row))

  const visibleRecords = includeUnavailable
    ? records
    : records.filter((property) => property.availability === "available")

  return visibleRecords.slice(0, safeLimit)
}
export async function getPropertyById(id: string): Promise<PropertyRecord | null> {
  if (id.startsWith("demo-")) {
    return getDemoProperties().find((property) => property.id === id) ?? null
  }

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

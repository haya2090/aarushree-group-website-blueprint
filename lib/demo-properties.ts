import demoProperties from "@/data/demo-properties.json"
import type { Listing } from "@/components/property-card"

type DemoProperty = {
  id: string
  title: string
  category: "sale" | "rent" | "investment"
  property_type: string
  price: number
  location: string
  city: string
  bedrooms: number
  bathrooms: number
  area_sqft: number
  furnishing: string
  amenities: string[]
  description: string
  availability: string
  featured: boolean
}

const purposeByCategory = { sale: "buy", rent: "rent", investment: "investment" } as const

const residentialImages = ["/residential-night.png", "/luxury-home-night.png", "/real-estate-hero.png", "/western-suburbs-night.png"]
const demoVideo = "/mumbai-skyline-loop.mp4"

function imagesFor(property: DemoProperty): string[] {
  if (/plot|land/i.test(property.property_type)) return ["/real-estate-land.png"]
  if (/commercial|office|shop/i.test(property.property_type)) return ["/commercial-district-night.png"]
  const start = Array.from(property.id).reduce((sum, character) => sum + character.charCodeAt(0), 0) % residentialImages.length
  return [residentialImages[start], residentialImages[(start + 1) % residentialImages.length]]
}

export const demoListings: Listing[] = (demoProperties.properties as DemoProperty[]).map((property) => ({
  id: property.id,
  propertyCode: property.id,
  title: property.title,
  purpose: purposeByCategory[property.category],
  category: property.property_type,
  city: property.city,
  locality: property.location,
  priceInr: property.price,
  bedrooms: property.bedrooms,
  bathrooms: property.bathrooms,
  areaSqFt: property.area_sqft,
  images: imagesFor(property),
  video: demoVideo,
  featured: property.featured,
  description: property.description,
  availability: property.availability,
  furnishing: property.furnishing,
  amenities: property.amenities,
}))

export const demoFeaturedListings = demoListings.filter((listing) => listing.featured).slice(0, 3)

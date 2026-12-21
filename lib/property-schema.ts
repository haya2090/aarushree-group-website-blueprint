import { z } from "zod"
import { isAllowedPropertyMediaUrl } from "@/lib/security-validation.mjs"

export const listingPurposes = ["buy", "rent", "commercial", "investment"] as const
export const propertyCategories = ["apartment", "house", "villa", "shop", "office", "showroom", "land", "other"] as const
export const availabilityOptions = ["available", "sold", "rented", "off-market"] as const

export const propertySchema = z.object({
  title: z.string().trim().min(4).max(140),
  purpose: z.enum(listingPurposes),
  category: z.enum(propertyCategories),
  city: z.string().trim().min(2).max(80),
  locality: z.string().trim().min(2).max(100),
  address: z.string().trim().max(240).default(""),
  priceInr: z.coerce.number().int().positive().max(10_000_000_000),
  bedrooms: z.coerce.number().int().min(0).max(30).default(0),
  bathrooms: z.coerce.number().int().min(0).max(30).default(0),
  areaSqFt: z.coerce.number().positive().max(10_000_000),
  furnishing: z.enum(["furnished", "semi-furnished", "unfurnished", "not-applicable"]).default("not-applicable"),
  description: z.string().trim().min(20).max(6000),
  amenities: z.array(z.string().trim().min(1).max(60)).max(30).default([]),
  images: z.array(z.string().refine(isAllowedPropertyMediaUrl, "Use HTTPS property media from approved storage.")).max(12).default([]),
  video: z.string().refine(isAllowedPropertyMediaUrl, "Use HTTPS property media from approved storage.").optional(),
  availability: z.enum(availabilityOptions).default("available"),
  featured: z.boolean().default(false),
})

export type PropertyInput = z.infer<typeof propertySchema>
export type ListingPurpose = (typeof listingPurposes)[number]

export const enquirySchema = z.object({
  name: z.string().trim().min(2).max(100),
  phone: z.string().trim().regex(/^\+[1-9]\d{7,14}$/),
  email: z.union([z.string().trim().email().max(160), z.literal("")]).optional(),
  propertyId: z.string().trim().max(100).optional().default(""),
  propertyTitle: z.string().trim().max(160).optional().default(""),
  purpose: z.enum(listingPurposes).optional(),
  budgetInr: z.coerce.number().positive().max(10_000_000_000).optional(),
  message: z.string().trim().min(10).max(2000),
  preferredContact: z.enum(["phone", "whatsapp", "email"]).default("phone"),
})

export const visitSchema = z.object({
  propertyId: z.string().trim().min(1).max(100),
  requestedDate: z.string().date(),
  requestedTime: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/),
  note: z.string().trim().max(1000).optional().default(""),
})

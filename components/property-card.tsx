"use client"

import Image from "next/image"
import Link from "next/link"
import { useState } from "react"
import { useRouter } from "next/navigation"
import useSWR, { useSWRConfig } from "swr"
import { ArrowUpRight, Heart, MapPin } from "lucide-react"
import { motion } from "motion/react"
import { getDemoFavouriteIds, setDemoFavouriteIds } from "@/lib/demo-favourites"
import { safePropertyMediaUrl } from "@/lib/security-validation.mjs"

export type Listing = {
  id: string; propertyCode: string; title: string; purpose: "buy" | "rent" | "commercial" | "investment"; category: string; city: string; locality: string; address?: string
  priceInr: number; bedrooms: number; bathrooms: number; areaSqFt: number; images: string[]; featured: boolean; description: string
  availability: string; furnishing: string; amenities: string[]; video?: string
}

const formatPrice = (price: number, purpose: string) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(price) + (purpose === "rent" ? " / month" : "")

export function PropertyCard({ property }: { property: Listing }) {
  const router = useRouter()
  const { mutate } = useSWRConfig()
  const [busy, setBusy] = useState(false)
  const { data: savedIds = [] } = useSWR<string[]>("/api/favourites", async (url: string) => {
    const response = await fetch(url)
    if (!response.ok) return []
    const data = await response.json()
    return data.previewOnly ? getDemoFavouriteIds() : data.propertyIds as string[]
  })
  const isSaved = savedIds.includes(property.id)
  const image = safePropertyMediaUrl(property.images?.[0])

  async function toggleSaved() {
    setBusy(true)
    try {
      const response = await fetch("/api/favourites", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ propertyId: property.id, saved: !isSaved }) })
      if (response.status === 401) return router.push(`/login?next=${encodeURIComponent(window.location.pathname)}`)
      if (!response.ok) throw new Error("Couldnâ€™t update saved properties.")
      const result = await response.json()
      if (result.previewOnly) {
        setDemoFavouriteIds(isSaved ? savedIds.filter((id) => id !== property.id) : [...savedIds, property.id])
      }
      await mutate("/api/favourites", (ids: string[] = []) => isSaved ? ids.filter((id) => id !== property.id) : [...ids, property.id], { revalidate: false })
    } catch {
      window.alert("Couldnâ€™t update this saved property. Please try again.")
    } finally {
      setBusy(false)
    }
  }

  return <motion.article className="property-card" initial={{ opacity: 0, y: 28, scale: 0.98 }} whileInView={{ opacity: 1, y: 0, scale: 1 }} viewport={{ once: true, amount: 0.15 }} whileHover={{ y: -7 }} transition={{ duration: 0.55, ease: "easeOut" }}>
    <Link className="property-image" href={`/properties/${property.id}`} aria-label={`View ${property.title}`}>
      {image ? <Image src={image} alt={property.title} fill unoptimized sizes="(max-width: 700px) 100vw, 33vw" /> : <Image src="/real-estate-listings.webp" alt="Aarushree property" fill unoptimized sizes="(max-width: 700px) 100vw, 33vw" />}
      <span className="property-purpose">{property.purpose}</span>{(property.id.startsWith("demo-") || property.propertyCode.startsWith("DEMO-")) && <span className="property-demo-badge">DEMO SAMPLE</span>}
    </Link>
    <div className="property-card-body">
      <div className="property-card-top"><span className="property-code">{property.propertyCode}</span><button className={`favourite-button${isSaved ? " is-saved" : ""}`} type="button" aria-label={isSaved ? "Remove from saved properties" : "Save property"} aria-pressed={isSaved} disabled={busy} onClick={toggleSaved}><Heart aria-hidden="true" /></button></div>
      <h3><Link href={`/properties/${property.id}`}>{property.title}</Link></h3>
      <p className="property-location"><MapPin aria-hidden="true" />{property.locality}, {property.city}</p>
      <strong className="property-price">{formatPrice(property.priceInr, property.purpose)}</strong>
      <div className="property-facts"><span>{property.bedrooms ? `${property.bedrooms} BHK` : property.category}</span><span>{property.areaSqFt.toLocaleString("en-IN")} sq ft</span></div>
      <Link className="property-details-link" href={`/properties/${property.id}`}>View details <ArrowUpRight aria-hidden="true" /></Link>
    </div>
  </motion.article>
}










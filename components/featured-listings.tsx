"use client"

import useSWR from "swr"
import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import { PropertyCard, type Listing } from "@/components/property-card"
import { demoFeaturedListings } from "@/lib/demo-properties"

const fetcher = async (url: string) => { const response = await fetch(url); if (!response.ok) throw new Error("Listings unavailable"); return response.json() }

export function FeaturedListings() {
  const { data, error } = useSWR("/api/properties?featured=true&pageSize=3", fetcher)
  const liveProperties: Listing[] = data?.items ?? []
  const isSettled = Boolean(data || error)
  const properties: Listing[] = liveProperties.length ? liveProperties : isSettled ? demoFeaturedListings : []
  return <>
    {properties.length ? <div className="property-grid featured-grid">{properties.map((property) => <PropertyCard key={property.id} property={property} />)}</div> : <div className="listing-empty"><span className="empty-index">01 / —</span><div className="empty-content"><span className="empty-dot" /><h3>New listings will appear here.</h3><p>Our team is preparing verified property listings. Tell us what you need and we’ll help you search across Virar, Nalasopara, Vasai and Mumbai.</p><Link className="underlined-link" href="/contact">Enquire with our team <ArrowUpRight aria-hidden="true" /></Link></div><span className="empty-mark">A</span></div>}
    <Link className="underlined-link view-all-properties" href="/properties">View all properties <ArrowUpRight aria-hidden="true" /></Link>
  </>
}

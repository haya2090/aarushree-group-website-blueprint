"use client"

import { useState } from "react"
import Link from "next/link"
import useSWR from "swr"
import { Search, SlidersHorizontal } from "lucide-react"
import { PropertyCard, type Listing } from "@/components/property-card"
import { locationFilterGroups } from "@/lib/property-location-filters"

type SearchValues = { purpose?: string; location?: string; category?: string; q?: string }
const fetcher = async (url: string) => { const response = await fetch(url); const data = await response.json(); if (!response.ok) throw Object.assign(new Error(data.error ?? "Unable to load properties."), { status: response.status }); return data }

export function PropertyExplorer({ title = "Explore properties", initial = {} }: { title?: string; initial?: SearchValues }) {
  const [purpose, setPurpose] = useState(initial.purpose ?? "")
  const [location, setLocation] = useState(initial.location ?? "")
  const [search, setSearch] = useState(initial.q ?? "")
  const [category, setCategory] = useState(initial.category ?? "")
  const [minPrice, setMinPrice] = useState("")
  const [maxPrice, setMaxPrice] = useState("")
  const [minBedrooms, setMinBedrooms] = useState("")
  const [furnishing, setFurnishing] = useState("")
  const [sort, setSort] = useState("virar-first")
  const [filters, setFilters] = useState({ purpose, location, category, search, minPrice, maxPrice, minBedrooms, furnishing, sort })
  const [page, setPage] = useState(1)
  const params = new URLSearchParams()
  if (filters.purpose) params.set("purpose", filters.purpose)
  if (filters.location) params.set("location", filters.location)
  if (filters.category) params.set("category", filters.category)
  if (filters.search) params.set("q", filters.search)
  if (filters.minPrice) params.set("minPrice", filters.minPrice)
  if (filters.maxPrice) params.set("maxPrice", filters.maxPrice)
  if (filters.minBedrooms) params.set("minBedrooms", filters.minBedrooms)
  if (filters.furnishing) params.set("furnishing", filters.furnishing)
  if (filters.sort) params.set("sort", filters.sort)
  params.set("page", String(page))
  const { data, error, isLoading } = useSWR(`/api/properties?${params}`, fetcher)
  const properties: Listing[] = data?.items ?? []

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setPage(1)
    setFilters({ purpose, location, category, search: search.trim(), minPrice, maxPrice, minBedrooms, furnishing, sort })
  }

  return <main className="portal-main">
    <section className="page-intro"><span className="section-kicker">PUNE Â· NASHIK</span><h1>{title.split(" ").slice(0, -1).join(" ")}{" "}<em>{title.split(" ").at(-1)}.</em></h1><p>Search active Aarushree listings across Pune and Nashik. Every listing is managed by our team.</p></section>
    <form className="property-search-form" onSubmit={submit}>
      <label>Looking to<select value={purpose} onChange={(event) => setPurpose(event.target.value)}><option value="">Any purpose</option><option value="buy">Buy</option><option value="rent">Rent</option><option value="commercial">Commercial</option><option value="investment">Investment</option></select></label>
      <label>Area<select value={location} onChange={(event) => setLocation(event.target.value)}><option value="">All locations</option>{locationFilterGroups.map((group) => <optgroup key={group.value} label={group.label}><option value={group.value}>All {group.label}</option>{group.areas.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}</optgroup>)}</select></label>
      <label>Property type<select value={category} onChange={(event) => setCategory(event.target.value)}><option value="">Any type</option><option value="apartment">Apartment</option><option value="house">House</option><option value="villa">Villa</option><option value="shop">Shop</option><option value="office">Office</option><option value="showroom">Showroom</option><option value="land">Land</option></select></label>
      <label>Search<input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Area or keyword" /></label>
      <label>Min budget<input value={minPrice} onChange={(event) => setMinPrice(event.target.value)} type="number" min="0" placeholder="â‚¹ minimum" /></label>
      <label>Max budget<input value={maxPrice} onChange={(event) => setMaxPrice(event.target.value)} type="number" min="0" placeholder="â‚¹ maximum" /></label>
      <label>Bedrooms<select value={minBedrooms} onChange={(event) => setMinBedrooms(event.target.value)}><option value="">Any</option><option value="1">1+ BHK</option><option value="2">2+ BHK</option><option value="3">3+ BHK</option><option value="4">4+ BHK</option></select></label>
      <label>Furnishing<select value={furnishing} onChange={(event) => setFurnishing(event.target.value)}><option value="">Any</option><option value="furnished">Furnished</option><option value="semi-furnished">Semi-furnished</option><option value="unfurnished">Unfurnished</option><option value="not-applicable">Not applicable</option></select></label>
      <button className="portal-button" type="submit"><Search aria-hidden="true" /> Search</button>
    </form>
    <div className="listings-toolbar"><p>{isLoading ? "Loading listingsâ€¦" : `${data?.total ?? 0} active ${data?.total === 1 ? "property" : "properties"}`}</p><label><SlidersHorizontal aria-hidden="true" /><span className="sr-only">Sort properties</span><select value={sort} onChange={(event) => { setSort(event.target.value); setFilters((current) => ({ ...current, sort: event.target.value })); setPage(1) }}><option value="virar-first">Virar first</option><option value="newest">Recently added</option><option value="price-asc">Price: low to high</option><option value="price-desc">Price: high to low</option></select></label></div>
    {error ? <section className="listing-empty" role="status"><h2>Listings are not connected yet.</h2><p>{error.status === 503 ? "Property listings are temporarily unavailable. Please try again later." : error.message}</p><Link href="/contact">Ask our team about available properties</Link></section> : isLoading ? <div className="property-grid" aria-label="Loading properties">{[0, 1, 2].map((value) => <div className="property-skeleton" key={value} />)}</div> : properties.length ? <div className="property-grid">{properties.map((property) => <PropertyCard key={property.id} property={property} />)}</div> : <section className="listing-empty"><span className="empty-index">NO LIVE LISTINGS</span><div><span className="empty-dot" /><h2>No properties match this search.</h2><p>Try another area or contact our team for current availability. We focus on Virar, Nalasopara and Vasai, and help clients across Mumbai.</p><Link className="underlined-link" href="/contact">Talk to our property team â†’</Link></div></section>}
    {data?.total > data?.page * data?.pageSize && <div className="pagination"><button type="button" className="portal-button secondary-button" onClick={() => setPage((value) => Math.max(1, value - 1))} disabled={page <= 1}>Previous</button><span>Page {page}</span><button type="button" className="portal-button secondary-button" onClick={() => setPage((value) => value + 1)}>Next</button></div>}
  </main>
}




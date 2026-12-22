"use client"

import Image from "next/image"
import Link from "next/link"
import { useState } from "react"
import { useRouter } from "next/navigation"
import useSWR from "swr"
import { ArrowLeft, ArrowUpRight, Bath, BedDouble, MapPin, Ruler, CalendarDays } from "lucide-react"
import { EnquiryForm } from "@/components/enquiry-form"
import type { Listing } from "@/components/property-card"
import { defaultBusinessSettings } from "@/lib/site-settings"
import { safePropertyMediaUrl, safeTelHref, safeWhatsAppHref } from "@/lib/security-validation.mjs"

const fetcher = async (url: string) => { const response = await fetch(url); const data = await response.json(); if (!response.ok) throw Object.assign(new Error(data.error ?? "Unable to load property."), { status: response.status }); return data }

export function PropertyDetails({ id }: { id: string }) {
  const router = useRouter()
  const { data, error, isLoading } = useSWR(`/api/properties/${encodeURIComponent(id)}`, fetcher)
  const { data: settingsData } = useSWR("/api/settings", fetcher)
  const settings = settingsData?.settings ?? defaultBusinessSettings
  const property: Listing | undefined = data?.property
  const safeImages = property?.images?.map((image) => safePropertyMediaUrl(image)).filter((image): image is string => image !== null) ?? []
  const safeVideo = safePropertyMediaUrl(property?.video)
  const phoneHref = safeTelHref(settings.phonePrimary)
  const whatsappHref = safeWhatsAppHref(settings.whatsapp, property ? `Hello Aarushree, I’m interested in ${property.title} (ID ${property.propertyCode}).` : undefined)
  const [imageIndex, setImageIndex] = useState(0)
  const [date, setDate] = useState("")
  const [time, setTime] = useState("11:00")
  const [visitMessage, setVisitMessage] = useState("")
  const [visitPending, setVisitPending] = useState(false)

  async function requestVisit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!property) return
    setVisitPending(true)
    setVisitMessage("")
    try {
      const response = await fetch("/api/visits", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ propertyId: property.id, requestedDate: date, requestedTime: time }) })
      const result = await response.json()
      if (response.status === 401) return router.push(`/login?next=${encodeURIComponent(window.location.pathname)}`)
      if (!response.ok) throw new Error(result.error ?? "Couldn’t request a visit.")
      setVisitMessage("Your visit request has been sent. The team will confirm the time.")
    } catch (cause) {
      setVisitMessage(cause instanceof Error ? cause.message : "Couldn’t request a visit.")
    } finally {
      setVisitPending(false)
    }
  }

  if (isLoading) return <main className="portal-main"><p className="portal-status">Loading property details…</p></main>
  if (error || !property) return <main className="portal-main"><section className="listing-empty"><h1>{error?.status === 503 ? "Property listings aren’t connected yet." : "Property not available."}</h1><p>{error?.message ?? "This listing may have been removed or is no longer available."}</p><Link href="/properties" className="underlined-link">Browse all properties <ArrowUpRight aria-hidden="true" /></Link></section></main>

  const price = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(property.priceInr)
  return <main className="portal-main detail-main">
    <Link href="/properties" className="back-link"><ArrowLeft aria-hidden="true" /> All properties</Link>
    <div className="detail-heading"><div><span className="section-kicker">{property.propertyCode} · {property.purpose.toUpperCase()}</span><h1>{property.title}</h1><p><MapPin aria-hidden="true" /> {property.locality}, {property.city}</p></div><strong>{price}{property.purpose === "rent" ? <small> / month</small> : null}</strong></div>
    {safeImages.length ? <section className="detail-gallery"><div className="detail-main-image"><Image src={safeImages[Math.min(imageIndex, safeImages.length - 1)]} alt={`${property.title} property view ${imageIndex + 1}`} fill unoptimized sizes="(max-width: 800px) 100vw, 70vw" /></div><div className="detail-thumbnails">{safeImages.map((image, index) => <button type="button" key={image} aria-label={`View image ${index + 1}`} aria-pressed={imageIndex === index} onClick={() => setImageIndex(index)}><Image src={image} alt="" fill unoptimized sizes="100px" /></button>)}</div></section> : <div className="detail-image-empty"><span>AARUSHREE</span><small>PROPERTY DETAILS</small></div>}
    {safeVideo && <div className="detail-video"><video src={safeVideo} poster={safeImages[0]} controls playsInline preload="metadata" aria-label={`Video of ${property.title}`} /></div>}
    <div className="detail-layout"><div className="detail-copy"><div className="property-facts detail-facts"><span><BedDouble aria-hidden="true" /> {property.bedrooms ? `${property.bedrooms} bedrooms` : property.category}</span><span><Bath aria-hidden="true" /> {property.bathrooms} bathrooms</span><span><Ruler aria-hidden="true" /> {property.areaSqFt.toLocaleString("en-IN")} sq ft</span></div><h2>About this property</h2><p>{property.description}</p><h2>Property information</h2><dl className="property-specs"><div><dt>Type</dt><dd>{property.category}</dd></div><div><dt>Availability</dt><dd>{property.availability}</dd></div><div><dt>Furnishing</dt><dd>{property.furnishing}</dd></div><div><dt>Area</dt><dd>{property.areaSqFt.toLocaleString("en-IN")} sq ft</dd></div></dl>{property.amenities?.length > 0 && <><h2>Amenities</h2><ul className="amenity-list">{property.amenities.map((amenity) => <li key={amenity}>{amenity}</li>)}</ul></>}</div><aside className="detail-aside">{phoneHref && <a className="portal-button" href={phoneHref}>Call Aarushree <ArrowUpRight aria-hidden="true" /></a>}{whatsappHref && <a className="whatsapp-button" href={whatsappHref} target="_blank" rel="noreferrer">WhatsApp about this property</a>}<section className="detail-form-panel"><span className="section-kicker">PLAN A VISIT</span><h2>See it in person.</h2><form className="portal-form" onSubmit={requestVisit}><label>Preferred date<input type="date" value={date} onChange={(event) => setDate(event.target.value)} min={new Date().toISOString().slice(0, 10)} required /></label><label>Preferred time<input type="time" value={time} onChange={(event) => setTime(event.target.value)} required /></label>{visitMessage && <p className="form-success" role="status">{visitMessage}</p>}<button className="portal-button" type="submit" disabled={visitPending}>{visitPending ? "Sending…" : "Request a visit"}<CalendarDays aria-hidden="true" /></button></form></section></aside></div>
    <section className="detail-enquiry"><span className="section-kicker">INTERESTED IN THIS PROPERTY?</span><h2>Start a conversation.</h2><EnquiryForm propertyId={property.id} propertyTitle={property.title} purpose={property.purpose as Listing["purpose"]} /></section>
  </main>
}

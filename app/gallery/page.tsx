"use client"

import Image from "next/image"
import Link from "next/link"
import useSWR from "swr"
import { PortalShell } from "@/components/site-chrome"
import { safePropertyMediaUrl } from "@/lib/security-validation.mjs"

const fetcher = async (url: string) => { const response = await fetch(url); if (!response.ok) throw new Error("Property images are unavailable yet."); return response.json() }
export default function GalleryPage() {
  const { data, error, isLoading } = useSWR("/api/properties?pageSize=24", fetcher)
  const images = (data?.items ?? []).flatMap((property: { id: string; title: string; images: string[] }) => (property.images ?? []).map((src) => safePropertyMediaUrl(src)).filter((src): src is string => src !== null).map((src, index) => ({ src, title: property.title, id: property.id, index })))
  return <PortalShell><main className="portal-main"><section className="page-intro"><span className="section-kicker">AARUSHREE GROUP · PROPERTY GALLERY</span><h1>Spaces worth <em>seeing.</em></h1><p>Photos are shown from current Aarushree property listings only.</p></section>{error ? <div className="listing-empty"><h2>Gallery not connected yet.</h2><p>{error.message}</p></div> : isLoading ? <p className="portal-status">Loading property images…</p> : images.length ? <div className="gallery-grid">{images.map((image: { src: string; title: string; id: string; index: number }) => <Link href={`/properties/${image.id}`} className="gallery-image" key={`${image.id}-${image.index}`}><Image src={image.src} alt={`${image.title}, photo ${image.index + 1}`} fill unoptimized sizes="(max-width: 700px) 100vw, 33vw" /><span>{image.title}</span></Link>)}</div> : <div className="listing-empty"><span className="empty-index">NO PHOTOS YET</span><div><h2>Property photos will appear here.</h2><p>Only photos attached to live listings are displayed. Browse available properties or ask us about current options.</p><Link className="underlined-link" href="/properties">Browse properties →</Link></div></div>}</main></PortalShell>
}

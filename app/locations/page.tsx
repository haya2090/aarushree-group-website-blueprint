import Image from "next/image"
import Link from "next/link"
import { ArrowUpRight, MapPin } from "lucide-react"
import { PortalShell } from "@/components/site-chrome"

const locations = [
  { name: "Virar", area: "Virar West", image: "/residential-night.png", detail: "Our home ground. Explore well-connected neighbourhoods, new residential communities and everyday conveniences." },
  { name: "Nalasopara", area: "Nalasopara East & West", image: "/real-estate-hero.png", detail: "A growing residential market with a range of homes, local services and links across the western suburbs." },
  { name: "Vasai", area: "Vasai East & West", image: "/real-estate-land.png", detail: "Find a little more room to grow, from established neighbourhoods to emerging property opportunities." },
  { name: "Mumbai", area: "Across the city", image: "/western-suburbs-night.png", detail: "For residential, commercial and investment enquiries across Mumbai, speak with our local property team." },
]

export default function LocationsPage() {
  return <PortalShell><main className="portal-main locations-page">
    <section className="page-intro"><span className="section-kicker">AARUSHREE GROUP · OUR LOCATIONS</span><h1>Rooted nearby.<br /><em>Connected to more.</em></h1><p>We know the western suburbs because we work here. Tell us the place, pace and kind of property you have in mind.</p></section>
    <section className="locations-page-grid" aria-label="Property locations">{locations.map((location, index) => <article className="locations-page-card" key={location.name}>
      <div className="locations-page-image"><Image src={location.image} alt={`Residential architecture in ${location.area}`} fill sizes="(max-width: 700px) 100vw, 50vw" /><span>0{index + 1} / 04</span></div>
      <div className="locations-page-copy"><span className="section-kicker"><MapPin aria-hidden="true" /> {location.area}</span><h2>{location.name}</h2><p>{location.detail}</p><Link className="underlined-link" href={`/properties?location=${location.name.toLowerCase()}`}>Explore properties <ArrowUpRight aria-hidden="true" /></Link></div>
    </article>)}</section>
    <section className="locations-page-cta"><span className="section-kicker">NOT SURE WHERE TO START?</span><h2>Let&apos;s find your place in the map.</h2><p>Tell us what you&apos;re looking for and our team will help you explore the right neighbourhoods.</p><Link className="button-gold" href="/contact">Talk with our team <ArrowUpRight aria-hidden="true" /></Link></section>
  </main></PortalShell>
}

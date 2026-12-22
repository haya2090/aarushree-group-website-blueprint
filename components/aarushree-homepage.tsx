"use client"

import { useEffect, useRef, useState, type CSSProperties } from "react"
import Image from "next/image"
import Link from "next/link"
import useSWR from "swr"
import { ArrowRight, ArrowUpRight, Building2, ChevronDown, MapPin, MoveUpRight, ShieldCheck, Sparkles } from "lucide-react"
import { FeaturedListings } from "@/components/featured-listings"
import { SiteFooter, SiteHeader } from "@/components/site-chrome"
import { defaultBusinessSettings } from "@/lib/site-settings"
import { safeMailtoHref, safeTelHref, safeWhatsAppHref } from "@/lib/security-validation.mjs"
import { locationFilterGroups } from "@/lib/property-location-filters"
import { ClientTestimonials, PropertyFaq, WhyAarushree } from "@/components/home-trust-sections"

const categories = [
  { number: "01", name: "Residential", detail: "Homes made for living", icon: Building2, href: "/properties", image: "/residential-night.png" },
  { number: "02", name: "Luxury", detail: "Considered, exceptional spaces", icon: Sparkles, href: "/buy", image: "/luxury-home-night.png" },
  { number: "03", name: "Commercial", detail: "Spaces for what comes next", icon: MoveUpRight, href: "/commercial", image: "/commercial-district-night.png" },
  { number: "04", name: "Investment", detail: "Opportunities with perspective", icon: ShieldCheck, href: "/investment", image: "/western-suburbs-night.png" },
]

const locations = [
  { name: "Virar", detail: "Our home ground, close to home", image: "/residential-night.png", href: "/properties?location=virar" },
  { name: "Nalasopara", detail: "Room to find your next move", image: "/real-estate-hero.png", href: "/properties?location=nalasopara" },
  { name: "Vasai", detail: "A growing place to belong", image: "/real-estate-land.png", href: "/properties?location=vasai" },
  { name: "Naigaon", detail: "Quiet streets and everyday comfort", image: "/western-suburbs-night.png", href: "/properties?location=naigaon" },
]

export function AarushreeHomepage() {
  const heroVideoRef = useRef<HTMLVideoElement>(null)
  const [showAllLocations, setShowAllLocations] = useState(true)
  const visibleLocations = showAllLocations ? locations : locations.slice(0, 2)
  const { data: settingsData } = useSWR("/api/settings", async (url: string) => fetch(url).then((response) => response.json()))
  const settings = settingsData?.settings ?? defaultBusinessSettings
  const primaryPhoneHref = safeTelHref(settings.phonePrimary)
  const secondaryPhoneHref = safeTelHref(settings.phoneSecondary)
  const emailHref = safeMailtoHref(settings.email)
  const whatsappHref = safeWhatsAppHref(settings.whatsapp)

  useEffect(() => {
    const video = heroVideoRef.current
    if (!video) return

    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)")
    const syncPlayback = () => {
      if (motionPreference.matches) {
        video.pause()
        video.currentTime = 0
      } else {
        void video.play().catch(() => undefined)
      }
    }

    syncPlayback()
    motionPreference.addEventListener("change", syncPlayback)
    return () => motionPreference.removeEventListener("change", syncPlayback)
  }, [])

  useEffect(() => {
    const root = document.querySelector(".site-shell")
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return

    const sections = root.querySelectorAll<HTMLElement>(
      ":scope > section.story, :scope > section.office, :scope > section.listings, :scope > section.categories, :scope > section.locations, :scope > section.brokerage, :scope > section.contact"
    )
    if (!sections.length || !("IntersectionObserver" in window)) return

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible")
          observer.unobserve(entry.target)
        }
      })
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" })

    sections.forEach((section) => observer.observe(section))
    root.classList.add("motion-ready")

    return () => {
      observer.disconnect()
      root.classList.remove("motion-ready")
    }
  }, [])

  return (
    <main className="site-shell">
      <SiteHeader overlay />

      <section className="hero" id="top" aria-labelledby="hero-title">
        <div className="hero-media">
          <video ref={heroVideoRef} className="hero-video" poster="/mumbai-skyline-poster.jpg" autoPlay loop muted playsInline preload="metadata" aria-hidden="true">
            <source src="/mumbai-skyline-loop.mp4" type="video/mp4" />
          </video>
          <div className="hero-media-caption">
            <span>MUMBAI CITYSCAPE · REPRESENTATIVE FOOTAGE</span>
            <strong>Closer to the places we call home.</strong>
            <a href="https://www.pexels.com/video/aerial-view-of-mumbai-cityscape-and-skyline-36718865/" target="_blank" rel="noreferrer">Aerial footage by Rajkumarrr comics via Pexels</a>
          </div>
        </div>
        <div className="hero-shade" aria-hidden="true" />
        <div className="hero-content">
          <p className="eyebrow"><span /> AARUSHREE GROUP <i>·</i> REAL ESTATE</p>
          <h1 id="hero-title">Find a place<br />to call <em>yours.</em></h1>
          <p className="hero-description">Property guidance rooted in Virar West, with homes, workplaces and opportunities across the Vasai–Virar belt and Mumbai.</p>
          <div className="hero-actions"><Link className="button-gold" href="/properties">Explore properties <ArrowUpRight aria-hidden="true" /></Link><Link className="button-text" href="/contact">Speak to our team <ArrowUpRight aria-hidden="true" /></Link></div>
        </div>
        <div className="hero-caption"><span>VERIFIED PROPERTY LISTINGS</span><span>RESIDENTIAL · COMMERCIAL · INVESTMENT</span><span>VASAI–VIRAR · MUMBAI</span></div>
      </section>

      <section className="search-band" aria-label="Find a property">
        <div className="search-intro"><span className="section-kicker">VIRAR · NALASOPARA · VASAI · MUMBAI</span><p>Begin your search</p></div>
        <form className="search-fields" action="/properties" method="get">
          <label>Looking to <select name="purpose" aria-label="Looking to"><option value="">Any purpose</option><option value="buy">Buy</option><option value="rent">Rent</option><option value="commercial">Commercial</option><option value="investment">Investment</option></select><ChevronDown aria-hidden="true" /></label>
          <label>Where <select name="location" aria-label="Preferred location"><option value="">All locations</option>{locationFilterGroups.map((group) => <optgroup key={group.value} label={group.label}><option value={group.value}>All {group.label}</option>{group.areas.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}</optgroup>)}</select><ChevronDown aria-hidden="true" /></label>
          <label>Property type <select name="category" aria-label="Property type"><option value="">All properties</option><option value="apartment">Apartment</option><option value="house">House</option><option value="villa">Villa</option><option value="office">Office</option><option value="shop">Shop</option></select><ChevronDown aria-hidden="true" /></label>
          <button className="search-button" type="submit" aria-label="Search properties"><ArrowRight aria-hidden="true" /></button>
        </form>
      </section>

      <section className="story section-pad" id="story">
        <div className="story-label"><span className="section-kicker">01 — OUR APPROACH</span><span className="story-line" /></div>
        <div className="story-copy"><h2>Real estate,<br />with a more <em>personal</em> touch.</h2><div className="story-bottom"><p>Finding the right property is about more than an address. It&apos;s about understanding what matters to you, then making every step feel clear, considered and truly yours.</p><Link className="underlined-link" href="/about">Get to know us <ArrowUpRight aria-hidden="true" /></Link></div></div>
        <div className="story-image"><Image src="/real-estate-story.png" alt="Exterior of a residential apartment community with landscaped grounds" fill sizes="(max-width: 800px) 100vw, 42vw" /><div className="image-note">A considered approach, at every step</div></div>
      </section>

      <section className="office section-pad" id="office">
        <div className="office-copy">
          <span className="section-kicker">YOUR LOCAL PROPERTY TEAM</span>
          <h2>Rooted in <em>Virar West.</em></h2>
          <p>Realty, interiors, renovation and turnkey solutions—together, with a personal touch. Serving Virar, Nalasopara, Vasai and all across Mumbai.</p>
          <address>{settings.address}</address>
          <div className="office-contact">
            {primaryPhoneHref && <a href={primaryPhoneHref}>{settings.phonePrimary}</a>}
            {secondaryPhoneHref && <a href={secondaryPhoneHref}>{settings.phoneSecondary}</a>}
            {emailHref && <a href={emailHref}>{settings.email}</a>}
            {whatsappHref && <a href={whatsappHref} target="_blank" rel="noreferrer">WhatsApp our team <ArrowUpRight aria-hidden="true" /></a>}
          </div>
          <span className="office-hours">OFFICE HOURS <strong>{settings.officeHours}</strong></span>
        </div>
      </section>

      <section className="listings section-pad" id="properties">
        <div className="section-heading"><div><span className="section-kicker">02 — THE COLLECTION</span><h2>Discover your<br /><em>next address.</em></h2></div><p>Verified listings across Virar, Nalasopara, Vasai and Mumbai. Search real availability managed by our team.</p></div>
        <FeaturedListings />
      </section>

      <section className="categories section-pad" id="categories">
        <div className="section-heading categories-heading"><div><span className="section-kicker">03 — FIND YOUR DIRECTION</span><h2>Space for every<br /><em>possibility.</em></h2></div><p>From a first home to a future-facing investment, explore the way you want to live, work and grow.</p></div>
        <div className="category-grid">{categories.map(({ number, name, detail, icon: Icon, href, image }) => <Link href={href} className="category-card" key={name} style={{ "--category-image": `url(${image})` } as CSSProperties}><div className="category-top"><span>{number}</span><Icon aria-hidden="true" /></div><div><h3>{name}</h3><p>{detail}</p></div><ArrowUpRight className="category-arrow" aria-hidden="true" /></Link>)}</div>
      </section>

      <section className="locations section-pad" id="locations" aria-labelledby="locations-title">
        <div className="section-heading locations-heading"><div><span className="section-kicker">04 — WHERE WE WORK</span><h2 id="locations-title">A local view.<br /><em>More possibility.</em></h2></div><p>Rooted in Virar West and connected across the wider western suburbs. Find the neighbourhood that feels right to you.</p></div>
        <div className="location-grid" id="location-grid">{visibleLocations.map((location, index) => <Link className="location-card" href={location.href} key={location.name} style={{ "--location-image": `url(${location.image})` } as CSSProperties}><span className="location-index">0{index + 1} / 04</span><div><span className="location-pin"><MapPin aria-hidden="true" /> WESTERN SUBURBS</span><h3>{location.name}</h3><p>{location.detail}</p><span className="location-explore">Explore properties <ArrowUpRight aria-hidden="true" /></span></div></Link>)}</div>
        <button type="button" className="button-text location-toggle" aria-expanded={showAllLocations} aria-controls="location-grid" onClick={() => setShowAllLocations((open) => !open)}>{showAllLocations ? "Show fewer locations" : "More locations"} <ChevronDown aria-hidden="true" /></button>
        <div className="service-area-map">
          <div className="service-area-map-heading"><div><span className="section-kicker">OUR VIRAR FOOTPRINT</span><h3>Across <em>all of Virar.</em></h3><p>Explore Virar West, Virar East, and the neighbourhoods in between.</p></div><a href="https://www.google.com/maps/search/?api=1&query=19.4559%2C72.8117" target="_blank" rel="noreferrer">Open map <ArrowUpRight aria-hidden="true" /></a></div>
          <iframe title="Map focused on Virar, including Virar West and Virar East" src="https://maps.google.com/maps?q=19.4559%2C72.8117&t=&z=13&ie=UTF8&iwloc=&output=embed" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
        </div>
      </section>

      <WhyAarushree />
      <ClientTestimonials />
      <PropertyFaq />

      <section className="brokerage section-pad" id="brokerage" aria-labelledby="brokerage-title">
        <div className="section-heading brokerage-heading"><div><span className="section-kicker">05 — CLEAR, UPFRONT FEES</span><h2 id="brokerage-title">Straightforward<br /><em>by design.</em></h2></div><p>Our brokerage structure, transcribed from the Aarushree Realty &amp; Interiors fee notice.</p></div>
        <div className="brokerage-layout">
          <div className="fee-groups">
            <section className="fee-group"><h3>Property sale / purchase</h3><p>Flats, shops and land</p><strong>2% <small>fixed · non-negotiable</small></strong></section>
            <section className="fee-group"><h3>Rental agreement</h3><div className="fee-row"><span>1st year</span><strong>1 month&apos;s rent</strong></div><div className="fee-row"><span>2nd year</span><strong>1.5 months&apos; rent</strong></div><div className="fee-row"><span>3rd year</span><strong>2 months&apos; rent</strong></div></section>
            <section className="fee-group"><h3>Rental renewal</h3><div className="fee-row"><span>1-year agreement</span><strong>0.5%</strong></div><div className="fee-row"><span>2-year agreement</span><strong>1%</strong></div></section>
            <p className="fee-note">The posted fee schedule states these charges are fixed and non-negotiable for buyers and rental clients.</p>
          </div>
        </div>
      </section>

      <section className="contact section-pad" id="contact"><div className="contact-top"><span className="section-kicker">06 — THE NEXT STEP</span><span className="contact-index">AARUSHREE GROUP · EST. WITH INTENTION</span></div><div className="contact-main"><h2>Let&apos;s find<br />your <em>next place.</em></h2><div className="contact-action"><p>Tell us a little about what you&apos;re looking for. We&apos;ll take it from there.</p><Link className="button-gold" href="/properties">Explore the collection <ArrowUpRight aria-hidden="true" /></Link><Link className="button-text" href="/contact">Contact our team <ArrowUpRight aria-hidden="true" /></Link><span className="contact-note">For property enquiries and personal guidance</span></div></div></section>

      <SiteFooter />
    </main>
  )
}

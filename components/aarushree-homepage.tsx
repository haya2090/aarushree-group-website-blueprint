"use client"

import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import useSWR from "swr"
import { ArrowDown, ArrowRight, ArrowUpRight, Building2, ChevronDown, Menu, MoveUpRight, ShieldCheck, Sparkles, X } from "lucide-react"
import { FeaturedListings } from "@/components/featured-listings"
import { defaultBusinessSettings } from "@/lib/site-settings"
import { ClientTestimonials, PropertyFaq, WhyAarushree } from "@/components/home-trust-sections"

const categories = [
  { number: "01", name: "Residential", detail: "Homes made for living", icon: Building2, href: "/properties" },
  { number: "02", name: "Luxury", detail: "Considered, exceptional spaces", icon: Sparkles, href: "/buy" },
  { number: "03", name: "Commercial", detail: "Spaces for what comes next", icon: MoveUpRight, href: "/commercial" },
  { number: "04", name: "Investment", detail: "Opportunities with perspective", icon: ShieldCheck, href: "/investment" },
]

const heroScenes = [
  { src: "/real-estate-hero.png", alt: "Residential homes at dusk" },
  { src: "/real-estate-categories.webp", alt: "Retail and commercial spaces on a Mumbai street" },
  { src: "/real-estate-guidance.webp", alt: "Home buyers viewing a property with an advisor" },
  { src: "/real-estate-land.png", alt: "Open land plot near Virar" },
]

export function AarushreeHomepage() {
  const [menuOpen, setMenuOpen] = useState(false)
  const { data: settingsData } = useSWR("/api/settings", async (url: string) => fetch(url).then((response) => response.json()))
  const settings = settingsData?.settings ?? defaultBusinessSettings

  return (
    <main className="site-shell">
      <header className="site-header">
        <Link className="brand" href="#top" aria-label="Aarushree Group home">
          <span className="brand-mark">A</span>
          <span className="brand-copy"><strong>AARUSHREE</strong><small>G R O U P</small></span>
        </Link>
        <nav className="desktop-nav" aria-label="Main navigation">
          <Link href="/about">Our approach</Link><Link href="/properties">Properties</Link><Link href="/buy">Buy</Link><Link href="/rent">Rent</Link><Link href="/commercial">Commercial</Link><Link href="/investment">Investment</Link><Link href="/gallery">Gallery</Link><Link href="/contact">Contact</Link>
        </nav>
        <div className="header-account-links"><Link className="header-login" href="/login">Log in</Link><Link className="header-cta" href="/signup">Sign up <ArrowUpRight aria-hidden="true" /></Link></div>
        <button className="mobile-menu" aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"} aria-expanded={menuOpen} aria-controls="mobile-navigation" onClick={() => setMenuOpen((open) => !open)} type="button">{menuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}</button>
        {menuOpen && <nav className="mobile-nav" id="mobile-navigation" aria-label="Mobile navigation">{[["Our approach", "/about"], ["Properties", "/properties"], ["Buy", "/buy"], ["Rent", "/rent"], ["Commercial", "/commercial"], ["Investment", "/investment"], ["Gallery", "/gallery"], ["Contact", "/contact"], ["Log in", "/login"], ["Sign up", "/signup"]].map(([label, href]) => <Link key={href} href={href} onClick={() => setMenuOpen(false)}>{label}<ArrowUpRight aria-hidden="true" /></Link>)}</nav>}
      </header>

      <section
        className="hero"
        id="top"
        aria-labelledby="hero-title"
        onPointerMove={(event) => {
          if (event.pointerType === "touch") return
          const bounds = event.currentTarget.getBoundingClientRect()
          const x = (event.clientX - bounds.left) / bounds.width - 0.5
          const y = (event.clientY - bounds.top) / bounds.height - 0.5
          event.currentTarget.style.setProperty("--hero-tilt-x", `${x * 7}deg`)
          event.currentTarget.style.setProperty("--hero-tilt-y", `${y * -5}deg`)
        }}
        onPointerLeave={(event) => {
          event.currentTarget.style.setProperty("--hero-tilt-x", "0deg")
          event.currentTarget.style.setProperty("--hero-tilt-y", "0deg")
        }}
      >
        <div className="hero-mosaic" aria-hidden="true">
          <figure className="hero-tile hero-tile-main">
            <Image src={heroScenes[0].src} alt="" fill priority sizes="(max-width: 640px) 100vw, 56vw" />
            <figcaption className="hero-tile-meta"><span>01 — RESIDENTIAL</span><strong>Aarushree</strong><small>Considered homes across Mumbai</small></figcaption>
          </figure>
          <figure className="hero-tile hero-tile-retail">
            <Image src={heroScenes[1].src} alt="" fill loading="lazy" sizes="(max-width: 640px) 38vw, 20vw" />
            <figcaption className="hero-tile-label"><span>02</span><strong>Retail · Mumbai</strong></figcaption>
          </figure>
          <figure className="hero-tile hero-tile-land">
            <Image src={heroScenes[3].src} alt="" fill loading="lazy" sizes="(max-width: 640px) 38vw, 20vw" />
            <figcaption className="hero-tile-label"><span>03</span><strong>Land · Virar</strong></figcaption>
          </figure>
        </div>
        <div className="hero-shade" />
        <div className="hero-content">
          <p className="eyebrow"><span /> AARUSHREE GROUP <i>·</i> REAL ESTATE</p>
          <h1 id="hero-title">Find a place<br />to <em>call home.</em></h1>
          <p className="hero-description">Thoughtful guidance. Considered spaces.<br className="desktop-break" /> A better way to find what comes next.</p>
          <div className="hero-actions"><a className="button-gold" href="#properties">Explore properties <ArrowUpRight aria-hidden="true" /></a><a className="button-text" href="#story">Discover our story <ArrowDown aria-hidden="true" /></a></div>
        </div>
        <div className="hero-caption"><span>PROPERTY COLLECTION</span><span>HOMES · SHOPS · OFFICES · OPEN LAND</span><span>VIRAR · NALASOPARA · VASAI · MUMBAI</span></div>
        <div className="hero-vertical">A MORE PERSONAL PROPERTY JOURNEY</div>
      </section>

      <section className="search-band" aria-label="Find a property">
        <div className="search-intro"><span className="section-kicker">VIRAR · NALASOPARA · VASAI · MUMBAI</span><p>Begin your search</p></div>
        <form className="search-fields" action="/properties" method="get">
          <label>Looking to <select name="purpose" aria-label="Looking to"><option value="">Any purpose</option><option value="buy">Buy</option><option value="rent">Rent</option><option value="commercial">Commercial</option><option value="investment">Investment</option></select><ChevronDown aria-hidden="true" /></label>
          <label>Where <select name="location" aria-label="Preferred location"><option value="">All locations</option><option value="virar">Virar</option><option value="nalasopara">Nalasopara</option><option value="vasai">Vasai</option><option value="mumbai">Mumbai</option></select><ChevronDown aria-hidden="true" /></label>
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
            <a href={`tel:${settings.phonePrimary.replace(/\s/g, "")}`}>{settings.phonePrimary}</a>
            <a href={`tel:${settings.phoneSecondary.replace(/\s/g, "")}`}>{settings.phoneSecondary}</a>
            <a href={`mailto:${settings.email}`}>{settings.email}</a>
            <a href={`https://wa.me/${settings.whatsapp}`} target="_blank" rel="noreferrer">WhatsApp our team <ArrowUpRight aria-hidden="true" /></a>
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
        <div className="category-grid">{categories.map(({ number, name, detail, icon: Icon, href }) => <Link href={href} className="category-card" key={name}><div className="category-top"><span>{number}</span><Icon aria-hidden="true" /></div><div><h3>{name}</h3><p>{detail}</p></div><ArrowUpRight className="category-arrow" aria-hidden="true" /></Link>)}</div>
      </section>

      <WhyAarushree />
      <ClientTestimonials />
      <PropertyFaq />

      <section className="brokerage section-pad" id="brokerage" aria-labelledby="brokerage-title">
        <div className="section-heading brokerage-heading"><div><span className="section-kicker">04 — CLEAR, UPFRONT FEES</span><h2 id="brokerage-title">Straightforward<br /><em>by design.</em></h2></div><p>Our brokerage structure, transcribed from the Aarushree Realty &amp; Interiors fee notice.</p></div>
        <div className="brokerage-layout">
          <div className="fee-groups">
            <section className="fee-group"><h3>Property sale / purchase</h3><p>Flats, shops and land</p><strong>2% <small>fixed · non-negotiable</small></strong></section>
            <section className="fee-group"><h3>Rental agreement</h3><div className="fee-row"><span>1st year</span><strong>1 month&apos;s rent</strong></div><div className="fee-row"><span>2nd year</span><strong>1.5 months&apos; rent</strong></div><div className="fee-row"><span>3rd year</span><strong>2 months&apos; rent</strong></div></section>
            <section className="fee-group"><h3>Rental renewal</h3><div className="fee-row"><span>1-year agreement</span><strong>0.5%</strong></div><div className="fee-row"><span>2-year agreement</span><strong>1%</strong></div></section>
            <p className="fee-note">The posted fee schedule states these charges are fixed and non-negotiable for buyers and rental clients.</p>
          </div>
        </div>
      </section>

      <section className="contact section-pad" id="contact"><div className="contact-top"><span className="section-kicker">05 — THE NEXT STEP</span><span className="contact-index">AARUSHREE GROUP · EST. WITH INTENTION</span></div><div className="contact-main"><h2>Let&apos;s find<br />your <em>next place.</em></h2><div className="contact-action"><p>Tell us a little about what you&apos;re looking for. We&apos;ll take it from there.</p><Link className="button-gold" href="/properties">Explore the collection <ArrowUpRight aria-hidden="true" /></Link><Link className="button-text" href="/contact">Contact our team <ArrowUpRight aria-hidden="true" /></Link><span className="contact-note">For property enquiries and personal guidance</span></div></div></section>

      <footer className="site-footer"><Link className="brand footer-brand" href="#top"><span className="brand-mark">A</span><span className="brand-copy"><strong>AARUSHREE</strong><small>G R O U P</small></span></Link><p>Real estate, thoughtfully considered.</p><div className="footer-links"><Link href="/about">Our approach</Link><Link href="/properties">Properties</Link><Link href="/buy">Buy</Link><Link href="/rent">Rent</Link><Link href="/commercial">Commercial</Link><Link href="/investment">Investment</Link><Link href="/gallery">Gallery</Link><Link href="/contact">Contact</Link><Link href="/login">Log in</Link><Link href="/signup">Sign up</Link><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link></div><span className="copyright">© {new Date().getFullYear()} Aarushree Group</span></footer>
    </main>
  )
}

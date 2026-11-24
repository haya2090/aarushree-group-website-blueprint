"use client"

import { useEffect, useRef, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { ArrowDown, ArrowRight, ArrowUpRight, Building2, ChevronDown, Menu, MoveUpRight, ShieldCheck, Sparkles, X } from "lucide-react"

const categories = [
  { number: "01", name: "Residential", detail: "Homes made for living", icon: Building2 },
  { number: "02", name: "Luxury", detail: "Considered, exceptional spaces", icon: Sparkles },
  { number: "03", name: "Commercial", detail: "Spaces for what comes next", icon: MoveUpRight },
  { number: "04", name: "Investment", detail: "Opportunities with perspective", icon: ShieldCheck },
]

export function AarushreeHomepage() {
  const [menuOpen, setMenuOpen] = useState(false)
  const videoRef = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)")
    const updatePlayback = () => {
      if (reduceMotion.matches) videoRef.current?.pause()
      else videoRef.current?.play().catch(() => undefined)
    }
    updatePlayback()
    reduceMotion.addEventListener("change", updatePlayback)
    return () => reduceMotion.removeEventListener("change", updatePlayback)
  }, [])

  return (
    <main className="site-shell">
      <header className="site-header">
        <Link className="brand" href="#top" aria-label="Aarushree Group home">
          <span className="brand-mark">A</span>
          <span className="brand-copy"><strong>AARUSHREE</strong><small>G R O U P</small></span>
        </Link>
        <nav className="desktop-nav" aria-label="Main navigation">
          <a href="#story">Our approach</a><a href="#properties">Properties</a><a href="#categories">Explore</a><a href="#brokerage">Brokerage</a><a href="#contact">Contact</a>
        </nav>
        <a className="header-cta" href="#contact">Let&apos;s talk <ArrowUpRight aria-hidden="true" /></a>
        <button className="mobile-menu" aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"} aria-expanded={menuOpen} aria-controls="mobile-navigation" onClick={() => setMenuOpen((open) => !open)} type="button">{menuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}</button>
        {menuOpen && <nav className="mobile-nav" id="mobile-navigation" aria-label="Mobile navigation">{[["Our approach", "#story"], ["Properties", "#properties"], ["Explore", "#categories"], ["Brokerage", "#brokerage"], ["Contact", "#contact"]].map(([label, href]) => <a key={href} href={href} onClick={() => setMenuOpen(false)}>{label}<ArrowUpRight aria-hidden="true" /></a>)}</nav>}
      </header>

      <section className="hero" id="top" aria-labelledby="hero-title">
        <Image className="hero-image" src="/aarushree-hero.png" alt="Contemporary residential architecture at dusk" fill priority sizes="100vw" />
        <video ref={videoRef} className="hero-video" autoPlay muted loop playsInline preload="metadata" poster="/aarushree-hero.png" aria-hidden="true">
          <source src="https://videos.pexels.com/video-files/36718865/15562355_1280_720_60fps.mp4" type="video/mp4" />
        </video>
        <div className="hero-shade" />
        <div className="hero-content">
          <p className="eyebrow"><span /> AARUSHREE GROUP <i>·</i> REAL ESTATE</p>
          <h1 id="hero-title">Find a place<br />to <em>call home.</em></h1>
          <p className="hero-description">Thoughtful guidance. Considered spaces.<br className="desktop-break" /> A better way to find what comes next.</p>
          <div className="hero-actions"><a className="button-gold" href="#properties">Explore properties <ArrowUpRight aria-hidden="true" /></a><a className="button-text" href="#story">Discover our story <ArrowDown aria-hidden="true" /></a></div>
        </div>
        <div className="hero-caption"><span>01 / 04</span><span>MUMBAI · THANE · NAVI MUMBAI</span><a href="https://www.pexels.com/video/aerial-view-of-mumbai-cityscape-and-skyline-36718865/" target="_blank" rel="noreferrer">Mumbai aerial film · Pexels</a></div>
        <div className="hero-vertical">A MORE PERSONAL PROPERTY JOURNEY</div>
      </section>

      <section className="search-band" aria-label="Find a property">
        <div className="search-intro"><span className="section-kicker">A PLACE THAT FEELS RIGHT</span><p>Begin your search</p></div>
        <div className="search-fields">
          <label>Looking to <select aria-label="Looking to"><option>Buy</option><option>Rent</option><option>Invest</option></select><ChevronDown aria-hidden="true" /></label>
          <label>Where <select aria-label="Preferred location"><option>Any location</option><option>Mumbai</option><option>Thane</option><option>Navi Mumbai</option></select><ChevronDown aria-hidden="true" /></label>
          <label>Property type <select aria-label="Property type"><option>All properties</option><option>Residential</option><option>Commercial</option></select><ChevronDown aria-hidden="true" /></label>
          <a className="search-button" href="#properties" aria-label="Browse properties"><ArrowRight aria-hidden="true" /></a>
        </div>
      </section>

      <section className="story section-pad" id="story">
        <div className="story-label"><span className="section-kicker">01 — OUR APPROACH</span><span className="story-line" /></div>
        <div className="story-copy"><h2>Real estate,<br />with a more <em>personal</em> touch.</h2><div className="story-bottom"><p>Finding the right property is about more than an address. It&apos;s about understanding what matters to you, then making every step feel clear, considered and truly yours.</p><a className="underlined-link" href="#contact">Get to know us <ArrowUpRight aria-hidden="true" /></a></div></div>
        <div className="story-image"><Image src="/aarushree-hero.png" alt="Architectural details of a modern residence" fill sizes="(max-width: 800px) 100vw, 42vw" /><div className="image-note">A considered approach, at every step</div></div>
      </section>

      <section className="office section-pad" id="office">
        <div className="office-photo-wrap">
          <img className="office-photo" src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/WhatsApp%20Image%202026-11-24%20at%2010.19.48%20%281%29-JoXC1sowyJHzFAB8rz0zVZ3mLkx6kg.jpeg" alt="Aarushree Group's local office sign with realty, interiors, renovation and contact details" loading="lazy" />
          <span className="office-photo-caption">AARUSHREE REALTY · VIRAR WEST</span>
        </div>
        <div className="office-copy">
          <span className="section-kicker">YOUR LOCAL PROPERTY TEAM</span>
          <h2>Rooted in <em>Virar West.</em></h2>
          <p>Realty, interiors, renovation and turnkey solutions—together, with a personal touch.</p>
          <address>Shop No. 32, Kini Tower,<br />Opp. Ekta Parksville, Chikhal Dongre Road,<br />Global City, Virar West, Mumbai 401303</address>
          <div className="office-contact">
            <a href="tel:+919960446476">+91 99604 46476</a>
            <a href="tel:+919307186040">+91 93071 86040</a>
            <a href="mailto:aarushreerealty@gmail.com">aarushreerealty@gmail.com</a>
            <a href="https://wa.me/919307186040" target="_blank" rel="noreferrer">WhatsApp our team <ArrowUpRight aria-hidden="true" /></a>
          </div>
          <span className="office-hours">OFFICE HOURS <strong>10:00 AM – 07:00 PM</strong></span>
        </div>
      </section>

      <section className="listings section-pad" id="properties">
        <div className="section-heading"><div><span className="section-kicker">02 — THE COLLECTION</span><h2>Discover your<br /><em>next address.</em></h2></div><p>Every search is different. Tell us what you&apos;re looking for and our team will help you find the right fit.</p></div>
        <div className="listing-empty"><span className="empty-index">01 / —</span><div className="empty-content"><span className="empty-dot" /><h3>A more considered search starts here.</h3><p>Our property collection is being curated. Connect with our team to discuss what you have in mind.</p><a className="underlined-link" href="#contact">Enquire with our team <ArrowUpRight aria-hidden="true" /></a></div><span className="empty-mark">A</span></div>
      </section>

      <section className="categories section-pad" id="categories">
        <div className="section-heading categories-heading"><div><span className="section-kicker">03 — FIND YOUR DIRECTION</span><h2>Space for every<br /><em>possibility.</em></h2></div><p>From a first home to a future-facing investment, explore the way you want to live, work and grow.</p></div>
        <div className="category-grid">{categories.map(({ number, name, detail, icon: Icon }) => <a href="#contact" className="category-card" key={name}><div className="category-top"><span>{number}</span><Icon aria-hidden="true" /></div><div><h3>{name}</h3><p>{detail}</p></div><ArrowUpRight className="category-arrow" aria-hidden="true" /></a>)}</div>
      </section>

      <section className="brokerage section-pad" id="brokerage" aria-labelledby="brokerage-title">
        <div className="section-heading brokerage-heading"><div><span className="section-kicker">04 — CLEAR, UPFRONT FEES</span><h2 id="brokerage-title">Straightforward<br /><em>by design.</em></h2></div><p>Our brokerage structure, transcribed from the Aarushree Realty &amp; Interiors fee notice.</p></div>
        <div className="brokerage-layout">
          <div className="fee-groups">
            <section className="fee-group"><h3>Property sale / purchase</h3><p>Flats, shops and land</p><strong>2% <small>fixed · non-negotiable</small></strong></section>
            <section className="fee-group"><h3>Rental agreement</h3><div className="fee-row"><span>1st year</span><strong>1 month&apos;s rent</strong></div><div className="fee-row"><span>2nd year</span><strong>1.5 months&apos; rent</strong></div><div className="fee-row"><span>3rd year</span><strong>2 months&apos; rent</strong></div></section>
            <section className="fee-group"><h3>Rental renewal</h3><div className="fee-row"><span>1-year agreement</span><strong>0.5%</strong></div><div className="fee-row"><span>2-year agreement</span><strong>1%</strong></div></section>
            <p className="fee-note">The posted fee schedule states these charges are fixed and non-negotiable for buyers and rental clients.</p>
          </div>
          <img className="fee-notice-photo" src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/WhatsApp%20Image%202026-11-24%20at%2010.19.48-gjnBQwJwLrVKjor0cmirNIH5RP3SLl.jpeg" alt="Aarushree Realty & Interiors brokerage fee notice showing sale, rental and renewal rates" loading="lazy" />
        </div>
      </section>

      <section className="contact section-pad" id="contact"><div className="contact-top"><span className="section-kicker">05 — THE NEXT STEP</span><span className="contact-index">AARUSHREE GROUP · EST. WITH INTENTION</span></div><div className="contact-main"><h2>Let&apos;s find<br />your <em>next place.</em></h2><div className="contact-action"><p>Tell us a little about what you&apos;re looking for. We&apos;ll take it from there.</p><a className="button-gold" href="#properties">Explore the collection <ArrowUpRight aria-hidden="true" /></a><span className="contact-note">For property enquiries and personal guidance</span></div></div></section>

      <footer className="site-footer"><Link className="brand footer-brand" href="#top"><span className="brand-mark">A</span><span className="brand-copy"><strong>AARUSHREE</strong><small>G R O U P</small></span></Link><p>Real estate, thoughtfully considered.</p><div className="footer-links"><a href="#story">Our approach</a><a href="#properties">Properties</a><a href="#categories">Explore</a><a href="#brokerage">Brokerage</a><a href="#contact">Contact</a></div><span className="copyright">© {new Date().getFullYear()} Aarushree Group</span></footer>
    </main>
  )
}

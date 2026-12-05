"use client"

import Link from "next/link"
import { useState } from "react"
import { ArrowUpRight, ChevronDown, Menu, X } from "lucide-react"

const exploreLinks = [
  ["Residential homes", "/properties?category=apartment"],
  ["Luxury properties", "/buy?category=villa"],
  ["Rent a home", "/rent"],
  ["Commercial spaces", "/commercial"],
  ["Property investment", "/investment"],
  ["View all properties", "/properties"],
]

const locationLinks = [
  ["Kothrud", "/properties?location=kothrud"],
  ["Nalasopara", "/properties?location=nalasopara"],
  ["Vasai", "/properties?location=vasai"],
  ["Mumbai", "/properties?location=mumbai"],
]

const editorialLinks = [["Our story", "/about"], ["Property gallery", "/gallery"], ["Contact", "/contact"]]
const mobileLinks = [...exploreLinks, ["Locations", "/locations"], ...editorialLinks]

export function BrandLink({ footer = false, onClick }: { footer?: boolean; onClick?: () => void }) {
  return <Link className={`brand${footer ? " footer-brand" : ""}`} href="/" aria-label="Aarushree Group home" onClick={onClick}>
    <span className="brand-mark" aria-hidden="true"><svg viewBox="0 0 36 36" fill="none"><path d="M6 29V14L18 6l12 8v15M6 15h24M12 29V20h12v9M15 24h6" stroke="currentColor" strokeWidth="1.2" strokeLinecap="square" strokeLinejoin="miter" /></svg></span>
    <span className="brand-copy"><strong>AARUSHREE</strong><small>PROPERTY GROUP</small></span>
  </Link>
}

export function SiteHeader({ overlay = false }: { overlay?: boolean }) {
  const [open, setOpen] = useState(false)
  return <header className={`portal-header${overlay ? " portal-header--overlay" : ""}`}>
    <BrandLink onClick={() => setOpen(false)} />
    <nav className="portal-nav" aria-label="Main navigation">
      <details className="nav-dropdown"><summary>Explore <ChevronDown aria-hidden="true" /></summary><div className="nav-dropdown-panel">{exploreLinks.map(([label, href]) => <Link key={href} href={href}>{label}<ArrowUpRight aria-hidden="true" /></Link>)}</div></details>
      <details className="nav-dropdown"><summary>Areas <ChevronDown aria-hidden="true" /></summary><div className="nav-dropdown-panel">{locationLinks.map(([label, href]) => <Link key={href} href={href}>{label}<ArrowUpRight aria-hidden="true" /></Link>)}<Link href="/locations">All locations<ArrowUpRight aria-hidden="true" /></Link></div></details>
      <Link href="/about">About</Link>
      <Link href="/gallery">Gallery</Link>
      <Link href="/contact">Contact</Link>
    </nav>
    <div className="portal-actions"><Link href="/login">Sign in</Link><Link className="portal-cta" href="/signup">Create account <ArrowUpRight aria-hidden="true" /></Link></div>
    <button className="portal-menu-button" type="button" aria-expanded={open} aria-controls="portal-mobile-nav" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen((value) => !value)}>{open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}</button>
    {open && <nav className="portal-mobile-nav" id="portal-mobile-nav" aria-label="Mobile navigation">
      <span className="mobile-nav-label">EXPLORE</span>{mobileLinks.map(([label, href]) => <Link key={`${label}-${href}`} href={href} onClick={() => setOpen(false)}>{label}<ArrowUpRight aria-hidden="true" /></Link>)}
      <Link href="/login" onClick={() => setOpen(false)}>Sign in <ArrowUpRight aria-hidden="true" /></Link>
      <Link href="/signup" onClick={() => setOpen(false)}>Create account <ArrowUpRight aria-hidden="true" /></Link>
    </nav>}
  </header>
}

export function SiteFooter() {
  return <footer className="portal-footer">
    <BrandLink footer />
    <p>Property, thoughtfully considered.</p>
    <div className="portal-footer-links">
      <span><strong>DISCOVER</strong>{exploreLinks.slice(0, 4).map(([label, href]) => <Link key={href} href={href}>{label}</Link>)}</span>
      <span><strong>THE GROUP</strong>{editorialLinks.map(([label, href]) => <Link key={href} href={href}>{label}</Link>)}<Link href="/locations">Our locations</Link></span>
      <span><strong>YOUR ACCOUNT</strong><Link href="/login">Sign in</Link><Link href="/signup">Create account</Link><Link href="/dashboard">Client dashboard</Link></span>
    </div>
    <span className="portal-footer-legal"><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link><small>© {new Date().getFullYear()} Aarushree Group</small></span>
  </footer>
}

export function PortalShell({ children }: { children: React.ReactNode }) {
  return <div className="portal-shell"><SiteHeader />{children}<SiteFooter /></div>
}

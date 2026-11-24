"use client"

import Link from "next/link"
import { useState } from "react"
import { ArrowUpRight, Menu, X } from "lucide-react"

const navigation = [
  ["Home", "/"], ["Properties", "/properties"], ["Buy", "/buy"], ["Rent", "/rent"],
  ["Commercial", "/commercial"], ["Investment", "/investment"], ["About", "/about"], ["Gallery", "/gallery"], ["Contact", "/contact"],
]

export function SiteHeader() {
  const [open, setOpen] = useState(false)
  return <header className="portal-header">
    <Link className="brand" href="/" aria-label="Aarushree Group home"><span className="brand-mark">A</span><span className="brand-copy"><strong>AARUSHREE</strong><small>G R O U P</small></span></Link>
    <nav className="portal-nav" aria-label="Main navigation">{navigation.map(([label, href]) => <Link key={href} href={href}>{label}</Link>)}</nav>
    <div className="portal-actions"><Link href="/login">Log in</Link><Link className="portal-cta" href="/signup">Create account <ArrowUpRight aria-hidden="true" /></Link></div>
    <button className="portal-menu-button" type="button" aria-expanded={open} aria-controls="portal-mobile-nav" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
    {open && <nav className="portal-mobile-nav" id="portal-mobile-nav" aria-label="Mobile navigation">{navigation.map(([label, href]) => <Link key={href} href={href} onClick={() => setOpen(false)}>{label}</Link>)}<Link href="/login" onClick={() => setOpen(false)}>Log in</Link><Link href="/signup" onClick={() => setOpen(false)}>Create account</Link></nav>}
  </header>
}

export function SiteFooter() {
  return <footer className="portal-footer"><Link className="brand" href="/"><span className="brand-mark">A</span><span className="brand-copy"><strong>AARUSHREE</strong><small>G R O U P</small></span></Link><p>Real estate, thoughtfully considered.</p><div className="portal-footer-links">{navigation.slice(1, 7).map(([label, href]) => <Link key={href} href={href}>{label}</Link>)}<Link href="/dashboard">My account</Link><Link href="/admin">Admin</Link></div><span>© {new Date().getFullYear()} Aarushree Group</span></footer>
}

export function PortalShell({ children }: { children: React.ReactNode }) {
  return <div className="portal-shell"><SiteHeader />{children}<SiteFooter /></div>
}

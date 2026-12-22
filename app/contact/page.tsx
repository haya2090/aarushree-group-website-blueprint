"use client"

import Link from "next/link"
import useSWR from "swr"
import { ArrowUpRight, MapPin, Phone, Clock } from "lucide-react"
import { PortalShell } from "@/components/site-chrome"
import { EnquiryForm } from "@/components/enquiry-form"
import { defaultBusinessSettings } from "@/lib/site-settings"
import { safeMailtoHref, safeTelHref, safeWhatsAppHref } from "@/lib/security-validation.mjs"

const fetcher = async (url: string) => { const response = await fetch(url); return response.json() }
export default function ContactPage() {
  const { data } = useSWR("/api/settings", fetcher)
  const settings = data?.settings ?? defaultBusinessSettings
  const primaryPhoneHref = safeTelHref(settings.phonePrimary)
  const secondaryPhoneHref = safeTelHref(settings.phoneSecondary)
  const emailHref = safeMailtoHref(settings.email)
  const whatsappHref = safeWhatsAppHref(settings.whatsapp)
  return <PortalShell><main className="portal-main contact-page"><section className="page-intro"><span className="section-kicker">AARUSHREE GROUP · CONTACT</span><h1>Your next property starts with a <em>conversation.</em></h1><p>Tell us what you’re looking for. Our team works across Virar, Nalasopara, Vasai and Mumbai.</p></section><div className="contact-page-grid"><section className="contact-details"><h2>Connect with our team.</h2>{primaryPhoneHref && <a href={primaryPhoneHref}><Phone aria-hidden="true" />{settings.phonePrimary}</a>}{secondaryPhoneHref && <a href={secondaryPhoneHref}><Phone aria-hidden="true" />{settings.phoneSecondary}</a>}{emailHref && <a href={emailHref}><ArrowUpRight aria-hidden="true" />{settings.email}</a>}<p><MapPin aria-hidden="true" />{settings.address}</p><p><Clock aria-hidden="true" />Office hours: {settings.officeHours}</p>{whatsappHref && <a className="whatsapp-button" href={whatsappHref} target="_blank" rel="noreferrer">Message us on WhatsApp <ArrowUpRight aria-hidden="true" /></a>}</section><section className="contact-form-panel"><span className="section-kicker">PROPERTY ENQUIRY</span><h2>How can we help?</h2><EnquiryForm /></section></div><section className="contact-map-panel" aria-labelledby="office-location-title"><div className="contact-map-heading"><div><span className="section-kicker">VISIT OUR OFFICE</span><h2 id="office-location-title">Find us in Virar West.</h2><p>{settings.address}</p></div><a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(settings.address)}`} target="_blank" rel="noreferrer">Open in Google Maps <ArrowUpRight aria-hidden="true" /></a></div><iframe className="contact-map" title={`Map showing Aarushree Group at ${settings.address}`} src={`https://www.google.com/maps?q=${encodeURIComponent(settings.address)}&output=embed`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" /></section></main></PortalShell>
}

"use client"

import Link from "next/link"
import useSWR from "swr"
import { ArrowUpRight, MapPin, Phone, Clock } from "lucide-react"
import { PortalShell } from "@/components/site-chrome"
import { EnquiryForm } from "@/components/enquiry-form"
import { defaultBusinessSettings } from "@/lib/site-settings"

const fetcher = async (url: string) => { const response = await fetch(url); return response.json() }
export default function ContactPage() {
  const { data } = useSWR("/api/settings", fetcher)
  const settings = data?.settings ?? defaultBusinessSettings
  return <PortalShell><main className="portal-main contact-page"><section className="page-intro"><span className="section-kicker">AARUSHREE GROUP · CONTACT</span><h1>Your next property starts with a <em>conversation.</em></h1><p>Tell us what you’re looking for. Our team works across Virar, Nalasopara, Vasai and Mumbai.</p></section><div className="contact-page-grid"><section className="contact-details"><h2>Connect with our team.</h2><a href={`tel:${settings.phonePrimary.replace(/\s/g, "")}`}><Phone aria-hidden="true" />{settings.phonePrimary}</a><a href={`tel:${settings.phoneSecondary.replace(/\s/g, "")}`}><Phone aria-hidden="true" />{settings.phoneSecondary}</a><a href={`mailto:${settings.email}`}><ArrowUpRight aria-hidden="true" />{settings.email}</a><p><MapPin aria-hidden="true" />{settings.address}</p><p><Clock aria-hidden="true" />Office hours: {settings.officeHours}</p><a className="whatsapp-button" href={`https://wa.me/${settings.whatsapp}`} target="_blank" rel="noreferrer">Message us on WhatsApp <ArrowUpRight aria-hidden="true" /></a></section><section className="contact-form-panel"><span className="section-kicker">PROPERTY ENQUIRY</span><h2>How can we help?</h2><EnquiryForm /></section></div></main></PortalShell>
}

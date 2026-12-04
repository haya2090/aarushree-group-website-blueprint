"use client"

import Link from "next/link"
import useSWR from "swr"
import { ArrowUpRight, ShieldCheck, MapPin, Handshake, CalendarDays } from "lucide-react"

const fetcher = async (url: string) => { const response = await fetch(url); if (!response.ok) throw new Error("Reviews are unavailable."); return response.json() }

export function WhyAarushree() {
  const reasons = [
    { icon: MapPin, title: "Local perspective", text: "Rooted in Virar West, with a focus on Virar, Nalasopara, Vasai and Mumbai." },
    { icon: ShieldCheck, title: "Clear conversations", text: "Understand the property details, current availability and fee structure before you decide." },
    { icon: Handshake, title: "Personal guidance", text: "Get support through property search, enquiries and next steps." },
    { icon: CalendarDays, title: "Visit assistance", text: "Request a property visit directly from a listing and track the response." },
  ]
  return <section className="trust-section section-pad"><div className="section-heading"><div><span className="section-kicker">WHY AARUSHREE GROUP</span><h2>Guidance that feels<br /><em>closer to home.</em></h2></div><p>Our work brings realty, interiors, renovation and turnkey solutions together—so you have a team to talk to at every step.</p></div><div className="trust-grid">{reasons.map(({ icon: Icon, title, text }) => <article className="trust-card" key={title}><Icon aria-hidden="true" /><h3>{title}</h3><p>{text}</p></article>)}</div></section>
}

export function ClientTestimonials() {
  const { data } = useSWR("/api/testimonials", fetcher)
  const reviews = data?.testimonials ?? []
  return <section className="testimonials section-pad"><div className="section-heading"><div><span className="section-kicker">CLIENT EXPERIENCES</span><h2>Words from our<br /><em>clients.</em></h2></div><p>Only client feedback approved by the Aarushree team appears here.</p></div>{reviews.length ? <div className="testimonial-grid">{reviews.map((review: { id: string; name: string; quote: string; rating?: number; propertyTitle?: string }) => <article className="testimonial-card" key={review.id}><span className="section-kicker">{review.rating ? `${review.rating} / 5` : "CLIENT REVIEW"}</span><blockquote>“{review.quote}”</blockquote><strong>{review.name}</strong>{review.propertyTitle && <small>{review.propertyTitle}</small>}</article>)}</div> : <div className="review-empty"><span className="section-kicker">GENUINE FEEDBACK ONLY</span><p>No client reviews have been published yet. We’ll share feedback here only when it has been approved by the team.</p></div>}</section>
}

export function PropertyFaq() {
  const questions = [
    ["What areas do you work in?", "We are rooted in Virar West and focus on Virar, Nalasopara and Vasai, while assisting with property searches across Mumbai."],
    ["Can I enquire without creating an account?", "Yes. You can send a property enquiry without signing in. A verified mobile account is needed to save properties and request or track visits."],
    ["Can I schedule a visit?", "Open an active property listing and request a preferred date and time. The team will confirm the visit."],
    ["Do you help with rentals and commercial property?", "Yes. You can browse the Rent and Commercial sections, then enquire about a listing or talk with our team."],
    ["Are the prices and availability current?", "Listings are managed by the Aarushree team. Please confirm the latest price, availability and terms directly before making a decision."],
  ]
  return <section className="faq-section section-pad"><div className="section-heading"><div><span className="section-kicker">QUESTIONS, ANSWERED</span><h2>Good to <em>know.</em></h2></div><p>Need something else? Our local team is ready to help.</p></div><div className="faq-list">{questions.map(([question, answer]) => <details key={question}><summary>{question}<ArrowUpRight aria-hidden="true" /></summary><p>{answer}</p></details>)}</div><Link className="underlined-link" href="/contact">Ask our team a question <ArrowUpRight aria-hidden="true" /></Link></section>
}

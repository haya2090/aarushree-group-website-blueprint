"use client"

import Link from "next/link"
import useSWR from "swr"
import { ArrowUpRight, Building2, ShieldCheck, MapPin, Handshake } from "lucide-react"

const fetcher = async (url: string) => { const response = await fetch(url); if (!response.ok) throw new Error("Reviews are unavailable."); return response.json() }

export function WhyAarushree() {
  const reasons = [
    { icon: Building2, title: "Local Expertise", text: "Based in Virar West, we understand the local property market across Virar, Nalasopara, Vasai and surrounding areas of Mumbai." },
    { icon: ShieldCheck, title: "Transparent Communication", text: "Get clear information about property details, availability, pricing and service charges before making a decision." },
    { icon: Handshake, title: "Personalised Guidance", text: "From finding the right property to understanding your options, our team supports you throughout the process." },
    { icon: MapPin, title: "Where we work", areas: ["Virar", "Nalasopara", "Vasai", "Naigaon", "and more"] },
  ]
  return <section className="trust-section section-pad"><div className="section-heading"><div><span className="section-kicker">WHY AARUSHREE GROUP</span><h2>Your Property Journey, <em>Guided by People Who Understand Your Needs.</em></h2></div><p>At Aarushree Group, we bring real estate, interior design, renovation and turnkey solutions together. Our goal is to make every step of your property journey simpler, clearer and more convenient.</p></div><div className="trust-grid">{reasons.map(({ icon: Icon, title, text, areas }) => <article className="trust-card" key={title}><Icon aria-hidden="true" /><h3>{title}</h3>{areas ? <ul className="trust-area-list">{areas.map((area) => <li key={area}>{area}</li>)}</ul> : <p>{text}</p>}</article>)}</div><p>Whether you are buying a property, designing your interiors or planning a renovation, Aarushree Group is here to help bring your vision to life.</p></section>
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

"use client"

import { useState } from "react"
import { ArrowUpRight } from "lucide-react"

type EnquiryFormProps = { propertyId?: string; propertyTitle?: string; purpose?: "buy" | "rent" | "commercial" | "investment" }

export function EnquiryForm({ propertyId = "", propertyTitle = "", purpose }: EnquiryFormProps) {
  const [message, setMessage] = useState("")
  const [pending, setPending] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setPending(true)
    setMessage("")
    const formElement = event.currentTarget
    const form = new FormData(formElement)
    const payload = Object.fromEntries(form.entries())
    try {
      const response = await fetch("/api/enquiries", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...payload, propertyId, propertyTitle, purpose }) })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error ?? "Your enquiry could not be sent.")
      setSubmitted(true)
      formElement.reset()
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Your enquiry could not be sent.")
    } finally {
      setPending(false)
    }
  }

  if (submitted) return <p className="form-success" role="status">Thank you. Your enquiry is with the Aarushree team.</p>
  return <form className="portal-form" onSubmit={submit}>
    <label>Full name<input name="name" autoComplete="name" required minLength={2} maxLength={100} /></label>
    <label>Mobile number<input name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="+91 98765 43210" pattern="\+[1-9][0-9]{7,14}" required /></label>
    <label>Email <span className="optional-label">optional</span><input name="email" type="email" autoComplete="email" maxLength={160} /></label>
    <label>How can we help?<textarea name="message" required minLength={10} maxLength={2000} rows={4} placeholder="Tell us what you’re looking for." /></label>
    <label>Preferred contact<select name="preferredContact" defaultValue="phone"><option value="phone">Phone call</option><option value="whatsapp">WhatsApp</option><option value="email">Email</option></select></label>
    {message && <p className="form-error" role="alert">{message}</p>}
    <button className="portal-button" type="submit" disabled={pending}>{pending ? "Sending…" : "Send enquiry"}<ArrowUpRight aria-hidden="true" /></button>
  </form>
}

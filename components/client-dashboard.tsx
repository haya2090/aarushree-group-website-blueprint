"use client"

import Link from "next/link"
import useSWR from "swr"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { signOut } from "firebase/auth"
import { ArrowUpRight, Bookmark, CalendarDays, LogOut, MessageCircle, UserRound } from "lucide-react"
import { getFirebaseAuth } from "@/lib/firebase-client"
import { PropertyCard, type Listing } from "@/components/property-card"

const fetcher = async (url: string) => { const response = await fetch(url); const data = await response.json(); if (!response.ok) throw new Error(data.error ?? "Unable to load your account."); return data }
const sections = ["overview", "profile", "saved", "enquiries", "visits"] as const

type VisitRow = Record<string, string>
function VisitActivityRow({ visit, onUpdated }: { visit: VisitRow; onUpdated: () => Promise<unknown> }) {
  const [date, setDate] = useState(visit.requestedDate ?? "")
  const [time, setTime] = useState(visit.requestedTime ?? "11:00")
  const [notice, setNotice] = useState("")
  const [pending, setPending] = useState(false)

  async function reschedule(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setPending(true)
    setNotice("")
    try {
      const response = await fetch(`/api/visits/${visit.id}`, { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ requestedDate: date, requestedTime: time }) })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error ?? "Couldn’t request a new time.")
      setNotice("Reschedule request sent.")
      await onUpdated()
    } catch (error) { setNotice(error instanceof Error ? error.message : "Couldn’t request a new time.") }
    finally { setPending(false) }
  }

  return <article className="activity-row"><div><strong>{visit.propertyTitle}</strong><span>{visit.requestedDate} · {visit.requestedTime}</span>{!['Completed', 'Cancelled'].includes(visit.status) && <details className="reschedule-details"><summary>Request another time</summary><form className="reschedule-form" onSubmit={reschedule}><label>Preferred date<input type="date" value={date} min={new Date().toISOString().slice(0, 10)} onChange={(event) => setDate(event.target.value)} required /></label><label>Preferred time<input type="time" value={time} onChange={(event) => setTime(event.target.value)} required /></label><button type="submit" className="text-action" disabled={pending}>{pending ? "Sending…" : "Send request"}</button></form></details>}{notice && <small role="status">{notice}</small>}</div><span className="status-pill">{visit.status}</span></article>
}

export function ClientDashboard({ section = "overview" }: { section?: string }) {
  const router = useRouter()
  const [message, setMessage] = useState("")
  const { data, error, isLoading, mutate } = useSWR("/api/dashboard", fetcher)
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const profile = data?.profile

  async function saveProfile(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setMessage("")
    const response = await fetch("/api/dashboard", { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ name: name || profile?.name, email: email || profile?.email }) })
    const result = await response.json()
    setMessage(response.ok ? "Your profile has been updated." : result.error)
    if (response.ok) await mutate()
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" })
    const auth = getFirebaseAuth()
    if (auth) await signOut(auth).catch(() => undefined)
    router.replace("/")
    router.refresh()
  }

  if (isLoading) return <main className="portal-main"><p className="portal-status">Loading your account…</p></main>
  if (error) return <main className="portal-main"><section className="listing-empty"><h1>Account details unavailable.</h1><p>{error.message}</p><Link href="/login">Sign in again</Link></section></main>
  const saved: Listing[] = data?.savedProperties ?? []
  const currentSection = sections.includes(section as (typeof sections)[number]) ? section : "overview"
  return <main className="portal-main account-main"><section className="page-intro account-intro"><span className="section-kicker">CLIENT ACCOUNT</span><h1>Good to see you, <em>{profile?.name || "there"}.</em></h1><p>Keep your property search, saved homes and requests in one place.</p></section>
    <div className="account-layout"><nav className="account-nav" aria-label="Account navigation">{sections.map((item) => <Link key={item} aria-current={currentSection === item ? "page" : undefined} href={item === "overview" ? "/dashboard" : `/dashboard/${item}`}><span>{item}</span><ArrowUpRight aria-hidden="true" /></Link>)}{data?.isAdmin && <Link href="/admin"><span>Admin workspace</span><ArrowUpRight aria-hidden="true" /></Link>}<button type="button" onClick={logout}><LogOut aria-hidden="true" /> Log out</button></nav>
      <section className="account-content" aria-live="polite">
        {(currentSection === "overview" || currentSection === "profile") && <><div className="account-summary"><div><UserRound aria-hidden="true" /><span><small>{profile?.phone ? "Mobile" : "Email"}</small><strong>{profile?.phone || profile?.email}</strong></span></div><div><Bookmark aria-hidden="true" /><span><small>Saved homes</small><strong>{saved.length}</strong></span></div><div><MessageCircle aria-hidden="true" /><span><small>Enquiries</small><strong>{data?.enquiries?.length ?? 0}</strong></span></div><div><CalendarDays aria-hidden="true" /><span><small>Visit requests</small><strong>{data?.visits?.length ?? 0}</strong></span></div></div><h2>Your profile</h2><form className="portal-form profile-form" onSubmit={saveProfile}><label>Full name<input defaultValue={profile?.name} onChange={(event) => setName(event.target.value)} autoComplete="name" minLength={2} maxLength={100} required /></label>{profile?.phone && <><label>Mobile number<input value={profile.phone} readOnly aria-describedby="phone-readonly-note" /></label><p id="phone-readonly-note" className="field-note">Your verified mobile number is used for sign-in.</p></>}<label>Email<input type="email" defaultValue={profile?.email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" readOnly={!profile?.phone} aria-describedby={profile?.phone ? undefined : "email-readonly-note"} /></label>{!profile?.phone && <p id="email-readonly-note" className="field-note">Your verified sign-in email can’t be changed here.</p>}{message && <p role="status" className="form-success">{message}</p>}<button className="portal-button" type="submit">Save profile</button></form></>}
        {(currentSection === "overview" || currentSection === "saved") && <section className="dashboard-section"><div className="dashboard-section-heading"><h2>Saved properties</h2><Link href="/properties">Browse listings <ArrowUpRight aria-hidden="true" /></Link></div>{saved.length ? <div className="property-grid">{saved.map((property) => <PropertyCard key={property.id} property={property} />)}</div> : <p className="muted-panel">Properties you save will appear here. <Link href="/properties">Explore available homes.</Link></p>}</section>}
        {(currentSection === "overview" || currentSection === "enquiries") && <section className="dashboard-section"><h2>My enquiries</h2>{data?.enquiries?.length ? <div className="activity-list">{data.enquiries.map((item: Record<string, string>) => <article className="activity-row" key={item.id}><div><strong>{item.propertyTitle || "General enquiry"}</strong><span>{item.message}</span><small>{item.createdAt ? new Date(item.createdAt).toLocaleDateString("en-IN") : "Recently"}</small></div><span className="status-pill">{item.status}</span></article>)}</div> : <p className="muted-panel">You haven’t sent an enquiry yet.</p>}</section>}
        {(currentSection === "overview" || currentSection === "visits") && <section className="dashboard-section"><h2>Property visits</h2>{data?.visits?.length ? <div className="activity-list">{data.visits.map((visit: VisitRow) => <VisitActivityRow key={visit.id} visit={visit} onUpdated={mutate} />)}</div> : <p className="muted-panel">Visit requests and confirmations will show here.</p>}</section>}
      </section>
    </div>
  </main>
}

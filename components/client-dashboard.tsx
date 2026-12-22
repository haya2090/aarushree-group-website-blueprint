"use client"

import Link from "next/link"
import useSWR from "swr"
import { useRouter } from "next/navigation"
import { useState, type FormEvent } from "react"
import {
  ArrowRight, ArrowUpRight, Bookmark, CalendarDays, CheckCircle2,
  Compass, LogOut, MessageCircle, UserRound, House
} from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { PropertyCard, type Listing } from "@/components/property-card"
import { getDemoFavouriteIds } from "@/lib/demo-favourites"
import { motion } from "motion/react"

const fetcher = async (url: string) => {
  const response = await fetch(url)
  const data = await response.json()
  if (!response.ok) throw new Error(data.error ?? "Unable to load your account.")
  return data
}

const sections = ["overview", "profile", "saved", "enquiries", "visits"] as const

type VisitRow = Record<string, string>

function getStatusClass(status: string | undefined) {
  const value = (status ?? "").toLowerCase()

  if (/cancel|reject|declin|failed/.test(value)) return "status-pill status-cancelled"
  if (/reschedul/.test(value)) return "status-pill status-reschedule"
  if (/complete|approved|confirm|success/.test(value)) return "status-pill status-complete"
  if (/request|pending|submitted|await/.test(value)) return "status-pill status-pending"

  return "status-pill"
}

function VisitActivityRow({
  visit,
  onUpdated,
}: {
  visit: VisitRow
  onUpdated: () => Promise<unknown>
}) {
  const [date, setDate] = useState(visit.requestedDate ?? "")
  const [time, setTime] = useState(visit.requestedTime ?? "11:00")
  const [notice, setNotice] = useState("")
  const [pending, setPending] = useState(false)

  async function reschedule(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setPending(true)
    setNotice("")
    try {
      const response = await fetch(`/api/visits/${visit.id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ requestedDate: date, requestedTime: time }),
      })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error ?? "Could not request a new time.")
      setNotice("Reschedule request sent.")
      await onUpdated()
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Could not request a new time.")
    } finally {
      setPending(false)
    }
  }

  return (
    <article className="activity-row">
      <div>
        <strong>{visit.propertyTitle || "Property visit"}</strong>
        <span>{visit.requestedDate} · {visit.requestedTime}</span>
        {!["Completed", "Cancelled"].includes(visit.status) && (
          <details className="reschedule-details">
            <summary>Request another time</summary>
            <form className="reschedule-form" onSubmit={reschedule}>
              <label>Preferred date
                <input type="date" value={date} min={new Date().toISOString().slice(0, 10)} onChange={(event) => setDate(event.target.value)} required />
              </label>
              <label>Preferred time
                <input type="time" value={time} onChange={(event) => setTime(event.target.value)} required />
              </label>
              <button type="submit" className="text-action" disabled={pending}>
                {pending ? "Sending..." : "Send request"}
              </button>
            </form>
          </details>
        )}
        {notice && <small role="status">{notice}</small>}
      </div>
      <span className={getStatusClass(visit.status)}>{visit.status}</span>
    </article>
  )
}

export function ClientDashboard({ section = "overview" }: { section?: string }) {
  const router = useRouter()
  const [message, setMessage] = useState("")
  const [logoutError, setLogoutError] = useState("")
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")

  const { data, error, isLoading, mutate } = useSWR("/api/dashboard", fetcher)
  const { data: propertyData } = useSWR("/api/properties?pageSize=3&sort=newest", fetcher)
  const { data: favouriteIds = [] } = useSWR<string[]>("/api/favourites", async (url: string) => { const response = await fetch(url); if (!response.ok) return []; const result = await response.json(); return result.previewOnly ? getDemoFavouriteIds() : result.propertyIds ?? [] })
  const { data: allPropertyData } = useSWR("/api/properties?pageSize=500", fetcher)

  const profile = data?.profile
  const saved: Listing[] = (allPropertyData?.items ?? []).filter((property: Listing) => favouriteIds.includes(property.id))
  const featured: Listing[] = propertyData?.items ?? []
  const enquiries = data?.enquiries ?? []
  const visits = data?.visits ?? []
  const pendingVisits = visits.filter(
    (visit: Record<string, string>) => visit.status?.toLowerCase() === "requested"
  ).length

  const recentActivity = [
    ...enquiries.map((item: Record<string, string>) => ({
      id: `enquiry-${item.id}`,
      title: item.propertyTitle || "General enquiry",
      detail: item.message || "Property enquiry submitted",
      date: item.createdAt,
      status: item.status || "Submitted",
      type: "Enquiry",
    })),
    ...visits.map((item: Record<string, string>) => ({
      id: `visit-${item.id}`,
      title: item.propertyTitle || "Property visit",
      detail: item.requestedDate
        ? `Visit requested for ${item.requestedDate}${item.requestedTime ? ` at ${item.requestedTime}` : ""}`
        : "Property visit request submitted",
      date: item.createdAt,
      status: item.status || "Requested",
      type: "Visit",
    })),
  ]
    .sort((a, b) => new Date(b.date || 0).getTime() - new Date(a.date || 0).getTime())
    .slice(0, 5)
  const currentSection = sections.includes(section as (typeof sections)[number]) ? section : "overview"

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setMessage("")
    try {
      const response = await fetch("/api/dashboard", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name: name || profile?.name,
          email: email || profile?.email,
        }),
      })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error ?? "Could not update your profile.")
      setMessage(result.previewOnly
        ? "Preview mode: profile changes are not saved permanently."
        : "Your profile has been updated.")
      if (!result.previewOnly) await mutate()
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not update your profile.")
    }
  }

  async function logout() {
    setLogoutError("")
    try {
      const { error } = await createClient().auth.signOut()
      if (error) throw error
      router.replace("/")
      router.refresh()
    } catch {
      setLogoutError("We couldn’t sign you out. Check your connection and try again.")
    }
  }

  if (isLoading) {
    return <main className="portal-main account-main"><p className="portal-status">Preparing your account...</p></main>
  }

  if (error) {
    return (
      <main className="portal-main">
        <section className="listing-empty">
          <h1>Account details unavailable.</h1>
          <p>{error.message}</p>
          <Link href="/login">Sign in again</Link>
        </section>
      </main>
    )
  }

  const navLabels: Record<string, string> = {
    overview: "Overview",
    profile: "My profile",
    saved: "Saved properties",
    enquiries: "My enquiries",
    visits: "Property visits",
  }

  return (
    <main className="portal-main account-main client-portal">
      <motion.section className="client-welcome" initial={{ opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: "easeOut" }}>
        <div className="client-welcome-copy">
          <span className="section-kicker">THE AARUSHREE EXPERIENCE</span>
          <h1>Welcome home, <em>{profile?.name || "there"}.</em></h1>
          <p>Discover considered spaces, explore exceptional properties and make your next move with confidence.</p>
          <Link className="client-primary-link" href="/properties">
            Discover properties <ArrowRight aria-hidden="true" />
          </Link>
        </div>
        <div
          className="client-welcome-art"
          aria-label={featured[0]?.title || "Featured property"}
          role="img"
          style={featured[0]?.images?.[0] ? {
            backgroundImage: `linear-gradient(90deg, rgba(30,25,18,.12), rgba(30,25,18,.08)), url("${featured[0].images[0]}")`
          } : { backgroundImage: "linear-gradient(90deg, rgba(30,25,18,.18), rgba(30,25,18,.08)), url(/luxury-home-night.png)", backgroundSize: "cover", backgroundPosition: "center" }}
        >
          <span>DISCOVER YOUR NEXT ADDRESS</span>
          <strong>{featured[0]?.title || "A place to call yours."}</strong>
          {featured[0] && <small>{featured[0].locality}, {featured[0].city}</small>}
        </div>
      </motion.section>

      <div className="account-layout">
        <motion.nav className="account-nav" aria-label="Account navigation" initial={{ opacity: 0, x: -24 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.65, delay: 0.2 }}>
          {sections.map((item) => (
            <Link
              key={item}
              aria-current={currentSection === item ? "page" : undefined}
              href={item === "overview" ? "/dashboard" : `/dashboard/${item}`}
            >
              <span>{navLabels[item]}</span>
              <ArrowUpRight aria-hidden="true" />
            </Link>
          ))}
          <button type="button" onClick={logout}><LogOut aria-hidden="true" /> Log out</button>
          {logoutError && <small className="form-error" role="alert">{logoutError}</small>}
        </motion.nav>

        <section className="account-content" aria-live="polite">
          {currentSection === "overview" && (
            <>
              <div className="client-section-heading">
                <div><span className="section-kicker">YOUR ACTIVITY</span><h2>Your property dashboard</h2></div>
                <span className="client-account-email">{profile?.email}</span>
              </div>

              <motion.div className="account-summary" initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.2 }} transition={{ duration: 0.65 }}>
                <div><UserRound /><span><small>Account</small><strong>{profile?.phone || "Verified email"}</strong></span></div>
                <div><Bookmark /><span><small>Saved homes</small><strong>{saved.length}</strong></span></div>
                <div><MessageCircle /><span><small>Enquiries</small><strong>{enquiries.length}</strong></span></div>
                <div><CalendarDays /><span><small>Pending visits</small><strong>{pendingVisits}</strong></span></div>
              </motion.div>

              <motion.section className="dashboard-section" initial={{ opacity: 0, y: 32 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.12 }} transition={{ duration: 0.7, ease: "easeOut" }}>
                <div className="dashboard-section-heading">
                  <div><span className="section-kicker">HANDPICKED FOR YOU</span><h2>Explore available properties</h2></div>
                  <Link href="/properties">View all listings <ArrowUpRight /></Link>
                </div>
                {featured.length > 0 ? (
                  <div className="property-grid">
                    {featured.map((property) => <PropertyCard key={property.id} property={property} />)}
                  </div>
                ) : (
                  <div className="client-empty-state">
                    <Compass />
                    <h3>Your next home could be here.</h3>
                    <p>Browse our available properties and discover a place that feels right.</p>
                    <Link href="/properties">Explore listings <ArrowRight /></Link>
                  </div>
                )}
              </motion.section>

              <motion.section className="dashboard-section" initial={{ opacity: 0, y: 32 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.12 }} transition={{ duration: 0.7, ease: "easeOut" }}>
                <div className="dashboard-section-heading">
                  <div><span className="section-kicker">YOUR SHORTLIST</span><h2>Saved properties</h2></div>
                  <Link href="/dashboard/saved">See saved homes <ArrowUpRight /></Link>
                </div>
                {saved.length > 0 ? (
                  <div className="property-grid">
                    {saved.slice(0, 3).map((property) => <PropertyCard key={property.id} property={property} />)}
                  </div>
                ) : (
                  <div className="client-empty-state compact">
                    <Bookmark />
                    <h3>Start your shortlist.</h3>
                    <p>Tap the heart on a property to keep it here for later.</p>
                    <Link href="/properties">Find a property <ArrowRight /></Link>
                  </div>
                )}
              </motion.section>

              <motion.section className="dashboard-section" initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.12 }} transition={{ duration: 0.6 }}>
                <div className="dashboard-section-heading">
                  <div><span className="section-kicker">LATEST UPDATES</span><h2>Recent activity</h2></div>
                  <Link href="/dashboard/enquiries">View enquiries <ArrowUpRight /></Link>
                </div>
                {recentActivity.length > 0 ? (
                  <div className="activity-list">
                    {recentActivity.map((item) => (
                      <article className="activity-row" key={item.id}>
                        <div>
                          <strong>{item.title}</strong>
                          <span>{item.detail}</span>
                          <small>{item.type} · {item.date ? new Date(item.date).toLocaleDateString("en-IN") : "Recently"}</small>
                        </div>
                        <span className={getStatusClass(item.status)}>{item.status}</span>
                      </article>
                    ))}
                  </div>
                ) : (
                  <div className="client-empty-state">
                    <Compass />
                    <h3>Your activity will appear here.</h3>
                    <p>Save a property, send an enquiry, or request a visit to get started.</p>
                    <Link href="/properties">Explore properties <ArrowRight /></Link>
                  </div>
                )}
              </motion.section>

              <div className="client-quick-links">
                <Link href="/dashboard/enquiries"><MessageCircle /><span><strong>Your enquiries</strong><small>{enquiries.length ? `${enquiries.length} requests submitted` : "Track your property questions"}</small></span><ArrowUpRight /></Link>
                <Link href="/dashboard/visits"><CalendarDays /><span><strong>Property visits</strong><small>{visits.length ? `${visits.length} visit requests` : "Plan a visit to a property"}</small></span><ArrowUpRight /></Link>
              </div>
            </>
          )}

          {currentSection === "profile" && (
            <section className="client-panel">
              <span className="section-kicker">ACCOUNT DETAILS</span>
              <h2>Your profile</h2>
              <p className="client-panel-intro">Keep your contact details up to date so we can assist with your property journey.</p>
              <form className="portal-form profile-form" onSubmit={saveProfile}>
                <label>Full name
                  <input defaultValue={profile?.name} onChange={(event) => setName(event.target.value)} autoComplete="name" minLength={2} maxLength={100} required />
                </label>
                {profile?.phone && <label>Mobile number<input value={profile.phone} readOnly /></label>}
                <label>Email address
                  <input type="email" defaultValue={profile?.email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" readOnly={!profile?.phone} />
                </label>
                {!profile?.phone && <p className="field-note">Your verified sign-in email cannot be changed here.</p>}
                {message && <p role="status" className="form-success">{message}</p>}
                <button className="portal-button" type="submit">Save changes <CheckCircle2 /></button>
              </form>
            </section>
          )}

          {currentSection === "saved" && (
            <motion.section className="dashboard-section" initial={{ opacity: 0, y: 32 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.12 }} transition={{ duration: 0.7, ease: "easeOut" }}>
              <div className="dashboard-section-heading"><div><span className="section-kicker">YOUR SHORTLIST</span><h2>Saved properties</h2></div><Link href="/properties">Browse listings <ArrowUpRight /></Link></div>
              {saved.length ? <div className="property-grid">{saved.map((property) => <PropertyCard key={property.id} property={property} />)}</div> : (
                <div className="client-empty-state"><Bookmark /><h3>No saved properties yet.</h3><p>When a home catches your eye, save it here to revisit it anytime.</p><Link href="/properties">Explore available homes <ArrowRight /></Link></div>
              )}
            </motion.section>
          )}

          {currentSection === "enquiries" && (
            <motion.section className="dashboard-section" initial={{ opacity: 0, y: 32 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.12 }} transition={{ duration: 0.7, ease: "easeOut" }}>
              <span className="section-kicker">STAY IN THE LOOP</span><h2>My enquiries</h2>
              {enquiries.length ? <div className="activity-list">{enquiries.map((item: Record<string, string>) => (
                <article className="activity-row" key={item.id}>
                  <div><strong>{item.propertyTitle || "General enquiry"}</strong><span>{item.message}</span><small>{item.createdAt ? new Date(item.createdAt).toLocaleDateString("en-IN") : "Recently"}</small></div>
                  <span className={getStatusClass(item.status)}>{item.status}</span>
                </article>
              ))}</div> : (
                <div className="client-empty-state"><MessageCircle /><h3>Your conversations will appear here.</h3><p>Have a question about a property? Send an enquiry from its details page.</p><Link href="/properties">Find a property <ArrowRight /></Link></div>
              )}
            </motion.section>
          )}

          {currentSection === "visits" && (
            <motion.section className="dashboard-section" initial={{ opacity: 0, y: 32 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.12 }} transition={{ duration: 0.7, ease: "easeOut" }}>
              <span className="section-kicker">SEE IT IN PERSON</span><h2>Property visits</h2>
              {visits.length ? <div className="activity-list">{visits.map((visit: VisitRow) => (
                <VisitActivityRow key={visit.id} visit={visit} onUpdated={mutate} />
              ))}</div> : (
                <div className="client-empty-state"><CalendarDays /><h3>Your next visit starts here.</h3><p>Request a property visit and keep track of its status here.</p><Link href="/properties">Discover properties <ArrowRight /></Link></div>
              )}
            </motion.section>
          )}
        </section>
      </div>
    </main>
  )
}














"use client"

import { useState } from "react"
import useSWR from "swr"
import Link from "next/link"
import { ArrowUpRight, Building2, CalendarDays, CircleDollarSign, MessageCircle, Plus, Settings2, Users, X } from "lucide-react"
import type { Listing } from "@/components/property-card"

const fetcher = async (url: string) => { const response = await fetch(url); const data = await response.json(); if (!response.ok) throw new Error(data.error ?? "Unable to load admin data."); return data }
const navItems = ["overview", "properties", "enquiries", "visits", "users", "settings", "testimonials"]
const enquiryStatuses = ["New", "Contacted", "Follow-up", "Visit Scheduled", "Closed"]

export function AdminConsole({ section = "overview", showForm = false }: { section?: string; showForm?: boolean }) {
  const [notice, setNotice] = useState("")
  const [propertyFormOpen, setPropertyFormOpen] = useState(showForm)
  const [propertySearch, setPropertySearch] = useState("")
  const [availabilityFilter, setAvailabilityFilter] = useState("all")
  const [featuredFilter, setFeaturedFilter] = useState("all")
  const { data: overview, mutate: refreshOverview } = useSWR("/api/admin/overview", fetcher)
  const { data: propertyData, mutate: refreshProperties } = useSWR(["/api/admin/properties", section], () => fetcher("/api/admin/properties"))
  const { data: enquiryData, mutate: refreshEnquiries } = useSWR("/api/admin/enquiries", fetcher)
  const { data: visitData, mutate: refreshVisits } = useSWR("/api/admin/visits", fetcher)
  const { data: userData } = useSWR("/api/admin/users", fetcher)
  const { data: settingsData, mutate: refreshSettings } = useSWR("/api/admin/settings", fetcher)
  const { data: testimonialData, mutate: refreshTestimonials } = useSWR("/api/admin/testimonials", fetcher)
  const selected = navItems.includes(section) ? section : "overview"

  async function api(url: string, method: string, body?: unknown) {
    const response = await fetch(url, { method, headers: body ? { "content-type": "application/json" } : undefined, body: body ? JSON.stringify(body) : undefined })
    const result = await response.json()
    if (!response.ok) throw new Error(result.error ?? "Couldnâ€™t save changes.")
    return result
  }

  async function createProperty(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setNotice("")
    const formElement = event.currentTarget
    const form = new FormData(formElement)
    const input = Object.fromEntries(form.entries())
    const data = { ...input, priceInr: Number(input.priceInr), bedrooms: Number(input.bedrooms || 0), bathrooms: Number(input.bathrooms || 0), areaSqFt: Number(input.areaSqFt), amenities: String(input.amenities || "").split(",").map((value) => value.trim()).filter(Boolean), images: [], availability: "available", featured: form.get("featured") === "on" }
    try {
      const result = await api("/api/admin/properties", "POST", data)
      setNotice(`Property ${result.property.propertyCode} created.`)
      formElement.reset()
      setPropertyFormOpen(false)
      await Promise.all([refreshProperties(), refreshOverview()])
    } catch (error) { setNotice(error instanceof Error ? error.message : "Couldnâ€™t create the property.") }
  }

  async function updateProperty(property: Listing, patch: Record<string, unknown>) {
    setNotice("")
    try { await api(`/api/admin/properties/${property.id}`, "PATCH", patch); await Promise.all([refreshProperties(), refreshOverview()]) }
    catch (error) { setNotice(error instanceof Error ? error.message : "Couldnâ€™t update the listing.") }
  }

  async function savePropertyEdit(property: Listing, event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const values = Object.fromEntries(form.entries())
    const patch = { ...values, priceInr: Number(values.priceInr), bedrooms: Number(values.bedrooms), bathrooms: Number(values.bathrooms), areaSqFt: Number(values.areaSqFt), amenities: String(values.amenities || "").split(",").map((value) => value.trim()).filter(Boolean), featured: form.get("featured") === "on" }
    try { await api(`/api/admin/properties/${property.id}`, "PATCH", patch); setNotice(`Updated ${property.title}.`); await Promise.all([refreshProperties(), refreshOverview()]) }
    catch (error) { setNotice(error instanceof Error ? error.message : "Couldnâ€™t update the listing.") }
  }

  async function deleteProperty(property: Listing) {
    if (!window.confirm(`Delete ${property.title}? This action cannot be undone.`)) return
    try { await api(`/api/admin/properties/${property.id}`, "DELETE"); await Promise.all([refreshProperties(), refreshOverview()]) }
    catch (error) { setNotice(error instanceof Error ? error.message : "Couldnâ€™t delete the listing.") }
  }

  async function uploadImages(property: Listing, files: FileList | null) {
    if (!files?.length) return
    setNotice("")
    try {
      for (const file of Array.from(files)) {
        const form = new FormData(); form.set("file", file)
        const response = await fetch(`/api/admin/properties/${property.id}/images`, { method: "POST", body: form })
        const result = await response.json()
        if (!response.ok) throw new Error(result.error ?? "Couldnâ€™t upload image.")
      }
      setNotice("Property images uploaded.")
      await refreshProperties()
    } catch (error) { setNotice(error instanceof Error ? error.message : "Couldnâ€™t upload images.") }
  }

  async function updateEnquiry(id: string, status: string, internalNotes?: string) {
    try { await api(`/api/admin/enquiries/${id}`, "PATCH", { status, ...(internalNotes === undefined ? {} : { internalNotes }) }); await Promise.all([refreshEnquiries(), refreshOverview()]) }
    catch (error) { setNotice(error instanceof Error ? error.message : "Couldnâ€™t update enquiry.") }
  }

  async function saveLeadNotes(id: string, status: string, event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    await updateEnquiry(id, status, String(form.get("internalNotes") ?? ""))
  }

  async function updateVisit(id: string, status: string) {
    try { await api(`/api/admin/visits/${id}`, "PATCH", { status }); await Promise.all([refreshVisits(), refreshOverview()]) }
    catch (error) { setNotice(error instanceof Error ? error.message : "Couldnâ€™t update visit.") }
  }

  async function saveSettings(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const values = Object.fromEntries(form.entries())
    const settings = { ...values, focusAreas: String(values.focusAreas).split(",").map((value) => value.trim()).filter(Boolean) }
    try { await api("/api/admin/settings", "PATCH", settings); setNotice("Business settings saved."); await refreshSettings() }
    catch (error) { setNotice(error instanceof Error ? error.message : "Couldnâ€™t save settings.") }
  }

  async function createReview(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formElement = event.currentTarget
    const form = new FormData(formElement)
    const values = Object.fromEntries(form.entries())
    const review = { ...values, rating: values.rating ? Number(values.rating) : undefined, approved: form.get("approved") === "on" }
    try { await api("/api/admin/testimonials", "POST", review); setNotice("Review saved."); formElement.reset(); await refreshTestimonials() }
    catch (error) { setNotice(error instanceof Error ? error.message : "Couldnâ€™t save review.") }
  }

  const statCards = [
    ["Total properties", overview?.totalProperties ?? 0, Building2], ["Active listings", overview?.activeProperties ?? 0, CircleDollarSign], ["New leads", overview?.newLeads ?? 0, MessageCircle], ["Visit requests", overview?.scheduledVisits ?? 0, CalendarDays], ["Registered clients", overview?.registeredUsers ?? 0, Users],
  ] as const
  const leadRows = enquiryData?.enquiries ?? []
  const leadStages = ["New", "Contacted", "Follow-up", "Visit Scheduled", "Closed"].map((status) => ({
    status,
    count: leadRows.filter((lead: Record<string, string>) => lead.status === status).length,
  }))
  const totalLeads = leadRows.length
  const inventory = [
    ["Available", overview?.activeProperties ?? 0],
    ["Sold", overview?.soldProperties ?? 0],
    ["Rented", overview?.rentedProperties ?? 0],
  ] as const
  const totalInventory = overview?.totalProperties ?? 0
  const availableShare = totalInventory ? Math.round(((overview?.activeProperties ?? 0) / totalInventory) * 100) : 0
  const followUpLeads = leadRows.filter((lead: Record<string, string>) => lead.status === "Contacted" || lead.status === "Follow-up" || lead.status === "Visit Scheduled").length
  const followUpRate = totalLeads ? Math.round((followUpLeads / totalLeads) * 100) : 0

  const allProperties: Listing[] = propertyData?.properties ?? []
  const filteredProperties = allProperties.filter((property) => {
    const search = propertySearch.trim().toLowerCase()
    const matchesSearch = !search || `${property.title} ${property.propertyCode} ${property.city} ${property.locality}`.toLowerCase().includes(search)
    const matchesAvailability = availabilityFilter === "all" || property.availability === availabilityFilter
    const matchesFeatured = featuredFilter === "all" || (featuredFilter === "featured" ? property.featured : !property.featured)
    return matchesSearch && matchesAvailability && matchesFeatured
  })

  return <main className="portal-main admin-main"><section className="page-intro"><span className="section-kicker">AARUSHREE GROUP Â· ADMIN WORKSPACE</span><h1>Manage your <em>property desk.</em></h1><p>Listings, client enquiries and visit requests are managed here.</p></section>
    <div className="admin-layout"><nav className="admin-nav" aria-label="Admin navigation">{navItems.map((item) => <Link key={item} aria-current={selected === item ? "page" : undefined} href={item === "overview" ? "/admin" : `/admin/${item}`}><span>{item}</span><ArrowUpRight aria-hidden="true" /></Link>)}<Link href="/dashboard">Client account</Link></nav><section className="admin-content">
      {notice && <p className="admin-notice" role="status">{notice}</p>}
      {selected === "overview" && <section className="admin-overview" aria-label="Property CRM dashboard">
        <div className="admin-overview-header"><div><span className="admin-overview-kicker">YOUR BUSINESS AT A GLANCE</span><h2>Dashboard</h2><p>Live activity across your property business.</p></div><Link className="admin-add-button" href="/admin/properties/add"><Plus aria-hidden="true" /> Quick add</Link></div>
        <div className="admin-welcome-banner"><div><span>PROPERTY DESK</span><h3>Welcome back.</h3><p>Here&apos;s your property summary for today.</p></div><Link href="/admin/enquiries">View lead activity <ArrowUpRight aria-hidden="true" /></Link></div>
        <div className="admin-stats">{statCards.map(([label, value, Icon]) => <article className="admin-stat" key={label}><span className="admin-stat-icon"><Icon aria-hidden="true" /></span><span>{label}</span><strong>{value.toLocaleString("en-IN")}</strong><small>Live total</small></article>)}</div>
        <div className="admin-business-snapshot">
    <div className="admin-snapshot-heading">
      <div><span>PORTFOLIO HEALTH</span><h3>Business snapshot</h3></div>
      <span className="admin-snapshot-live">Live overview</span>
    </div>
    <div className="admin-snapshot-metrics">
      <article>
        <span>Available inventory</span>
        <strong>{availableShare}%</strong>
        <small>{(overview?.activeProperties ?? 0).toLocaleString("en-IN")} of {totalInventory.toLocaleString("en-IN")} properties</small>
        <div className="admin-snapshot-track"><span style={{ width: `${availableShare}%` }} /></div>
      </article>
      <article>
        <span>Lead follow-up activity</span>
        <strong>{followUpRate}%</strong>
        <small>{followUpLeads.toLocaleString("en-IN")} of {totalLeads.toLocaleString("en-IN")} enquiries contacted, followed up or scheduled</small>
        <div className="admin-snapshot-track"><span style={{ width: `${followUpRate}%` }} /></div>
      </article>
      <article>
        <span>Visit pipeline</span>
        <strong>{(overview?.scheduledVisits ?? 0).toLocaleString("en-IN")}</strong>
        <small>Visit requests and scheduled visits</small>
      </article>
    </div>
  </div>
  <div className="admin-dashboard-grid">
          <section className="admin-dashboard-card" aria-labelledby="lead-pipeline-title"><div className="admin-dashboard-card-heading"><div><span>LEADS &amp; CONTACTS</span><h3 id="lead-pipeline-title">Lead pipeline</h3></div><Link href="/admin/enquiries" aria-label="View all enquiries"><ArrowUpRight aria-hidden="true" /></Link></div><p className="admin-dashboard-note">{totalLeads.toLocaleString("en-IN")} total enquiries</p><div className="admin-pipeline">{leadStages.map(({ status, count }) => { const percentage = totalLeads ? Math.round((count / totalLeads) * 100) : 0; return <div className="admin-pipeline-row" key={status}><span>{status}</span><div className="admin-pipeline-track"><span style={{ width: `${percentage}%` }} /></div><strong>{count.toLocaleString("en-IN")}</strong></div> })}</div><Link className="admin-card-action" href="/admin/enquiries">Manage enquiries <ArrowUpRight aria-hidden="true" /></Link></section>
          <section className="admin-dashboard-card" aria-labelledby="inventory-title"><div className="admin-dashboard-card-heading"><div><span>PROPERTY INVENTORY</span><h3 id="inventory-title">Listing status</h3></div><Link href="/admin/properties" aria-label="Manage properties"><ArrowUpRight aria-hidden="true" /></Link></div><p className="admin-dashboard-note">{totalInventory.toLocaleString("en-IN")} properties in your portfolio</p><div className="admin-inventory-bars">{inventory.map(([status, count]) => { const percentage = totalInventory ? Math.round((count / totalInventory) * 100) : 0; return <div className="admin-inventory-row" key={status}><div><span>{status}</span><strong>{count.toLocaleString("en-IN")}</strong></div><div className="admin-inventory-track"><span style={{ width: `${percentage}%` }} /></div></div> })}</div><Link className="admin-card-action" href="/admin/properties">View all properties <ArrowUpRight aria-hidden="true" /></Link></section>
          <section className="admin-dashboard-card admin-recent-leads" aria-labelledby="recent-leads-title"><div className="admin-dashboard-card-heading"><div><span>RECENT ACTIVITY</span><h3 id="recent-leads-title">Latest enquiries</h3></div><Link href="/admin/enquiries" aria-label="View all enquiries"><ArrowUpRight aria-hidden="true" /></Link></div>{leadRows.slice(0, 4).map((lead: Record<string, string>) => <div className="admin-recent-lead" key={lead.id}><div><strong>{lead.name || "New client"}</strong><span>{lead.propertyTitle || "General property enquiry"}</span></div><span className="admin-lead-status">{lead.status || "New"}</span></div>)}{!leadRows.length && <p className="admin-empty-leads">New client enquiries will appear here.</p>}</section>
          <section className="admin-dashboard-card admin-shortcuts" aria-labelledby="shortcuts-title"><div className="admin-dashboard-card-heading"><div><span>QUICK ACTIONS</span><h3 id="shortcuts-title">Keep things moving</h3></div></div><Link href="/admin/properties/add"><Plus aria-hidden="true" /> Add a property</Link><Link href="/admin/visits"><CalendarDays aria-hidden="true" /> Manage property visits</Link><Link href="/admin/users"><Users aria-hidden="true" /> Browse clients</Link></section>
        </div>
      </section>}
      {selected === "properties" && <section className="admin-panel"><div className="admin-panel-heading"><div><span className="section-kicker">PROPERTY INVENTORY</span><h2>Listings</h2></div><button className="portal-button" type="button" onClick={() => setPropertyFormOpen((open) => !open)}>{propertyFormOpen ? <X aria-hidden="true" /> : <Plus aria-hidden="true" />}{propertyFormOpen ? "Close form" : "Add property"}</button></div>
        {propertyFormOpen && <form className="admin-property-form" onSubmit={createProperty}><label>Property title<input name="title" required minLength={4} maxLength={140} /></label><label>Purpose<select name="purpose" required><option value="buy">Buy</option><option value="rent">Rent</option><option value="commercial">Commercial</option><option value="investment">Investment</option></select></label><label>Category<select name="category" required>{["apartment", "house", "villa", "shop", "office", "showroom", "land", "other"].map((item) => <option key={item} value={item}>{item}</option>)}</select></label><label>City<input name="city" defaultValue="Vasai-Virar" required /></label><label>Locality<input name="locality" placeholder="Virar West, Nalasopara East, Vasaiâ€¦" required /></label><label>Full address<input name="address" maxLength={240} /></label><label>Price (INR)<input name="priceInr" type="number" min="1" step="1" required /></label><label>Bedrooms<input name="bedrooms" type="number" min="0" max="30" defaultValue="0" /></label><label>Bathrooms<input name="bathrooms" type="number" min="0" max="30" defaultValue="0" /></label><label>Area (sq ft)<input name="areaSqFt" type="number" min="1" required /></label><label>Furnishing<select name="furnishing"><option value="not-applicable">Not applicable</option><option value="unfurnished">Unfurnished</option><option value="semi-furnished">Semi-furnished</option><option value="furnished">Furnished</option></select></label><label className="admin-wide-field">Amenities <span className="optional-label">comma separated</span><input name="amenities" placeholder="Lift, parking, balcony" /></label><label className="admin-wide-field">Description<textarea name="description" required minLength={20} maxLength={6000} rows={4} /></label><label className="admin-checkbox"><input name="featured" type="checkbox" /> Feature on homepage</label><button className="portal-button" type="submit">Create listing <ArrowUpRight aria-hidden="true" /></button></form>}
        <div className="admin-property-filters">
          <label className="admin-property-search">Search listings
            <input value={propertySearch} onChange={(event) => setPropertySearch(event.target.value)} placeholder="Name, property code, city or localityâ€¦ï¿½ï¿½" />
          </label>
          <label>Availability
            <select value={availabilityFilter} onChange={(event) => setAvailabilityFilter(event.target.value)}>
              <option value="all">All statuses</option>
              <option value="available">Available</option>
              <option value="sold">Sold</option>
              <option value="rented">Rented</option>
              <option value="off-market">Off market</option>
            </select>
          </label>
          <label>Homepage
            <select value={featuredFilter} onChange={(event) => setFeaturedFilter(event.target.value)}>
              <option value="all">All listings</option>
              <option value="featured">Featured</option>
              <option value="unfeatured">Not featured</option>
            </select>
          </label>
          <div className="admin-property-count"><strong>{filteredProperties.length}</strong><span>of {allProperties.length} listings</span></div>
          <button type="button" className="text-action" onClick={() => { setPropertySearch(""); setAvailabilityFilter("all"); setFeaturedFilter("all") }}>Reset filters</button>
        </div>
        <div className="admin-property-list">{filteredProperties.map((property: Listing) => <article className="admin-property-row" key={property.id}><div><strong>{property.title}</strong><span>{property.propertyCode} Â· {property.locality}, {property.city} Â· â‚¹{property.priceInr.toLocaleString("en-IN")}</span></div><div className="admin-row-actions"><details className="admin-edit-details"><summary>Edit details</summary><form className="admin-edit-form" onSubmit={(event) => savePropertyEdit(property, event)}><label>Title<input name="title" defaultValue={property.title} required minLength={4} maxLength={140} /></label><label>Purpose<select name="purpose" defaultValue={property.purpose} required><option value="buy">Buy</option><option value="rent">Rent</option><option value="commercial">Commercial</option><option value="investment">Investment</option></select></label><label>Category<select name="category" defaultValue={property.category} required>{["apartment", "house", "villa", "shop", "office", "showroom", "land", "other"].map((item) => <option key={item} value={item}>{item}</option>)}</select></label><label>City<input name="city" defaultValue={property.city} required /></label><label>Locality<input name="locality" defaultValue={property.locality} required /></label><label>Full address<input name="address" defaultValue={property.address ?? ""} maxLength={240} /></label><label>Price (INR)<input name="priceInr" type="number" min="1" defaultValue={property.priceInr} required /></label><label>Bedrooms<input name="bedrooms" type="number" min="0" defaultValue={property.bedrooms} /></label><label>Bathrooms<input name="bathrooms" type="number" min="0" defaultValue={property.bathrooms} /></label><label>Area (sq ft)<input name="areaSqFt" type="number" min="1" defaultValue={property.areaSqFt} required /></label><label>Furnishing<select name="furnishing" defaultValue={property.furnishing}><option value="not-applicable">Not applicable</option><option value="unfurnished">Unfurnished</option><option value="semi-furnished">Semi-furnished</option><option value="furnished">Furnished</option></select></label><label className="admin-wide-field">Amenities <span className="optional-label">comma separated</span><input name="amenities" defaultValue={property.amenities?.join(", ") ?? ""} /></label><label className="admin-wide-field">Description<textarea name="description" defaultValue={property.description} minLength={20} maxLength={6000} required /></label><label className="admin-checkbox"><input name="featured" type="checkbox" defaultChecked={property.featured} /> Feature on homepage</label><button className="portal-button" type="submit">Save listing</button></form></details><select aria-label={`Availability for ${property.title}`} value={property.availability} onChange={(event) => updateProperty(property, { availability: event.target.value })}><option value="available">Available</option><option value="sold">Sold</option><option value="rented">Rented</option><option value="off-market">Off market</option></select><button type="button" className="text-action" onClick={() => updateProperty(property, { featured: !property.featured })}>{property.featured ? "Unfeature" : "Feature"}</button><label className="upload-label">Add photos<input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={(event) => uploadImages(property, event.target.files)} /></label><button type="button" className="text-action destructive-text" onClick={() => deleteProperty(property)}>Delete</button></div></article>)}{!allProperties.length ? <p className="muted-panel">No listings yet. Add an actual property to publish it.</p> : !filteredProperties.length && <p className="muted-panel">No listings match these filters. Try resetting your search.</p>}</div></section>}
      {selected === "enquiries" && <section className="admin-panel"><h2>Client enquiries</h2>{(enquiryData?.enquiries ?? []).map((item: Record<string, string>) => <article className="admin-lead-row" key={item.id}><div><strong>{item.name} Â· {item.propertyTitle || "General enquiry"}</strong><span>{item.phone} Â· {item.email}</span><p>{item.message}</p><form className="lead-note-form" onSubmit={(event) => saveLeadNotes(item.id, item.status, event)}><label>Internal note<textarea name="internalNotes" defaultValue={item.internalNotes} maxLength={2000} rows={2} /></label><button className="text-action" type="submit">Save note</button></form></div><select aria-label={`Status for ${item.name}`} value={item.status} onChange={(event) => updateEnquiry(item.id, event.target.value)}>{enquiryStatuses.map((status) => <option key={status}>{status}</option>)}</select></article>)}{!enquiryData?.enquiries?.length && <p className="muted-panel">New website enquiries will appear here.</p>}</section>}
      {selected === "visits" && <section className="admin-panel"><div className="admin-panel-heading"><div><h2>Property visit requests</h2><p className="field-note">Manage client bookings and download the records.</p></div><a href="/api/admin/visits/export" className="portal-button" download>Export Excel</a></div>{(visitData?.visits ?? []).map((item: Record<string, string>) => <article className="admin-lead-row" key={item.id}><div><strong>{item.propertyTitle}</strong><span>{item.userName} ï¿½ {item.phone} ï¿½ {item.requestedDate} at {item.requestedTime}</span></div><select aria-label={`Status for visit from ${item.userName}`} value={item.status} onChange={(event) => updateVisit(item.id, event.target.value)}>{["Requested", "Confirmed", "Reschedule requested", "Completed", "Cancelled"].map((status) => <option key={status}>{status}</option>)}</select></article>)}{!visitData?.visits?.length && <p className="muted-panel">Visit requests will appear here.</p>}</section>}
      {selected === "users" && <section className="admin-panel"><h2>Registered clients</h2>{(userData?.users ?? []).map((user: Record<string, string>) => <article className="admin-lead-row" key={user.uid}><div><strong>{user.name || "Client"}</strong><span>{user.phone} Â· {user.email}</span></div><small>{user.createdAt ? new Date(user.createdAt).toLocaleDateString("en-IN") : "Registered"}</small></article>)}{!userData?.users?.length && <p className="muted-panel">Client accounts will appear here after registration.</p>}</section>}
      {selected === "settings" && <section className="admin-panel"><div className="admin-panel-heading"><div><span className="section-kicker">PUBLIC BUSINESS DETAILS</span><h2>Website settings</h2></div><Settings2 aria-hidden="true" /></div><form key={settingsData?.settings?.email ?? "settings-loading"} className="admin-property-form" onSubmit={saveSettings}><label>Primary phone<input name="phonePrimary" defaultValue={settingsData?.settings?.phonePrimary} required /></label><label>Secondary phone<input name="phoneSecondary" defaultValue={settingsData?.settings?.phoneSecondary} /></label><label>Email<input name="email" type="email" defaultValue={settingsData?.settings?.email} required /></label><label>WhatsApp number <span className="optional-label">digits only</span><input name="whatsapp" defaultValue={settingsData?.settings?.whatsapp} required /></label><label className="admin-wide-field">Office address<input name="address" defaultValue={settingsData?.settings?.address} required /></label><label>Office hours<input name="officeHours" defaultValue={settingsData?.settings?.officeHours} required /></label><label>Focus areas <span className="optional-label">comma separated</span><input name="focusAreas" defaultValue={(settingsData?.settings?.focusAreas ?? []).join(", ")} required /></label><button className="portal-button" type="submit">Save settings</button></form></section>}
      {selected === "testimonials" && <section className="admin-panel"><h2>Client reviews</h2><p className="field-note">Only genuine reviews you add and approve are shown publicly.</p><form className="admin-property-form" onSubmit={createReview}><label>Client name<input name="name" required minLength={2} maxLength={100} /></label><label>Property <span className="optional-label">optional</span><input name="propertyTitle" maxLength={160} /></label><label>Rating <span className="optional-label">optional</span><select name="rating"><option value="">No rating</option>{[1,2,3,4,5].map((rating) => <option key={rating}>{rating}</option>)}</select></label><label className="admin-wide-field">Client review<textarea name="quote" required minLength={20} maxLength={1200} rows={4} /></label><label className="admin-checkbox"><input name="approved" type="checkbox" /> Approve for public display</label><button className="portal-button" type="submit">Save review</button></form>{(testimonialData?.testimonials ?? []).map((review: Record<string, string | boolean>) => <article className="admin-lead-row" key={String(review.id)}><div><strong>{String(review.name)}</strong><p>{String(review.quote)}</p></div><div className="admin-row-actions"><button type="button" className="text-action" onClick={async () => { await api(`/api/admin/testimonials/${review.id}`, "PATCH", { approved: !review.approved }); await refreshTestimonials() }}>{review.approved ? "Unapprove" : "Approve"}</button><button type="button" className="text-action destructive-text" onClick={async () => { if (window.confirm("Delete this review?")) { await api(`/api/admin/testimonials/${review.id}`, "DELETE"); await refreshTestimonials() } }}>Delete</button></div><span className="status-pill">{review.approved ? "Approved" : "Pending"}</span></article>)}</section>}
    </section></div>
  </main>
}






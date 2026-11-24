import { notFound } from "next/navigation"
import { PortalShell } from "@/components/site-chrome"
import { AdminConsole } from "@/components/admin-console"

const sections = ["properties", "enquiries", "visits", "users", "settings", "testimonials", "gallery"]
export default async function AdminSectionPage({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params
  if (!sections.includes(section)) notFound()
  return <PortalShell><AdminConsole section={section === "gallery" ? "properties" : section} /></PortalShell>
}

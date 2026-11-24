import { notFound } from "next/navigation"
import { PortalShell } from "@/components/site-chrome"
import { ClientDashboard } from "@/components/client-dashboard"

const sections = ["profile", "saved", "enquiries", "visits"]
export default async function DashboardSectionPage({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params
  if (!sections.includes(section)) notFound()
  return <PortalShell><ClientDashboard section={section} /></PortalShell>
}

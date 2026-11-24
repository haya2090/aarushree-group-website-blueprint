import { PortalShell } from "@/components/site-chrome"
import { PropertyDetails } from "@/components/property-details"

export default async function PropertyPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return <PortalShell><PropertyDetails id={id} /></PortalShell>
}

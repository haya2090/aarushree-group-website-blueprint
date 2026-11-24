import { PortalShell } from "@/components/site-chrome"
import { PropertyExplorer } from "@/components/property-explorer"
export default function CommercialPage() { return <PortalShell><PropertyExplorer title="Commercial spaces" initial={{ purpose: "commercial" }} /></PortalShell> }

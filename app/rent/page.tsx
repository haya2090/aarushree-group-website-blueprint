import { PortalShell } from "@/components/site-chrome"
import { PropertyExplorer } from "@/components/property-explorer"
export default function RentPage() { return <PortalShell><PropertyExplorer title="Properties to rent" initial={{ purpose: "rent" }} /></PortalShell> }

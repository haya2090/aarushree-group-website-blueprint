import { PortalShell } from "@/components/site-chrome"
import { PropertyExplorer } from "@/components/property-explorer"
export default function InvestmentPage() { return <PortalShell><PropertyExplorer title="Investment properties" initial={{ purpose: "investment" }} /></PortalShell> }

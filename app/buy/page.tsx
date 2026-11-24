import { PortalShell } from "@/components/site-chrome"
import { PropertyExplorer } from "@/components/property-explorer"
export default function BuyPage() { return <PortalShell><PropertyExplorer title="Properties to buy" initial={{ purpose: "buy" }} /></PortalShell> }

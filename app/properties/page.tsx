import { PortalShell } from "@/components/site-chrome"
import { PropertyExplorer } from "@/components/property-explorer"

type SearchParams = Promise<Record<string, string | string[] | undefined>>
export default async function PropertiesPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams
  const value = (key: string) => typeof params[key] === "string" ? params[key] as string : ""
  return <PortalShell><PropertyExplorer initial={{ purpose: value("purpose"), location: params.location === undefined ? "virar" : value("location"), category: value("category"), q: value("q") }} /></PortalShell>
}

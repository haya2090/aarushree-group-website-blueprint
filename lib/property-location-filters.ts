export const virarNeighbourhoodFilters = [
  { value: "virar-west", label: "Virar West" },
  { value: "virar-east", label: "Virar East" },
  { value: "global-city", label: "Global City" },
  { value: "bolinj", label: "Bolinj" },
  { value: "agashi", label: "Agashi" },
  { value: "arnala", label: "Arnala" },
  { value: "manvelpada", label: "Manvelpada" },
  { value: "y-k-nagar", label: "Y.K. Nagar" },
  { value: "chandansar", label: "Chandansar" },
  { value: "phoolpada", label: "Phoolpada" },
  { value: "gokul-township", label: "Gokul Township" },
] as const

export function normalizeLocationFilter(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim()
}

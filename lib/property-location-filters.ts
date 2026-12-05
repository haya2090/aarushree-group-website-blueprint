export const locationFilterGroups = [
  {
    value: "pune",
    label: "Pune",
    areas: [
      { value: "kothrud", label: "Kothrud" },
      { value: "wakad", label: "Wakad" },
      { value: "hadapsar", label: "Hadapsar" },
      { value: "viman-nagar", label: "Viman Nagar" },
      { value: "baner", label: "Baner" },
      { value: "hinjewadi", label: "Hinjewadi" },
      { value: "kharadi", label: "Kharadi" },
    ],
  },
  {
    value: "nashik",
    label: "Nashik",
    areas: [
      { value: "satpur", label: "Satpur" },
      { value: "indira-nagar", label: "Indira Nagar" },
      { value: "ambad", label: "Ambad" },
      { value: "dwarka", label: "Dwarka" },
      { value: "cidco", label: "Cidco" },
      { value: "panchavati", label: "Panchavati" },
      { value: "gangapur-road", label: "Gangapur Road" },
    ],
  },
] as const

export function normalizeLocationFilter(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim()
}

export const locationFilterGroups = [
  {
    value: "virar",
    label: "Virar",
    areas: [
      { value: "virar-west", label: "Virar West" },
      { value: "virar-east", label: "Virar East" },
    ],
  },
  {
    value: "nalasopara",
    label: "Nalasopara",
    areas: [
      { value: "nalasopara-east", label: "Nalasopara East" },
      { value: "nalasopara-west", label: "Nalasopara West" },
    ],
  },
  {
    value: "vasai",
    label: "Vasai",
    areas: [
      { value: "vasai-east", label: "Vasai East" },
      { value: "vasai-west", label: "Vasai West" },
    ],
  },
  {
    value: "naigaon",
    label: "Naigaon",
    areas: [
      { value: "naigaon-east", label: "Naigaon East" },
      { value: "naigaon-west", label: "Naigaon West" },
    ],
  },
] as const

export function normalizeLocationFilter(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim()
}

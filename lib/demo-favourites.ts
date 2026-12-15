const DEMO_FAVOURITES_KEY = "aarushree-demo-favourites"

export function getDemoFavouriteIds(): string[] {
  if (typeof window === "undefined") return []
  try {
    const value: unknown = JSON.parse(window.localStorage.getItem(DEMO_FAVOURITES_KEY) ?? "[]")
    return Array.isArray(value) ? value.filter((id): id is string => typeof id === "string") : []
  } catch {
    return []
  }
}

export function setDemoFavouriteIds(ids: string[]) {
  if (typeof window === "undefined") return
  window.localStorage.setItem(DEMO_FAVOURITES_KEY, JSON.stringify([...new Set(ids)]))
}

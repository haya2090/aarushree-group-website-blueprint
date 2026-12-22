const localAssetPath = /^\/[A-Za-z0-9][A-Za-z0-9._-]*\.(?:png|jpe?g|webp|mp4)$/i

function supabaseStorageHost(supabaseUrl) {
  if (!supabaseUrl) return null
  try {
    const parsed = new URL(supabaseUrl)
    return parsed.protocol === "https:" ? parsed.host : null
  } catch {
    return null
  }
}

export function isAllowedPropertyMediaUrl(value, supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL) {
  if (typeof value !== "string" || value.length === 0 || value.length > 2048) return false
  if (localAssetPath.test(value)) return true

  let parsed
  try {
    parsed = new URL(value)
  } catch {
    return false
  }

  const storageHost = supabaseStorageHost(supabaseUrl)
  return parsed.protocol === "https:" &&
    !parsed.username && !parsed.password &&
    parsed.host === storageHost &&
    /^\/storage\/v1\/object\/(public|sign)\/property-images\//.test(parsed.pathname)
}

export function safePropertyMediaUrl(value, supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL) {
  return isAllowedPropertyMediaUrl(value, supabaseUrl) ? value : null
}

export function safeTelHref(value) {
  if (typeof value !== "string" || value.length > 30) return null
  const compact = value.replace(/[\s().-]/g, "")
  return /^\+[1-9]\d{7,14}$/.test(compact) ? `tel:${compact}` : null
}

export function safeWhatsAppHref(value, text) {
  if (typeof value !== "string" || !/^\d{10,15}$/.test(value)) return null
  const suffix = typeof text === "string" && text ? `?text=${encodeURIComponent(text)}` : ""
  return `https://wa.me/${value}${suffix}`
}

export function safeMailtoHref(value) {
  if (typeof value !== "string" || value.length > 160) return null
  const email = value.trim()
  const localPart = email.split("@")[0]
  if (localPart.startsWith(".") || localPart.endsWith(".") || localPart.includes("..")) return null
  if (!/^[A-Z0-9.!#$%&'*+^_`{|}~-]+@[A-Z0-9](?:[A-Z0-9-]*[A-Z0-9])?(?:\.[A-Z0-9](?:[A-Z0-9-]*[A-Z0-9])?)+$/i.test(email)) return null
  return `mailto:${email}`
}

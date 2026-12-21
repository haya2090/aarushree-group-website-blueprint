export function normalizedHttpOrigin(value, requireHttps = false) {
  if (typeof value !== "string" || value.trim() !== value || value.length === 0) return null
  if (/[\\\s\u0000-\u001f\u007f]/.test(value) || !/^https?:\/\/[^/?#]+$/i.test(value)) return null
  const authority = value.slice(value.indexOf("://") + 3)
  if (authority.includes("@") || authority.endsWith(":")) return null

  try {
    const url = new URL(value)
    if ((url.protocol !== "https:" && url.protocol !== "http:") || url.username || url.password) return null
    if (requireHttps && url.protocol !== "https:") return null
    if (!url.hostname || url.pathname !== "/" || url.search || url.hash) return null
    return url.origin
  } catch {
    return null
  }
}

export function hasTrustedOrigin(requestOrigin, trustedOrigin) {
  const request = normalizedHttpOrigin(requestOrigin)
  const trusted = normalizedHttpOrigin(trustedOrigin)
  return request !== null && trusted !== null && request === trusted
}

export function hasExpectedContentType(contentType, expectedType) {
  if (typeof contentType !== "string") return false
  const mediaType = contentType.split(";", 1)[0].trim().toLowerCase()
  if (expectedType === "json") return mediaType === "application/json"
  if (expectedType === "multipart") return mediaType === "multipart/form-data"
  return expectedType === "none"
}

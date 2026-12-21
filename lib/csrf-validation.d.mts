export function normalizedHttpOrigin(value: unknown, requireHttps?: boolean): string | null
export function hasTrustedOrigin(requestOrigin: unknown, trustedOrigin: unknown): boolean
export function hasExpectedContentType(contentType: unknown, expectedType: "json" | "multipart" | "none"): boolean

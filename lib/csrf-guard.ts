import { NextResponse } from "next/server"
import { hasExpectedContentType, hasTrustedOrigin, normalizedHttpOrigin } from "@/lib/csrf-validation.mjs"

type RequestBodyKind = "json" | "multipart" | "none"

function configuredOrigin(request: Request) {
  const configured = normalizedHttpOrigin(process.env.APP_ORIGIN, process.env.NODE_ENV === "production")
  if (configured) return configured
  if (process.env.NODE_ENV !== "development" || process.env.APP_ORIGIN) return null

  try {
    const requestUrl = new URL(request.url)
    if (!["localhost", "127.0.0.1", "[::1]"].includes(requestUrl.hostname)) return null
    return requestUrl.origin
  } catch {
    return null
  }
}

export function validateWriteRequest(request: Request, bodyKind: RequestBodyKind = "json") {
  const trusted = configuredOrigin(request)
  if (!trusted || !hasTrustedOrigin(request.headers.get("origin"), trusted)) {
    return NextResponse.json({ error: "Cross-origin request rejected." }, { status: 403 })
  }

  if (!hasExpectedContentType(request.headers.get("content-type"), bodyKind)) {
    return NextResponse.json({ error: "Unsupported request content type." }, { status: 415 })
  }

  return null
}

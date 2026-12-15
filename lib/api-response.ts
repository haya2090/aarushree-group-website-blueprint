import { NextResponse } from "next/server"

export function apiError(error: unknown) {
  console.error("API error:", error)
  return NextResponse.json({ error: "The request could not be completed." }, { status: 500 })
}

export function isSameOrigin(request: Request) {
  const origin = request.headers.get("origin")
  if (!origin) return false
  try {
    return new URL(origin).origin === new URL(request.url).origin
  } catch {
    return false
  }
}

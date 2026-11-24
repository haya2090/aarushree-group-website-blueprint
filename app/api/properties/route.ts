import { NextResponse } from "next/server"
import { apiError } from "@/lib/api-response"
import { filterProperties, getProperties, paginateProperties } from "@/lib/property-data"

export const runtime = "nodejs"

export async function GET(request: Request) {
  try {
    const params = new URL(request.url).searchParams
    const properties = await getProperties()
    const filtered = filterProperties(properties, params)
    return NextResponse.json(paginateProperties(filtered, params))
  } catch (error) {
    return apiError(error)
  }
}

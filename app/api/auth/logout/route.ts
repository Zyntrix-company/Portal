import { NextResponse } from "next/server"
import { cookies } from "next/headers"

export async function GET(request: Request) {
  const cookieStore = await cookies()
  cookieStore.delete("zyntrix_access_code")
  return NextResponse.redirect(new URL("/", request.url))
}

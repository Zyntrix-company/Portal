import { NextResponse } from "next/server"
import clientPromise from "@/lib/mongodb"
import { cookies } from "next/headers"

export async function POST(request: Request) {
  const formData = await request.formData()
  const code = formData.get("code")

  if (!code || typeof code !== "string" || code.length !== 4) {
    return NextResponse.redirect(new URL("/?error=invalid_code", request.url))
  }

  try {
    const client = await clientPromise
    const db = client.db("zyntrix")

    // Find client with matching access code
    const agencyClient = await db.collection("clients").findOne({ accessCode: code })

    if (!agencyClient) {
      return NextResponse.redirect(new URL("/?error=unauthorized", request.url))
    }

    // In a real production app, we'd use a more secure JWT session
    // For this lightweight requirement, we'll use an HTTP-only cookie with the access code
    const cookieStore = await cookies()
    cookieStore.set("zyntrix_access_code", code, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 60 * 60 * 24 * 7, // 1 week
      path: "/",
    })

    return NextResponse.redirect(new URL("/portal", request.url))
  } catch (error) {
    console.error("[v0] Auth error:", error)
    return NextResponse.redirect(new URL("/?error=server_error", request.url))
  }
}

export const dynamic = 'force-dynamic'
import { NextResponse } from "next/server"
import { auth } from "@clerk/nextjs/server"
import { db } from "@/lib/db"

export async function POST(req: Request) {
  try {
    const authObj = await auth()
    const userId = authObj?.userId
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await req.json()
    const { url } = body
    if (!url) {
      return NextResponse.json({ error: "Missing target URL" }, { status: 400 })
    }

    let domain = ""
    try {
      domain = new URL(url).hostname
    } catch {
      return NextResponse.json({ error: "Invalid target URL format" }, { status: 400 })
    }

    const scan = await db.scan.create({
      data: {
        userId,
        url,
        domain,
        status: "PENDING",
        components: "[]",
      },
    })

    return NextResponse.json(scan)
  } catch (err) {
    console.error("Scan init error:", err)
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
  }
}

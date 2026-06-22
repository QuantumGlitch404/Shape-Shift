export const dynamic = 'force-dynamic'
import { NextResponse } from "next/server"
import { auth } from "@clerk/nextjs/server"
import { validateToken } from "@/lib/auth-helper"
import { broadcastSSE } from "@/lib/sse"

export async function POST(
  req: Request,
  { params }: { params: { scanId: string } }
) {
  try {
    const authHeader = req.headers.get("Authorization")
    const isTokenValid = await validateToken(authHeader)

    // Allow requests if either authenticated via Clerk (dev mode) or token (extension)
    const authObj = await auth()
    const userId = authObj?.userId

    if (!isTokenValid && !userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Broadcast SSE to Tab 1 to redirect
    broadcastSSE(params.scanId, "selection_confirmed", {
      scanId: params.scanId
    })

    return NextResponse.json({ success: true })
  } catch (err) {
    console.error("Scan confirm error:", err)
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
  }
}

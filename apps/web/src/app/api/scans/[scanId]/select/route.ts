export const dynamic = 'force-dynamic'
import { NextResponse } from "next/server"
import { validateToken } from "@/lib/auth-helper"
import { broadcastSSE } from "@/lib/sse"

export async function POST(
  req: Request,
  { params }: { params: { scanId: string } }
) {
  try {
    const authHeader = req.headers.get("Authorization")
    const isTokenValid = await validateToken(authHeader)

    if (!isTokenValid) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { action, payload } = await req.json()
    if (!action || !payload) {
      return NextResponse.json({ error: "Missing action or payload" }, { status: 400 })
    }

    // Broadcast select/deselect updates via SSE to Dashboard (Tab 1)
    if (action === "component_selected") {
      broadcastSSE(params.scanId, "component_selected", {
        scanId: params.scanId,
        component: payload,
      })
    } else if (action === "component_deselected") {
      broadcastSSE(params.scanId, "component_deselected", {
        scanId: params.scanId,
        componentId: payload,
      })
    }

    return NextResponse.json({ success: true })
  } catch (err) {
    console.error("Selection update reporting error:", err)
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
  }
}

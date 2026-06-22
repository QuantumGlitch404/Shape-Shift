export const dynamic = 'force-dynamic'
import { NextResponse } from "next/server"
import { auth } from "@clerk/nextjs/server"
import { db } from "@/lib/db"
import { validateToken } from "@/lib/auth-helper"
import { broadcastSSE } from "@/lib/sse"

// GET scan by ID
export async function GET(
  req: Request,
  { params }: { params: { scanId: string } }
) {
  try {
    // Check user auth
    const authObj = await auth()
    const userId = authObj?.userId
    
    // Also allow bearer token validation
    const authHeader = req.headers.get("Authorization")
    const isTokenValid = await validateToken(authHeader)

    if (!userId && !isTokenValid) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const scan = await db.scan.findUnique({
      where: { id: params.scanId },
    })

    if (!scan) {
      return NextResponse.json({ error: "Scan session not found" }, { status: 404 })
    }

    return NextResponse.json({
      ...scan,
      components: JSON.parse(scan.components),
    })
  } catch (err) {
    console.error("Scan fetch error:", err)
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
  }
}

// POST: Save component scan results (from extension content script)
export async function POST(
  req: Request,
  { params }: { params: { scanId: string } }
) {
  try {
    const authHeader = req.headers.get("Authorization")
    const isTokenValid = await validateToken(authHeader)

    if (!isTokenValid) {
      return NextResponse.json({ error: "Unauthorized extension" }, { status: 401 })
    }

    const { components } = await req.json()
    if (!components) {
      return NextResponse.json({ error: "Missing components data" }, { status: 400 })
    }

    // Update DB
    const scan = await db.scan.update({
      where: { id: params.scanId },
      data: {
        status: "COMPLETED",
        components: JSON.stringify(components),
      },
    })

    // Broadcast SSE to Tab 1
    broadcastSSE(params.scanId, "scan_complete", {
      scanId: params.scanId,
      components,
    })

    return NextResponse.json({ success: true, scanId: scan.id })
  } catch (err) {
    console.error("Scan results upload error:", err)
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
  }
}

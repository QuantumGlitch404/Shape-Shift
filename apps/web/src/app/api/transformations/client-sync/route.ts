export const dynamic = 'force-dynamic'
import { NextResponse } from "next/server"
import { getTokenUserId } from "@/lib/auth-helper"
import { db } from "@/lib/db"

export async function GET(req: Request) {
  try {
    const authHeader = req.headers.get("Authorization")
    const userId = await getTokenUserId(authHeader)

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized extension" }, { status: 401 })
    }

    const { searchParams } = new URL(req.url)
    const domain = searchParams.get("domain")

    if (!domain) {
      return NextResponse.json({ error: "Missing domain query parameter" }, { status: 400 })
    }

    const transformation = await db.transformation.findUnique({
      where: { userId_domain: { userId, domain } },
      include: { rules: true },
    })

    if (!transformation) {
      return NextResponse.json({ enabled: false, rules: [] })
    }

    // Parse appliedOp from JSON string for client consumption, fallback to empty object
    const parsedRules = transformation.rules.map((rule) => {
      let appliedOp = {}
      try {
        appliedOp = JSON.parse(rule.appliedOp)
      } catch {
        console.warn(`Failed to parse appliedOp for rule ${rule.id}:`, rule.appliedOp)
      }
      return {
        ...rule,
        appliedOp,
      }
    })

    return NextResponse.json({
      enabled: transformation.enabled,
      rules: parsedRules,
    })
  } catch (err) {
    console.error("Client sync error:", err)
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
  }
}

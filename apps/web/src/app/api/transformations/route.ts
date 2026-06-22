export const dynamic = 'force-dynamic'
import { NextResponse } from "next/server"
import { auth } from "@clerk/nextjs/server"
import { db } from "@/lib/db"

// GET: List all transformations for the user
export async function GET() {
  try {
    const authObj = await auth()
    const userId = authObj?.userId

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const transformations = await db.transformation.findMany({
      where: { userId },
      include: { rules: true },
    })

    return NextResponse.json({ transformations })
  } catch (err) {
    console.error("Fetch transformations error:", err)
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
  }
}

// POST: Save transformation rule configuration for a domain
export async function POST(req: Request) {
  try {
    const authObj = await auth()
    const userId = authObj?.userId

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { domain, rules, enabled } = await req.json()
    if (!domain || !Array.isArray(rules)) {
      return NextResponse.json({ error: "Invalid transformation data" }, { status: 400 })
    }

    // Delete existing transformation and rules for this domain to overwrite
    const existing = await db.transformation.findUnique({
      where: { domain },
    })

    if (existing) {
      await db.transformation.delete({
        where: { id: existing.id },
      })
    }

    // Create new transformation configurations
    const transformation = await db.transformation.create({
      data: {
        domain,
        userId,
        enabled: enabled ?? true,
        rules: {
          create: rules.map((r: any) => ({
            componentSelector: r.componentSelector,
            componentType: r.componentType,
            appliedOp: JSON.stringify(r.appliedOp),
            isStale: false,
          })),
        },
      },
      include: {
        rules: true,
      },
    })

    return NextResponse.json({ success: true, transformation })
  } catch (err) {
    console.error("Save transformation error:", err)
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
  }
}

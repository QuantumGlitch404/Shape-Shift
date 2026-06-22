export const dynamic = 'force-dynamic'
import { NextResponse } from "next/server"
import { auth } from "@clerk/nextjs/server"
import { db } from "@/lib/db"
import crypto from "crypto"

export async function POST() {
  try {
    const authObj = await auth()
    const userId = authObj?.userId

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Generate 32-byte token hex
    const token = crypto.randomBytes(32).toString("hex")
    
    // Hash it with SHA-256
    const tokenHash = crypto.createHash("sha256").update(token).digest("hex")

    await db.token.upsert({
      where: { userId },
      update: { tokenHash },
      create: { userId, tokenHash },
    })

    return NextResponse.json({ token })
  } catch (error) {
    console.error("Token generation error:", error)
    return NextResponse.json({ error: error instanceof Error ? error.message : "Internal Server Error", stack: error instanceof Error ? error.stack : undefined }, { status: 500 })
  }
}

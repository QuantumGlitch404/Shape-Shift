export const dynamic = 'force-dynamic'
import { NextResponse } from "next/server"
import { auth } from "@clerk/nextjs/server"
import { generateAIOptions } from "@/lib/ai-generator"

export async function POST(req: Request) {
  try {
    const authObj = await auth()
    const userId = authObj?.userId

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { componentType, selector, htmlExcerpt } = await req.json()
    if (!componentType || !selector) {
      return NextResponse.json({ error: "Missing required arguments" }, { status: 400 })
    }

    const options = await generateAIOptions(componentType, selector, htmlExcerpt)

    // Hard-fail server side check to satisfy spec requirements
    if (options.length < 25 || options.length > 35) {
      return NextResponse.json(
        { error: `Server-side validation failed: generated options count ${options.length} out of range (25-35).` },
        { status: 500 }
      )
    }

    return NextResponse.json({ options })
  } catch (err) {
    console.error("Option generation route error:", err)
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
  }
}

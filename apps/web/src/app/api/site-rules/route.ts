import { NextResponse } from "next/server"
import { auth } from "@clerk/nextjs/server"
import { db } from "@/lib/db"

export const dynamic = "force-dynamic"

interface SiteRuleInput {
  domain?: unknown
  selector?: unknown
  css?: unknown
  ruleId?: unknown
}

function parseDomain(value: unknown): string | null {
  if (typeof value !== "string" || !value.trim()) return null

  try {
    const candidate = value.trim().includes("://") ? value.trim() : `https://${value.trim()}`
    const url = new URL(candidate)
    if (url.protocol !== "http:" && url.protocol !== "https:") return null
    return url.hostname.toLowerCase()
  } catch {
    return null
  }
}

function parseCssRule(appliedOp: string): { selector: string; css: string } | null {
  try {
    const operation = JSON.parse(appliedOp)
    if (
      operation?.type === "injectCSS" &&
      typeof operation.selector === "string" &&
      typeof operation.params?.css === "string"
    ) {
      return { selector: operation.selector, css: operation.params.css }
    }
  } catch (error) {
    console.warn("Unable to parse a saved transformation rule:", error)
  }

  return null
}

export async function GET() {
  try {
    const { userId } = await auth()
    if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const transformations = await db.transformation.findMany({
      where: { userId },
      include: { rules: { orderBy: { updatedAt: "desc" } } },
      orderBy: { updatedAt: "desc" },
    })

    const rules = transformations.flatMap((transformation) =>
      transformation.rules.flatMap((rule) => {
        const parsed = parseCssRule(rule.appliedOp)
        return parsed
          ? [{
              id: rule.id,
              domain: transformation.domain,
              enabled: transformation.enabled,
              updatedAt: rule.updatedAt.toISOString(),
              ...parsed,
            }]
          : []
      })
    )

    return NextResponse.json({ rules })
  } catch (error) {
    console.error("Site rules fetch error:", error)
    return NextResponse.json({ error: "Unable to load site rules" }, { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const { userId } = await auth()
    if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    let input: SiteRuleInput
    try {
      input = await req.json()
    } catch {
      return NextResponse.json({ error: "Request body must be valid JSON" }, { status: 400 })
    }

    const domain = parseDomain(input.domain)
    const selector = typeof input.selector === "string" ? input.selector.trim() : ""
    const css = typeof input.css === "string" ? input.css.trim() : ""

    if (!domain) return NextResponse.json({ error: "Enter a valid website URL or domain" }, { status: 400 })
    if (!selector || selector.length > 512 || /[{}<>]/.test(selector)) {
      return NextResponse.json({ error: "Enter a valid CSS selector (up to 512 characters)" }, { status: 400 })
    }
    if (!css || css.length > 4000 || /[{}]/.test(css)) {
      return NextResponse.json({ error: "Enter CSS declarations without braces (up to 4,000 characters)" }, { status: 400 })
    }

    const appliedOp = JSON.stringify({ type: "injectCSS", selector, params: { css } })
    const componentType = "SiteRule"

    if (typeof input.ruleId === "string" && input.ruleId) {
      const rule = await db.rule.findUnique({
        where: { id: input.ruleId },
        include: { transformation: true },
      })
      if (!rule || rule.transformation.userId !== userId) {
        return NextResponse.json({ error: "Site rule not found" }, { status: 404 })
      }
      if (rule.transformation.domain !== domain) {
        return NextResponse.json({ error: "A rule’s domain cannot be changed while editing" }, { status: 400 })
      }

      const updated = await db.rule.update({
        where: { id: rule.id },
        data: { componentSelector: selector, componentType, appliedOp, isStale: false },
      })
      return NextResponse.json({
        rule: {
          id: updated.id,
          domain,
          selector,
          css,
          enabled: rule.transformation.enabled,
          updatedAt: updated.updatedAt.toISOString(),
        },
      })
    }

    const transformation = await db.transformation.findUnique({
      where: { userId_domain: { userId, domain } },
    })
    const enabled = transformation?.enabled ?? true

    const savedRule = await db.$transaction(async (transaction) => {
      const currentTransformation = transformation
        ? transformation
        : await transaction.transformation.create({
            data: { domain, userId, enabled: true },
          })

      return transaction.rule.create({
        data: {
          transformationId: currentTransformation.id,
          componentSelector: selector,
          componentType,
          appliedOp,
          isStale: false,
        },
      })
    })

    return NextResponse.json({
      rule: {
        id: savedRule.id,
        domain,
        selector,
        css,
        enabled,
        updatedAt: savedRule.updatedAt.toISOString(),
      },
    }, { status: 201 })
  } catch (error) {
    console.error("Site rule save error:", error)
    return NextResponse.json({ error: "Unable to save site rule" }, { status: 500 })
  }
}

export async function PATCH(req: Request) {
  try {
    const { userId } = await auth()
    if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    let input: { domain?: unknown; enabled?: unknown }
    try {
      input = await req.json()
    } catch {
      return NextResponse.json({ error: "Request body must be valid JSON" }, { status: 400 })
    }

    const domain = parseDomain(input.domain)
    if (!domain || typeof input.enabled !== "boolean") {
      return NextResponse.json({ error: "A valid domain and enabled state are required" }, { status: 400 })
    }

    const transformation = await db.transformation.findUnique({
      where: { userId_domain: { userId, domain } },
    })
    if (!transformation) {
      return NextResponse.json({ error: "Site transformation not found" }, { status: 404 })
    }

    await db.transformation.update({
      where: { id: transformation.id },
      data: { enabled: input.enabled },
    })
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Site rule toggle error:", error)
    return NextResponse.json({ error: "Unable to update site rules" }, { status: 500 })
  }
}

export async function DELETE(req: Request) {
  try {
    const { userId } = await auth()
    if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    let input: { ruleId?: unknown }
    try {
      input = await req.json()
    } catch {
      return NextResponse.json({ error: "Request body must be valid JSON" }, { status: 400 })
    }

    if (typeof input.ruleId !== "string" || !input.ruleId) {
      return NextResponse.json({ error: "A rule ID is required" }, { status: 400 })
    }

    const rule = await db.rule.findUnique({
      where: { id: input.ruleId },
      include: { transformation: true },
    })
    if (!rule || rule.transformation.userId !== userId) {
      return NextResponse.json({ error: "Site rule not found" }, { status: 404 })
    }

    await db.$transaction(async (transaction) => {
      await transaction.rule.delete({ where: { id: rule.id } })
      const remainingRules = await transaction.rule.count({
        where: { transformationId: rule.transformationId },
      })
      if (remainingRules === 0) {
        await transaction.transformation.delete({ where: { id: rule.transformationId } })
      }
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Site rule delete error:", error)
    return NextResponse.json({ error: "Unable to delete site rule" }, { status: 500 })
  }
}

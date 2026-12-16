import { auth } from "@clerk/nextjs/server"
import { redirect } from "next/navigation"
import { Topbar } from "@/components/dashboard/topbar"
import { SiteRulesManager } from "@/components/dashboard/site-rules-manager"
import type { SiteRule } from "@/components/dashboard/site-rules-manager"
import { db } from "@/lib/db"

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

export default async function SiteRulesPage() {
  const { userId } = await auth()
  if (!userId) redirect("/sign-in")

  const transformations = await db.transformation.findMany({
    where: { userId },
    include: { rules: { orderBy: { updatedAt: "desc" } } },
    orderBy: { updatedAt: "desc" },
  })

  const initialRules: SiteRule[] = transformations.flatMap((transformation) =>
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

  return (
    <div className="flex flex-col">
      <Topbar title="Site rules" subtitle="Your custom CSS" />
      <div data-scroll-reveal className="mb-6 max-w-3xl">
        <h2 className="text-lg font-medium text-text-primary">Add a finishing touch.</h2>
        <p className="mt-2 text-sm leading-relaxed text-text-secondary">
          Create, edit, pause, or remove custom CSS for a specific site. Rules use the same saved transformation
          store as the visual scanner, so the extension can sync them on your next visit.
        </p>
      </div>
      <div data-scroll-reveal>
        <SiteRulesManager initialRules={initialRules} />
      </div>
    </div>
  )
}

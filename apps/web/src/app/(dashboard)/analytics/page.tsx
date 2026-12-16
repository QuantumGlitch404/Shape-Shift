import Link from "next/link"
import { auth } from "@clerk/nextjs/server"
import { redirect } from "next/navigation"
import { Activity, ArrowUpRight, Globe2, Layers3, ListChecks } from "lucide-react"
import { Topbar } from "@/components/dashboard/topbar"
import { db } from "@/lib/db"

export default async function AnalyticsPage() {
  const { userId } = await auth()
  if (!userId) redirect("/sign-in")

  const transformations = await db.transformation.findMany({
    where: { userId },
    include: { rules: true },
    orderBy: { updatedAt: "desc" },
  })

  const activeSites = transformations.filter((transformation) => transformation.enabled).length
  const totalRules = transformations.reduce((count, transformation) => count + transformation.rules.length, 0)
  const activity = transformations.flatMap((transformation) => [
    {
      id: `site-${transformation.id}`,
      timestamp: transformation.updatedAt,
      domain: transformation.domain,
      label: transformation.enabled ? "Site rules are active" : "Site rules are paused",
    },
    ...transformation.rules.map((rule) => ({
      id: rule.id,
      timestamp: rule.updatedAt,
      domain: transformation.domain,
      label: `Updated ${rule.componentType} · ${rule.componentSelector}`,
    })),
  ]).sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime()).slice(0, 10)

  const stats = [
    { label: "Configured sites", value: transformations.length, icon: Globe2 },
    { label: "Active sites", value: activeSites, icon: Activity },
    { label: "Saved rules", value: totalRules, icon: ListChecks },
    { label: "Paused sites", value: transformations.length - activeSites, icon: Layers3 },
  ]
  const maxRules = Math.max(1, ...transformations.map((transformation) => transformation.rules.length))

  return (
    <div className="flex flex-col">
      <Topbar title="Analytics" subtitle="A snapshot of your saved rules" />
      <p className="mb-7 max-w-2xl text-sm leading-relaxed text-text-secondary">
        A snapshot of the transformations saved to your account. Counts update when you create, change, or pause a site rule.
      </p>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(({ label, value, icon: Icon }) => (
          <article key={label} className="rounded-xl border border-surface-border bg-surface p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs text-text-tertiary">{label}</span>
              <Icon className="h-4 w-4 text-emerald-400" />
            </div>
            <p className="mt-4 text-3xl font-semibold text-text-primary">{value}</p>
          </article>
        ))}
      </div>

      {transformations.length === 0 ? (
        <section className="mt-8 rounded-xl border border-dashed border-surface-border p-8 text-center">
          <h2 className="text-base font-medium text-text-primary">Your activity starts here.</h2>
          <p className="mt-2 text-sm text-text-secondary">Start a scan and this page will keep track of the rules you save.</p>
          <Link href="/transformations/new" className="mt-5 inline-flex items-center gap-2 text-sm text-emerald-400 hover:text-emerald-300">
            Start a scan <ArrowUpRight className="h-4 w-4" />
          </Link>
        </section>
      ) : (
        <div className="mt-8 grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
          <section className="overflow-hidden rounded-xl border border-surface-border bg-surface">
            <div className="border-b border-surface-border px-5 py-4">
              <h2 className="text-sm font-medium text-text-primary">Rules by site</h2>
              <p className="mt-1 text-xs text-text-tertiary">Saved rule count for each configured domain.</p>
            </div>
            <div className="divide-y divide-surface-border">
              {transformations.map((transformation) => {
                const width = `${Math.max(4, (transformation.rules.length / maxRules) * 100)}%`
                return (
                  <div key={transformation.id} className="px-5 py-4">
                    <div className="flex items-center justify-between gap-4">
                      <span className="truncate text-sm text-text-primary">{transformation.domain}</span>
                      <span className="shrink-0 text-xs text-text-secondary">
                        {transformation.rules.length} {transformation.rules.length === 1 ? "rule" : "rules"}
                      </span>
                    </div>
                    <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-background">
                      <div
                        className={`h-full rounded-full transition-[width] duration-500 ${transformation.enabled ? "bg-emerald-400" : "bg-text-tertiary"}`}
                        style={{ width }}
                      />
                    </div>
                    <p className="mt-2 text-[10px] uppercase tracking-wider text-text-tertiary">
                      {transformation.enabled ? "Active" : "Paused"} · Updated{" "}
                      {transformation.updatedAt.toLocaleDateString(undefined, { month: "short", day: "numeric" })}
                    </p>
                  </div>
                )
              })}
            </div>
          </section>

          <section className="overflow-hidden rounded-xl border border-surface-border bg-surface">
            <div className="border-b border-surface-border px-5 py-4">
              <h2 className="text-sm font-medium text-text-primary">Recent changes</h2>
              <p className="mt-1 text-xs text-text-tertiary">Based on saved rule and site timestamps.</p>
            </div>
            {activity.length === 0 ? (
              <p className="p-5 text-sm text-text-secondary">No saved changes yet.</p>
            ) : (
              <ol className="divide-y divide-surface-border">
                {activity.map((item) => (
                  <li key={item.id} className="flex gap-3 px-5 py-4">
                    <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-emerald-400" />
                    <div className="min-w-0">
                      <p className="break-words text-xs leading-relaxed text-text-secondary">{item.label}</p>
                      <div className="mt-1 flex flex-wrap gap-x-3 text-[10px] text-text-tertiary">
                        <span>{item.domain}</span>
                        <time dateTime={item.timestamp.toISOString()}>
                          {item.timestamp.toLocaleString(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}
                        </time>
                      </div>
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </section>
        </div>
      )}
    </div>
  )
}

import { Topbar } from "@/components/dashboard/topbar"
import { BarChart2, TrendingUp, Zap, Globe, Activity } from "lucide-react"
import { db } from "@/lib/db"
import { auth } from "@clerk/nextjs/server"
import { redirect } from "next/navigation"

export default async function AnalyticsPage() {
  const authObj = await auth()
  const userId = authObj?.userId

  if (!userId) {
    redirect("/sign-in")
  }

  const transformations = await db.transformation.findMany({
    where: { userId },
    include: { rules: true },
    orderBy: { updatedAt: "desc" },
  })

  const totalRules = transformations.reduce((acc, t) => acc + t.rules.length, 0)
  const activeDomains = transformations.filter(t => t.enabled).length
  const totalDomains = transformations.length

  const stats = [
    { label: "Total Transformations", value: String(totalDomains), icon: Zap, delta: totalDomains > 0 ? `${activeDomains} active` : null },
    { label: "Active Domains", value: String(activeDomains), icon: Globe, delta: totalDomains > 0 ? `of ${totalDomains} total` : null },
    { label: "Components Modified", value: String(totalRules), icon: BarChart2, delta: totalRules > 0 ? `across ${totalDomains} sites` : null },
    { label: "Uptime Rate", value: "99.9%", icon: TrendingUp, delta: "+0.1%" },
  ]

  // Build recent activity from actual transformation data
  const recentActivity = transformations.length > 0
    ? transformations.slice(0, 8).flatMap(t => [
        {
          time: t.updatedAt.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false }),
          action: t.enabled
            ? `Applied ${t.rules.length} rule(s) to DOM`
            : `Transformation paused by user`,
          domain: t.domain,
          type: t.enabled ? "success" : "warn",
        },
        ...t.rules.slice(0, 2).map(r => ({
          time: r.updatedAt.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false }),
          action: `Modified component: ${r.componentType} (${r.componentSelector.length > 30 ? r.componentSelector.slice(0, 30) + "…" : r.componentSelector})`,
          domain: t.domain,
          type: "info" as const,
        }))
      ])
    : [{ time: "—", action: "No recent activity. Start a scan to see data here.", domain: "", type: "info" as const }]

  // Per-domain breakdown
  const domainBreakdown = transformations.map(t => ({
    domain: t.domain,
    ruleCount: t.rules.length,
    enabled: t.enabled,
    lastUpdated: t.updatedAt.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
    componentTypes: t.rules.map(r => r.componentType).filter((v, i, a) => a.indexOf(v) === i),
  }))

  return (
    <div className="flex flex-col">
      <Topbar title="Analytics Overview" subtitle="METRICS_MONITOR" />

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map((stat) => {
          const Icon = stat.icon
          return (
            <div
              key={stat.label}
              className="bg-surface border border-surface-border rounded p-5 flex flex-col gap-3"
            >
              <div className="flex justify-between items-center">
                <span className="font-mono text-[10px] text-text-tertiary uppercase">{stat.label}</span>
                <Icon className="w-4 h-4 text-text-secondary" />
              </div>
              <div className="flex items-end gap-2">
                <span className="font-mono text-2xl font-bold text-text-primary">{stat.value}</span>
                {stat.delta && (
                  <span className="font-mono text-[10px] text-emerald-500 mb-1">{stat.delta}</span>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {/* Domain Breakdown */}
      {domainBreakdown.length > 0 && (
        <section className="bg-surface border border-surface-border rounded overflow-hidden mb-8">
          <div className="px-6 py-4 border-b border-surface-border flex items-center gap-2">
            <Activity className="w-4 h-4 text-emerald-500" />
            <h3 className="font-mono text-sm font-bold text-text-primary uppercase">Per-Domain Breakdown</h3>
          </div>
          <div className="divide-y divide-surface-border">
            {domainBreakdown.map((d) => (
              <div key={d.domain} className="px-6 py-4 grid grid-cols-12 gap-4 items-center">
                <div className="col-span-3 flex items-center gap-3">
                  <div className="w-8 h-8 flex items-center justify-center border border-surface-border bg-black shrink-0 rounded">
                    <Globe className="w-4 h-4 text-text-secondary" />
                  </div>
                  <div className="overflow-hidden">
                    <p className="font-mono text-xs font-semibold text-text-primary truncate">{d.domain}</p>
                    <p className="font-mono text-[10px] text-text-tertiary">{d.lastUpdated}</p>
                  </div>
                </div>
                <div className="col-span-4 flex flex-wrap gap-1.5">
                  {d.componentTypes.map((ct, i) => (
                    <span key={i} className="px-2 py-0.5 bg-background border border-surface-border font-mono text-[9px] text-text-secondary rounded">
                      {ct}
                    </span>
                  ))}
                </div>
                <div className="col-span-2 text-center">
                  <span className="font-mono text-xs text-text-primary font-bold">{d.ruleCount}</span>
                  <span className="font-mono text-[10px] text-text-tertiary ml-1">rules</span>
                </div>
                <div className="col-span-3 flex justify-end">
                  <span className={`font-mono text-[10px] px-2 py-0.5 border rounded uppercase font-bold ${
                    d.enabled 
                      ? "text-emerald-500 border-emerald-500/30 bg-emerald-500/5" 
                      : "text-yellow-500 border-yellow-500/30 bg-yellow-500/5"
                  }`}>
                    {d.enabled ? "Active" : "Paused"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Recent Activity */}
      <section className="bg-surface border border-surface-border rounded overflow-hidden">
        <div className="px-6 py-4 border-b border-surface-border">
          <h3 className="font-mono text-sm font-bold text-text-primary uppercase">Recent Activity Log</h3>
        </div>
        <div className="divide-y divide-[#1a1a1a]">
          {recentActivity.slice(0, 12).map((item, idx) => (
            <div key={idx} className="px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <span className="font-mono text-[10px] text-text-tertiary w-20 shrink-0">{item.time}</span>
                <span className={`font-mono text-xs ${
                  item.type === "success" ? "text-emerald-500" 
                    : item.type === "warn" ? "text-yellow-500" 
                    : "text-text-secondary"
                }`}>
                  {item.action}
                </span>
              </div>
              {item.domain && (
                <span className="font-mono text-[10px] text-emerald-500 shrink-0">{item.domain}</span>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}

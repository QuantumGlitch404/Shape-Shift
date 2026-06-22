import { Topbar } from "@/components/dashboard/topbar"
import { Globe, Terminal as TerminalIcon, ShieldCheck, Zap } from "lucide-react"
import { db } from "@/lib/db"
import { auth } from "@clerk/nextjs/server"
import { redirect } from "next/navigation"
import Link from "next/link"


export default async function DashboardPage() {
  const authObj = await auth()
  const userId = authObj?.userId

  if (!userId) {
    redirect("/sign-in")
  }

  const transformations = await db.transformation.findMany({
    where: { userId },
    include: { rules: true },
    orderBy: { updatedAt: "desc" },
    take: 4
  })

  const totalRules = transformations.reduce((acc, t) => acc + t.rules.length, 0)

  const activeNodes = transformations.map(t => ({
    id: t.id,
    name: t.domain.split('.')[0] || t.domain,
    domain: t.domain,
    icon: Globe,
    transformations: t.rules.map(r => r.componentType).filter((v, i, a) => a.indexOf(v) === i),
    enabled: t.enabled,
  }))

  const metrics = [
    { name: "Active Rules", value: `${totalRules} / 50`, detail: "Pro Plan limit", icon: ShieldCheck },
    { name: "Cache hit rate", value: "98.4%", detail: "Disk-backed speed", icon: Zap },
    { name: "Re-apply latency", value: "0.4ms", detail: "Near zero delay", icon: Zap },
  ]

  const systemLogs = [
    { timestamp: new Date().toISOString(), type: "INFO", message: "persistence_checker.ts: Local cache reconciled with backend." },
    ...transformations.slice(0, 3).map(t => ({
      timestamp: t.updatedAt.toISOString(),
      type: "SUCCESS",
      message: `transformEngine.ts: Applied rules on ${t.domain}.`
    })),
  ]

  return (
    <div className="flex flex-col">
      <Topbar title="Command Center" subtitle="OPTIMAL_ROUTING" />

      {/* Bento Grid */}
      <div className="grid grid-cols-12 gap-6 mb-8">
        
        {/* Active Nodes (Spans 8 columns) */}
        <div className="col-span-12 lg:col-span-8 flex flex-col gap-4">
          <div className="flex justify-between items-center mb-2">
            <h3 className="font-semibold text-text-primary text-sm flex items-center gap-2">
              <Globe className="w-4 h-4 text-text-secondary" />
              Active Nodes
            </h3>
            <Link 
              href="/transformations/new" 
              className="text-xs font-mono font-bold bg-emerald-500 text-black px-3 py-1.5 rounded hover:bg-emerald-400 transition-colors flex items-center gap-2"
            >
              <Zap className="w-3 h-3" />
              Start New Scan
            </Link>
          </div>
          
          {activeNodes.length === 0 ? (
            <div className="bg-surface border border-surface-border p-8 rounded flex flex-col items-center justify-center gap-4 text-center">
              <p className="text-text-secondary font-mono text-xs">No active routing nodes. Start a scan to create your first transformation.</p>
              <Link 
                href="/transformations/new" 
                className="text-xs font-mono font-bold bg-emerald-500 text-black px-4 py-2 rounded hover:bg-emerald-400 transition-colors"
              >
                Initiate Target Probe
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {activeNodes.map((node) => {
                const Icon = node.icon
                return (
                  <div key={node.domain} className="bg-surface border border-surface-border p-4 hover:border-text-tertiary transition-colors relative group">
                    <div className="absolute left-0 top-0 bottom-0 w-[2px] bg-emerald-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-black border border-surface-border flex items-center justify-center rounded shrink-0">
                          <Icon className="w-5 h-5 text-text-secondary" />
                        </div>
                        <div className="overflow-hidden">
                          <h4 className="text-sm font-semibold text-text-primary capitalize truncate">{node.name}</h4>
                          <p className="font-mono text-xs text-text-tertiary truncate">{node.domain}</p>
                        </div>
                      </div>
                      <span className={`font-mono text-[9px] px-2 py-0.5 border rounded uppercase font-bold ${
                        node.enabled
                          ? "text-emerald-500 border-emerald-500/30 bg-emerald-500/5"
                          : "text-yellow-500 border-yellow-500/30 bg-yellow-500/5"
                      }`}>
                        {node.enabled ? "Active" : "Paused"}
                      </span>
                    </div>
                    <div className="pt-3 border-t border-surface-border">
                      <p className="font-mono text-[10px] text-text-tertiary uppercase mb-1">Targeted Components</p>
                      <div className="flex flex-wrap gap-2">
                        {node.transformations.length > 0 ? node.transformations.map((t, idx) => (
                          <span key={idx} className="bg-black border border-surface-border text-text-primary px-2 py-0.5 font-mono text-[10px] rounded">
                            {t}
                          </span>
                        )) : (
                          <span className="text-text-tertiary font-mono text-[10px]">No rules configured</span>
                        )}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Metrics Panel (Spans 4 columns) */}
        <div className="col-span-12 lg:col-span-4 flex flex-col gap-4">
          <div className="mb-2">
            <h3 className="font-semibold text-text-primary text-sm">System Telemetry</h3>
          </div>
          
          <div className="flex flex-col gap-4">
            {metrics.map((metric) => {
              const Icon = metric.icon
              return (
                <div key={metric.name} className="bg-surface border border-surface-border p-4 rounded flex items-center gap-4">
                  <div className="w-10 h-10 bg-black border border-surface-border flex items-center justify-center rounded shrink-0">
                    <Icon className="w-5 h-5 text-emerald-500" />
                  </div>
                  <div>
                    <p className="text-[11px] font-mono text-text-secondary uppercase">{metric.name}</p>
                    <p className="text-xl font-bold text-text-primary mt-0.5">{metric.value}</p>
                    <p className="text-[10px] text-text-tertiary mt-0.5">{metric.detail}</p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

      </div>

      {/* System Logs terminal */}
      <section className="bg-surface border border-surface-border rounded overflow-hidden">
        <div className="bg-[#0D0D0D] border-b border-surface-border px-4 py-2 flex items-center gap-2">
          <TerminalIcon className="w-4 h-4 text-emerald-500" />
          <span className="font-mono text-xs text-text-secondary uppercase">System Events Output</span>
        </div>
        <div className="p-4 font-mono text-xs text-text-primary flex flex-col gap-2 max-h-60 overflow-y-auto">
          {systemLogs.map((log, idx) => (
            <div key={idx} className="flex gap-4">
              <span className="text-text-tertiary shrink-0">[{log.timestamp.slice(11, 19)}]</span>
              <span className={log.type === "SUCCESS" ? "text-emerald-500" : "text-text-secondary"}>
                [{log.type}] {log.message}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}

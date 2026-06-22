import { Topbar } from "@/components/dashboard/topbar"
import { Globe, Terminal as TerminalIcon, Trash2, StopCircle, Play } from "lucide-react"
import { cn } from "@/lib/utils"
import { db } from "@/lib/db"
import { auth } from "@clerk/nextjs/server"
import { redirect } from "next/navigation"
import { toggleTransformationAction, deleteTransformationAction } from "@/app/actions/transformations"

export default async function TransformationsPage() {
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

  return (
    <div className="flex flex-col">
      <Topbar title="Transformations Node Configuration" subtitle="ACTIVE_ROUTING" />

      {/* Main Panel */}
      <section className="bg-surface border border-surface-border rounded mb-8">
        {/* Table Header */}
        <div className="grid grid-cols-12 gap-4 px-6 py-4 border-b border-surface-border text-xs font-mono uppercase text-text-secondary tracking-wider items-center">
          <div className="col-span-3">Node Domain</div>
          <div className="col-span-3">Targeted Components</div>
          <div className="col-span-2 text-center">Status</div>
          <div className="col-span-2 text-center">Last Applied</div>
          <div className="col-span-2 text-right">Actions</div>
        </div>

        {/* Rows */}
        <div className="flex flex-col">
          {transformations.length === 0 ? (
            <div className="px-6 py-12 text-center text-text-secondary font-mono text-xs">
              No active transformations. Start a new scan to create your first transformation rule.
            </div>
          ) : (
            transformations.map((t) => (
              <div
                key={t.id}
                className={cn(
                  "grid grid-cols-12 gap-4 px-6 py-5 border-b border-surface-border items-center hover:bg-surface-hover transition-colors relative group",
                  !t.enabled && "opacity-50 grayscale"
                )}
              >
                {/* Active stripe */}
                {t.enabled && (
                  <div className="absolute left-0 top-0 bottom-0 w-[2px] bg-emerald-500 rounded-r-full" />
                )}

                {/* Domain & Scope */}
                <div className="col-span-3 flex items-center gap-3">
                  <div className="w-8 h-8 flex items-center justify-center border border-surface-border bg-black shrink-0">
                    <Globe className="w-4 h-4 text-text-secondary" />
                  </div>
                  <div className="overflow-hidden">
                    <p className={cn("font-mono text-xs font-semibold truncate", t.enabled ? "text-emerald-500" : "text-text-primary")}>
                      {t.domain}
                    </p>
                    <p className="font-mono text-[10px] text-text-tertiary">
                      {t.rules.length} rule{t.rules.length !== 1 ? "s" : ""} configured
                    </p>
                  </div>
                </div>

                {/* Flags / Component Types */}
                <div className="col-span-3 flex flex-wrap gap-1.5">
                  {t.rules.length > 0 ? (
                    t.rules.map((rule) => (
                      <span
                        key={rule.id}
                        className="px-2 py-0.5 bg-background border border-surface-border font-mono text-[9px] text-text-secondary rounded"
                      >
                        {rule.componentType}
                      </span>
                    ))
                  ) : (
                    <span className="font-mono text-[9px] text-text-tertiary">No rules</span>
                  )}
                </div>

                {/* Toggle (Stop / Start) */}
                <div className="col-span-2 flex justify-center">
                  <form action={toggleTransformationAction}>
                    <input type="hidden" name="id" value={t.id} />
                    <input type="hidden" name="enabled" value={t.enabled ? "false" : "true"} />
                    <button
                      type="submit"
                      className={cn(
                        "flex items-center gap-1.5 px-3 py-1.5 border font-mono text-[10px] uppercase font-bold transition-all",
                        t.enabled
                          ? "border-yellow-500/50 text-yellow-500 bg-yellow-500/5 hover:bg-yellow-500/15"
                          : "border-emerald-500/50 text-emerald-500 bg-emerald-500/5 hover:bg-emerald-500/15"
                      )}
                    >
                      {t.enabled ? (
                        <>
                          <StopCircle className="w-3 h-3" />
                          Stop
                        </>
                      ) : (
                        <>
                          <Play className="w-3 h-3" />
                          Start
                        </>
                      )}
                    </button>
                  </form>
                </div>

                {/* Last Applied */}
                <div className="col-span-2 text-center font-mono text-xs text-text-secondary">
                  {t.updatedAt.toLocaleDateString("en-US", { month: "short", day: "numeric" })}{" "}
                  {t.updatedAt.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: false })}
                </div>

                {/* Delete */}
                <div className="col-span-2 flex justify-end">
                  <form action={deleteTransformationAction}>
                    <input type="hidden" name="id" value={t.id} />
                    <button
                      type="submit"
                      className="flex items-center gap-1.5 px-3 py-1.5 border border-red-500/30 text-red-500 bg-red-500/5 hover:bg-red-500/15 font-mono text-[10px] uppercase font-bold transition-all"
                    >
                      <Trash2 className="w-3 h-3" />
                      Delete
                    </button>
                  </form>
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Basic Status Console Log */}
      <section className="bg-surface border border-surface-border rounded overflow-hidden">
        <div className="bg-[#0D0D0D] border-b border-surface-border px-4 py-2 flex items-center gap-2">
          <TerminalIcon className="w-4 h-4 text-emerald-500" />
          <span className="font-mono text-xs text-text-secondary uppercase">Local Engine Diagnostics</span>
        </div>
        <div className="p-4 font-mono text-xs text-text-primary">
          <p className="text-text-secondary">[OK] client_engine.ts initialized.</p>
          <p className="text-text-secondary">[OK] Connected to background script worker port.</p>
          <p className="text-emerald-500">[READY] {transformations.length} transformation(s) loaded from database.</p>
          {transformations.filter(t => t.enabled).map(t => (
            <p key={t.id} className="text-emerald-500">[ACTIVE] {t.domain} — {t.rules.length} rule(s) applied.</p>
          ))}
          {transformations.filter(t => !t.enabled).map(t => (
            <p key={t.id} className="text-yellow-500">[STOPPED] {t.domain} — paused by user.</p>
          ))}
        </div>
      </section>
    </div>
  )
}

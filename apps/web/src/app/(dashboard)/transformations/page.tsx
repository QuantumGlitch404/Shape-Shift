import { Topbar } from "@/components/dashboard/topbar"
import { Globe, Trash2, StopCircle, Play } from "lucide-react"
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
      <Topbar title="Saved site rules" subtitle="Manage rules for each site" />

      {/* Main Panel */}
      <section className="bg-surface border border-surface-border rounded mb-8">
        {/* Table Header */}
        <div className="grid grid-cols-12 gap-4 px-6 py-4 border-b border-surface-border text-xs font-medium uppercase text-text-secondary tracking-wider items-center">
          <div className="col-span-3">Website</div>
          <div className="col-span-3">Changed elements</div>
          <div className="col-span-2 text-center">Status</div>
          <div className="col-span-2 text-center">Updated</div>
          <div className="col-span-2 text-right">Actions</div>
        </div>

        {/* Rows */}
        <div className="flex flex-col">
          {transformations.length === 0 ? (
            <div className="px-6 py-12 text-center text-text-secondary text-sm">
              No site rules yet. Start a scan to choose what you would like to change.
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
                    <p className={cn("text-sm font-medium truncate", t.enabled ? "text-emerald-500" : "text-text-primary")}>
                      {t.domain}
                    </p>
                    <p className="text-xs text-text-tertiary">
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
                        className="px-2 py-0.5 bg-background border border-surface-border text-[10px] text-text-secondary rounded"
                      >
                        {rule.componentType}
                      </span>
                    ))
                  ) : (
                    <span className="text-[10px] text-text-tertiary">No rules</span>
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
                        "flex items-center gap-1.5 px-3 py-1.5 border text-xs uppercase font-semibold transition-all",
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
                <div className="col-span-2 text-center text-xs text-text-secondary">
                  {t.updatedAt.toLocaleDateString("en-US", { month: "short", day: "numeric" })}{" "}
                  {t.updatedAt.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: false })}
                </div>

                {/* Delete */}
                <div className="col-span-2 flex justify-end">
                  <form action={deleteTransformationAction}>
                    <input type="hidden" name="id" value={t.id} />
                    <button
                      type="submit"
                      className="flex items-center gap-1.5 px-3 py-1.5 border border-red-500/30 text-red-500 bg-red-500/5 hover:bg-red-500/15 text-xs uppercase font-semibold transition-all"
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

      <section className="bg-surface border border-surface-border rounded overflow-hidden">
        <div className="bg-[#0D0D0D] border-b border-surface-border px-4 py-3">
          <h3 className="text-sm font-medium text-text-primary">Rules overview</h3>
        </div>
        <div className="p-4 text-sm text-text-secondary">
          <p>
            {transformations.filter((transformation) => transformation.enabled).length} of{" "}
            {transformations.length} sites enabled. Rules take effect when the extension is connected.
          </p>
        </div>
      </section>
    </div>
  )
}

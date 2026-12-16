"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { Code2, Loader2, Plus, Save, Trash2 } from "lucide-react"

export interface SiteRule {
  id: string
  domain: string
  selector: string
  css: string
  enabled: boolean
  updatedAt: string
}

interface SiteRulesManagerProps {
  initialRules: SiteRule[]
}

export function SiteRulesManager({ initialRules }: SiteRulesManagerProps) {
  const router = useRouter()
  const [rules, setRules] = React.useState(initialRules)
  const [busy, setBusy] = React.useState<string | null>(null)
  const [message, setMessage] = React.useState("")

  React.useEffect(() => setRules(initialRules), [initialRules])

  const saveRule = async (event: React.FormEvent<HTMLFormElement>, ruleId?: string) => {
    event.preventDefault()
    const form = event.currentTarget
    const formData = new FormData(form)
    setBusy(ruleId || "new")
    setMessage("")

    try {
      const response = await fetch("/api/site-rules", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          domain: formData.get("domain"),
          selector: formData.get("selector"),
          css: formData.get("css"),
          ruleId,
        }),
      })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || "Could not save this rule")

      setRules((current) => ruleId
        ? current.map((rule) => rule.id === ruleId ? result.rule : rule)
        : [result.rule, ...current])
      setMessage(ruleId ? "Rule saved." : "Rule added.")
      router.refresh()
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not save this rule")
    } finally {
      setBusy(null)
    }
  }

  const toggleDomain = async (domain: string, enabled: boolean) => {
    setBusy(domain)
    setMessage("")
    try {
      const response = await fetch("/api/site-rules", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ domain, enabled }),
      })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || "Could not update this site")

      setRules((current) => current.map((rule) => rule.domain === domain ? { ...rule, enabled } : rule))
      setMessage(enabled ? `${domain} rules are active.` : `${domain} rules are paused.`)
      router.refresh()
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not update this site")
    } finally {
      setBusy(null)
    }
  }

  const deleteRule = async (ruleId: string) => {
    setBusy(ruleId)
    setMessage("")
    try {
      const response = await fetch("/api/site-rules", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ruleId }),
      })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || "Could not delete this rule")

      setRules((current) => current.filter((rule) => rule.id !== ruleId))
      setMessage("Rule removed.")
      router.refresh()
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not delete this rule")
    } finally {
      setBusy(null)
    }
  }

  const domains = Array.from(new Set(rules.map((rule) => rule.domain)))
  const fieldClass = "w-full rounded-md border border-surface-border bg-background px-3 py-2 text-sm text-text-primary placeholder:text-text-tertiary focus:border-emerald-500 focus:outline-none"

  return (
    <div className="flex flex-col gap-8">
      <section className="rounded-xl border border-surface-border bg-surface p-5 md:p-6">
        <div className="flex items-start gap-3">
          <Code2 className="mt-1 h-5 w-5 shrink-0 text-emerald-400" />
          <div>
            <h3 className="font-medium text-text-primary">Add a site rule</h3>
            <p className="mt-1 text-sm text-text-secondary">
              Write CSS declarations for one selector. Changes sync to the extension for this domain.
            </p>
          </div>
        </div>
        <form onSubmit={(event) => saveRule(event)} className="mt-5 grid gap-4 md:grid-cols-2">
          <label className="flex flex-col gap-1.5 text-xs text-text-secondary">
            Website
            <input name="domain" type="url" required placeholder="https://example.com" className={fieldClass} />
          </label>
          <label className="flex flex-col gap-1.5 text-xs text-text-secondary">
            CSS selector
            <input name="selector" required maxLength={512} placeholder="aside.sidebar" className={fieldClass} />
          </label>
          <label className="flex flex-col gap-1.5 text-xs text-text-secondary md:col-span-2">
            CSS declarations
            <textarea
              name="css"
              required
              maxLength={4000}
              rows={3}
              placeholder={"display: none !important;\nbackground-color: #111 !important;"}
              className={`${fieldClass} resize-y font-mono text-xs leading-relaxed`}
            />
          </label>
          <div className="flex flex-wrap items-center gap-3 md:col-span-2">
            <button
              type="submit"
              disabled={busy !== null}
              className="inline-flex items-center gap-2 rounded-md bg-emerald-500 px-4 py-2 text-sm font-medium text-black transition-colors hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {busy === "new" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
              Add rule
            </button>
            {message && <p role="status" className="text-xs text-text-secondary">{message}</p>}
          </div>
        </form>
      </section>

      {domains.length === 0 ? (
        <div className="rounded-xl border border-dashed border-surface-border px-6 py-12 text-center">
          <Code2 className="mx-auto h-6 w-6 text-text-tertiary" />
          <p className="mt-3 text-sm text-text-secondary">No custom CSS rules yet.</p>
          <p className="mt-1 text-xs text-text-tertiary">Add a rule above or create one from a transformation scan.</p>
        </div>
      ) : domains.map((domain) => {
        const domainRules = rules.filter((rule) => rule.domain === domain)
        const enabled = domainRules[0]?.enabled ?? false

        return (
          <section key={domain} className="overflow-hidden rounded-xl border border-surface-border bg-surface">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-surface-border px-5 py-4">
              <div>
                <h3 className="font-medium text-text-primary">{domain}</h3>
                <p className="mt-1 text-xs text-text-tertiary">{domainRules.length} custom rule{domainRules.length === 1 ? "" : "s"}</p>
              </div>
              <button
                type="button"
                disabled={busy !== null}
                onClick={() => toggleDomain(domain, !enabled)}
                className={`rounded-full border px-3 py-1.5 text-xs transition-colors disabled:opacity-50 ${
                  enabled
                    ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/15"
                    : "border-surface-border text-text-secondary hover:border-emerald-500/40"
                }`}
              >
                {busy === domain ? "Saving…" : enabled ? "Active · Pause site" : "Paused · Activate site"}
              </button>
            </div>

            <div className="divide-y divide-surface-border">
              {domainRules.map((rule) => (
                <div key={rule.id} className="grid gap-4 p-5 lg:grid-cols-[1fr_auto]">
                  <form onSubmit={(event) => saveRule(event, rule.id)} className="grid gap-3 md:grid-cols-2">
                    <input type="hidden" name="domain" value={rule.domain} />
                    <label className="flex flex-col gap-1.5 text-xs text-text-secondary">
                      Selector
                      <input name="selector" required maxLength={512} defaultValue={rule.selector} className={fieldClass} />
                    </label>
                    <label className="flex flex-col gap-1.5 text-xs text-text-secondary">
                      Declarations
                      <textarea name="css" required maxLength={4000} rows={2} defaultValue={rule.css} className={`${fieldClass} resize-y font-mono text-xs`} />
                    </label>
                    <button
                      type="submit"
                      disabled={busy !== null}
                      className="inline-flex items-center gap-2 justify-self-start rounded-md border border-surface-border px-3 py-2 text-xs text-text-secondary transition-colors hover:border-emerald-500/50 hover:text-emerald-300 disabled:opacity-50"
                    >
                      {busy === rule.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
                      Save changes
                    </button>
                  </form>
                  <button
                    type="button"
                    disabled={busy !== null}
                    onClick={() => deleteRule(rule.id)}
                    aria-label={`Delete rule for ${rule.selector}`}
                    className="inline-flex h-fit items-center gap-2 justify-self-start rounded-md border border-red-500/20 px-3 py-2 text-xs text-red-300 transition-colors hover:bg-red-500/10 disabled:opacity-50 lg:justify-self-end"
                  >
                    {busy === rule.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
                    Remove
                  </button>
                </div>
              ))}
            </div>
          </section>
        )
      })}

      <p className="text-xs leading-relaxed text-text-tertiary">
        Site-wide pause affects every saved transformation for that domain. Custom CSS is applied by the extension on that domain only.
      </p>
    </div>
  )
}

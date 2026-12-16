"use client"

import * as React from "react"
import { useSearchParams, useRouter } from "next/navigation"
import { Topbar } from "@/components/dashboard/topbar"
import { Loader2, Check, SkipForward, Wand2 } from "lucide-react"
import type { TransformOp } from "@shapeshift/shared-types"

interface ScannedComponent {
  id: string
  type: string
  selector: string
  contentSummary?: string
}

interface GeneratedOption {
  id: string
  label: string
  description: string
  op: TransformOp
}

function ConfigurePageContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const scanId = searchParams.get("scanId")
  const isMock = searchParams.get("mock") === "true"

  const [components, setComponents] = React.useState<ScannedComponent[]>([])
  const [optionsMap, setOptionsMap] = React.useState<Record<string, GeneratedOption[]>>({})
  const [selections, setSelections] = React.useState<Record<string, string | "skip">>({})
  const [loadingComponent, setLoadingComponent] = React.useState<string | null>(null)
  const [saving, setSaving] = React.useState(false)
  const [domain, setDomain] = React.useState("")

  React.useEffect(() => {
    if (!scanId) return

    if (isMock) {
      const mockComponents: ScannedComponent[] = [
        { id: "comp_1", type: "Header", selector: "header#main-header", contentSummary: "Logo + Navigation" },
        { id: "comp_2", type: "Navbar", selector: "nav.primary-nav", contentSummary: "Home, About, Contact, Blog" },
        { id: "comp_3", type: "SidebarLeft", selector: "aside.sidebar-left", contentSummary: "Filters, Categories" },
        { id: "comp_4", type: "Card", selector: "div.card-item", contentSummary: "Product Card" },
        { id: "comp_5", type: "Footer", selector: "footer#site-footer", contentSummary: "Links, Copyright" },
        { id: "comp_6", type: "ButtonPrimary", selector: "button.cta-primary", contentSummary: "Get Started" },
        { id: "comp_7", type: "Advertisement", selector: "div.ad-banner-top", contentSummary: "Sponsored Content" },
        { id: "comp_8", type: "Form", selector: "form#search-form", contentSummary: "Search Input + Submit" },
      ]
      setComponents(mockComponents)
      setDomain("example.com")
      return
    }

    fetch(`/api/scans/${scanId}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.components) {
          setComponents(data.components)
          setDomain(data.domain || "")
        }
      })
      .catch(console.error)
  }, [scanId, isMock])

  const generateOptions = async (component: ScannedComponent) => {
    if (optionsMap[component.id]) return
    setLoadingComponent(component.id)

    try {
      const res = await fetch("/api/transformations/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          componentType: component.type,
          selector: component.selector,
          htmlExcerpt: component.contentSummary,
        }),
      })

      if (!res.ok) throw new Error("Generation failed")

      const data = await res.json()
      setOptionsMap((prev) => ({ ...prev, [component.id]: data.options }))
    } catch (err) {
      console.error("Option generation failed:", err)
    } finally {
      setLoadingComponent(null)
    }
  }

  const selectOption = (componentId: string, optionId: string) => {
    setSelections((prev) => ({ ...prev, [componentId]: optionId }))
  }

  const skipComponent = (componentId: string) => {
    setSelections((prev) => ({ ...prev, [componentId]: "skip" }))
  }

  const allDecided = components.length > 0 && components.every((c) => selections[c.id])

  const handleApply = async () => {
    setSaving(true)
    try {
      const rules = components
        .filter((c) => selections[c.id] && selections[c.id] !== "skip")
        .map((c) => {
          const opts = optionsMap[c.id] || []
          const chosen = opts.find((o) => o.id === selections[c.id])
          return {
            componentSelector: c.selector,
            componentType: c.type,
            appliedOp: chosen?.op || { type: "restyle", selector: c.selector, params: {} },
          }
        })

      await fetch("/api/transformations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ domain, rules, enabled: true }),
      })

      router.push("/transformations")
    } catch (err) {
      console.error("Apply error:", err)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="flex flex-col">
      <Topbar title="Choose your changes" subtitle="Pick an option for each element" />

      {components.length === 0 ? (
        <div className="flex items-center justify-center h-64">
          <Loader2 className="w-6 h-6 text-emerald-500 animate-spin" />
          <span className="ml-3 font-mono text-sm text-text-secondary">Loading scanned components…</span>
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          {components.map((comp, idx) => {
            const options = optionsMap[comp.id]
            const selected = selections[comp.id]
            const isLoading = loadingComponent === comp.id

            return (
              <section
                key={comp.id}
                className="bg-surface border border-surface-border rounded overflow-hidden"
              >
                <div className="flex items-center justify-between px-6 py-4 border-b border-surface-border">
                  <div className="flex items-center gap-3">
                    <span className="w-7 h-7 flex items-center justify-center border border-surface-border font-mono text-[10px] text-text-tertiary bg-black">
                      {idx + 1}
                    </span>
                    <div>
                      <h3 className="text-sm font-semibold text-text-primary">{comp.type}</h3>
                      <p className="font-mono text-[10px] text-text-tertiary">{comp.selector}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {selected === "skip" && (
                      <span className="text-[10px] text-text-tertiary border border-surface-border px-2 py-0.5">Skipped</span>
                    )}
                    {selected && selected !== "skip" && (
                      <span className="text-[10px] text-emerald-500 border border-emerald-500/30 px-2 py-0.5 bg-emerald-500/5">Configured</span>
                    )}
                    <button
                      onClick={() => skipComponent(comp.id)}
                      className="text-xs text-text-secondary hover:text-text-primary flex items-center gap-1 px-2 py-1 border border-surface-border hover:border-text-secondary transition-colors"
                    >
                      <SkipForward className="w-3 h-3" /> Skip
                    </button>
                    {!options && (
                      <button
                        onClick={() => generateOptions(comp)}
                        disabled={isLoading}
                        className="text-xs text-emerald-500 hover:text-black hover:bg-emerald-500 flex items-center gap-1 px-2 py-1 border border-emerald-500 transition-colors disabled:opacity-50"
                      >
                        {isLoading ? (
                          <Loader2 className="w-3 h-3 animate-spin" />
                        ) : (
                          <Wand2 className="w-3 h-3" />
                        )}
                        Generate Options
                      </button>
                    )}
                  </div>
                </div>

                {options && (
                  <div className="p-4 max-h-[420px] overflow-y-auto">
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
                    {options.map((opt) => {
                      const isChosen = selected === opt.id
                      return (
                        <button
                          key={opt.id}
                          onClick={() => selectOption(comp.id, opt.id)}
                          className={`text-left p-3 border transition-all font-sans text-xs flex flex-col gap-1 rounded ${
                            isChosen
                              ? "border-emerald-500 bg-emerald-500/5 text-emerald-500"
                              : "border-surface-border bg-black hover:border-text-secondary text-text-secondary hover:text-text-primary"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className="font-bold text-xs truncate">{opt.label}</span>
                            {isChosen && <Check className="w-3 h-3 text-emerald-500 shrink-0" />}
                          </div>
                          <p className="text-[9px] text-text-tertiary line-clamp-2">{opt.description}</p>
                        </button>
                      )
                    })}
                    </div>
                  </div>
                )}
              </section>
            )
          })}

          <div className="sticky bottom-0 bg-black border-t border-surface-border py-4 flex items-center justify-between">
            <p className="font-mono text-xs text-text-secondary">
              {Object.keys(selections).length} / {components.length} components decided
            </p>
            <button
              onClick={handleApply}
              disabled={!allDecided || saving}
              className="bg-emerald-500 text-black text-sm font-semibold px-6 py-2 hover:bg-emerald-400 disabled:opacity-30 disabled:cursor-not-allowed flex items-center gap-2 transition-colors"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
              Confirm &amp; Apply Transformation
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default function ConfigurePage() {
  return (
    <React.Suspense fallback={
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-6 h-6 text-emerald-500 animate-spin" />
        <span className="ml-3 font-mono text-sm text-text-secondary">Loading editor...</span>
      </div>
    }>
      <ConfigurePageContent />
    </React.Suspense>
  )
}

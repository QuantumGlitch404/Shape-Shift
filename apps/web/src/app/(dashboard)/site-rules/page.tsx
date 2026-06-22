import { Topbar } from "@/components/dashboard/topbar"

export default function SiteRulesPage() {
  return (
    <div className="flex flex-col">
      <Topbar title="Site Rules" subtitle="MANUAL_OVERRIDES" />
      <div className="flex items-center justify-center h-64 border border-surface-border bg-surface rounded">
        <span className="font-mono text-sm text-text-secondary">Custom CSS rules editor coming soon in v1.1.</span>
      </div>
    </div>
  )
}

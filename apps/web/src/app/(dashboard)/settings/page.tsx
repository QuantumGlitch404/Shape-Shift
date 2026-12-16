"use client"

import * as React from "react"
import Link from "next/link"
import { Topbar } from "@/components/dashboard/topbar"
import { Key, Copy, Check, RefreshCw, Shield, Unplug } from "lucide-react"

export default function SettingsPage() {
  const [token, setToken] = React.useState<string | null>(null)
  const [copied, setCopied] = React.useState(false)
  const [generating, setGenerating] = React.useState(false)

  const generateToken = async () => {
    setGenerating(true)
    setCopied(false)
    try {
      const res = await fetch("/api/token", { method: "POST" })
      const data = await res.json()
      if (!res.ok) {
        alert(data.error || "Couldn't create a connection token. Please try again.")
        throw new Error("Token generation failed")
      }
      setToken(data.token)
    } catch (err) {
      console.error(err)
    } finally {
      setGenerating(false)
    }
  }

  const copyToken = () => {
    if (token) {
      navigator.clipboard.writeText(token)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  return (
    <div className="flex flex-col">
      <Topbar title="Settings" subtitle="Account and extension" />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Extension Connection Section */}
        <section className="bg-surface border border-surface-border rounded overflow-hidden">
          <div className="px-6 py-4 border-b border-surface-border flex items-center gap-3">
            <Key className="w-4 h-4 text-emerald-500" />
            <h3 className="text-sm font-semibold text-text-primary">Extension connection token</h3>
          </div>

          <div className="p-6 flex flex-col gap-4">
            <p className="text-sm text-text-secondary leading-relaxed">
              Generate a one-time API token to link your Chrome extension to this account.
              The token is shown <strong className="text-text-primary">only once</strong>. Copy it before closing this panel.
            </p>

            {token ? (
              <div className="flex flex-col gap-3">
                <div className="bg-black border border-emerald-500/30 p-3 font-mono text-xs text-emerald-500 break-all select-all">
                  {token}
                </div>
                <button
                  onClick={copyToken}
                  className="self-start flex items-center gap-2 text-sm px-3 py-1.5 border border-surface-border hover:border-emerald-500 text-text-secondary hover:text-emerald-500 transition-colors"
                >
                  {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  {copied ? "Copied!" : "Copy to clipboard"}
                </button>
              </div>
            ) : (
              <button
                onClick={generateToken}
                disabled={generating}
                className="self-start flex items-center gap-2 text-sm px-4 py-2 border border-emerald-500 text-emerald-500 hover:bg-emerald-500 hover:text-black transition-colors disabled:opacity-50"
              >
                {generating ? <RefreshCw className="w-3 h-3 animate-spin" /> : <Shield className="w-3 h-3" />}
                Generate New Token
              </button>
            )}

            <div className="border-t border-surface-border pt-4 mt-2">
              <h4 className="text-xs font-medium text-text-tertiary uppercase mb-2">Instructions</h4>
              <ol className="text-sm text-text-secondary leading-6 list-decimal list-inside">
                <li>Click &quot;Generate New Token&quot; above</li>
                <li>Copy the displayed token</li>
                <li>Open Chrome Extension popup → click &quot;Connect&quot;</li>
                <li>Paste the token and confirm</li>
              </ol>
            </div>
          </div>
        </section>

        {/* Account Section */}
        <section className="bg-surface border border-surface-border rounded overflow-hidden">
          <div className="px-6 py-4 border-b border-surface-border flex items-center gap-3">
            <Unplug className="w-4 h-4 text-emerald-500" />
            <h3 className="text-sm font-semibold text-text-primary">Account status</h3>
          </div>

          <div className="p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between py-3 border-b border-[#1a1a1a]">
              <span className="text-sm text-text-secondary">Current access</span>
              <span className="text-sm text-emerald-500 font-medium">Free preview</span>
            </div>
            <div className="flex items-center justify-between py-3 border-b border-[#1a1a1a]">
              <span className="text-sm text-text-secondary">Billing</span>
              <span className="text-sm text-text-tertiary">Not connected in this build</span>
            </div>

            <Link href="/pricing" className="self-start text-sm px-4 py-2 border border-surface-border text-text-secondary hover:border-emerald-500 hover:text-emerald-500 transition-colors mt-2">
              View pricing preview
            </Link>
          </div>
        </section>
      </div>
    </div>
  )
}

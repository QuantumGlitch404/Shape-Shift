"use client"

import { UserButton } from "@clerk/nextjs"

interface TopbarProps {
  title: string
  subtitle?: string
}

export function Topbar({ title, subtitle }: TopbarProps) {
  return (
    <header className="flex justify-between items-end mb-8 border-b border-surface-border pb-4">
      <div>
        <h2 className="text-xl font-bold tracking-tight text-text-primary uppercase font-mono">{title}</h2>
        {subtitle && (
          <p className="text-xs text-text-secondary mt-1">
            System status: <span className="text-emerald-500 font-mono">{subtitle}</span>
          </p>
        )}
      </div>
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2 border border-surface-border px-3 py-1 bg-surface rounded">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          <span className="font-mono text-xs text-text-secondary uppercase">Engine Active</span>
        </div>
        <UserButton 
          appearance={{
            elements: {
              avatarBox: "h-8 w-8 border border-surface-border"
            }
          }}
        />
      </div>
    </header>
  )
}

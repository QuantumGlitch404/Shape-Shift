"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { LayoutDashboard, Wand2, FileCode, BarChart2, Settings, BookOpen, LogOut, Plus, Terminal } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

export function Sidebar() {
  const pathname = usePathname()

  const links = [
    { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { name: "Transformations", href: "/transformations", icon: Wand2 },
    { name: "Site Rules", href: "/site-rules", icon: FileCode },
    { name: "Analytics", href: "/analytics", icon: BarChart2 },
    { name: "Settings", href: "/settings", icon: Settings },
  ]

  return (
    <nav className="bg-black border-r border-surface-border fixed left-0 top-0 h-full w-64 flex flex-col py-6 z-50">
      {/* Header */}
      <div className="px-6 mb-6">
        <div className="flex items-center gap-2 mb-1">
          <Terminal className="text-emerald-500 w-5 h-5" />
          <h1 className="font-bold text-sm uppercase tracking-widest text-text-primary">Terminal</h1>
        </div>
        <p className="font-mono text-xs text-text-tertiary">v1.0.0-stable</p>
      </div>

      {/* CTA */}
      <div className="px-6 mb-6">
        <Button className="w-full bg-emerald-500 text-black font-mono text-xs py-2 px-4 flex items-center justify-center gap-2 hover:bg-emerald-400 rounded-none transition-colors" asChild>
          <Link href="/transformations/new">
            <Plus className="w-4 h-4" />
            New Transformation
          </Link>
        </Button>
      </div>

      {/* Main Navigation */}
      <div className="flex-1 overflow-y-auto px-2">
        <ul className="flex flex-col gap-1 font-mono text-xs">
          {links.map((link) => {
            const Icon = link.icon
            const isActive = pathname === link.href
            return (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className={cn(
                    "flex items-center gap-3 px-4 py-3 border-l-2 transition-all",
                    isActive
                      ? "bg-transparent text-emerald-500 border-emerald-500"
                      : "text-text-secondary border-transparent hover:bg-surface-hover hover:text-text-primary"
                  )}
                >
                  <Icon className="w-4 h-4" />
                  {link.name}
                </Link>
              </li>
            )
          })}
        </ul>
      </div>

      {/* Footer Navigation */}
      <div className="mt-auto px-2">
        <ul className="flex flex-col gap-1 font-mono text-xs pt-6 border-t border-surface-border">
          <li>
            <Link
              href="/docs"
              className="flex items-center gap-3 text-text-secondary px-4 py-3 hover:text-text-primary transition-all"
            >
              <BookOpen className="w-4 h-4" />
              Docs
            </Link>
          </li>
          <li>
            <button
              onClick={() => {
                // Logout logic
              }}
              className="w-full flex items-center gap-3 text-text-secondary px-4 py-3 hover:text-red-500 transition-all text-left"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </li>
        </ul>
      </div>
    </nav>
  )
}

"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { LayoutDashboard, Wand2, FileCode, BarChart2, Settings, BookOpen, Home, LogOut, Plus } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { SignOutButton } from "@clerk/nextjs"
import { BrandLockup } from "@/components/layout/BrandLockup"
import { isDemoMode } from "@/lib/demo-mode"

export function Sidebar() {
  const pathname = usePathname()
  const demoMode = isDemoMode()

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
        <BrandLockup />
      </div>

      {/* CTA */}
      <div className="px-6 mb-6">
        <Button className="w-full bg-emerald-500 text-black font-sans text-sm font-medium py-2 px-4 flex items-center justify-center gap-2 hover:bg-emerald-400 rounded-none transition-colors" asChild>
          <Link href="/transformations/new">
            <Plus className="w-4 h-4" />
            Change a site
          </Link>
        </Button>
      </div>

      {/* Main Navigation */}
      <div className="flex-1 overflow-y-auto px-2">
        <ul className="flex flex-col gap-1 font-sans text-sm">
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
        <ul className="flex flex-col gap-1 font-sans text-sm pt-6 border-t border-surface-border">
          <li>
            <Link
              href="/#home"
              className="flex items-center gap-3 text-text-secondary px-4 py-3 hover:text-emerald-400 transition-all"
            >
              <Home className="w-4 h-4" />
              Home
            </Link>
          </li>
          <li>
            <Link
              href="/docs"
              className="flex items-center gap-3 text-text-secondary px-4 py-3 hover:text-text-primary transition-all"
            >
              <BookOpen className="w-4 h-4" />
              Docs
            </Link>
          </li>
          {!demoMode && (
            <li>
              <SignOutButton redirectUrl="/">
                <button
                  type="button"
                  className="w-full flex items-center gap-3 text-text-secondary px-4 py-3 hover:text-red-500 transition-all text-left"
                >
                  <LogOut className="w-4 h-4" />
                  Sign out
                </button>
              </SignOutButton>
            </li>
          )}
        </ul>
      </div>
    </nav>
  )
}

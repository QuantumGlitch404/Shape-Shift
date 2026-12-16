import Link from "next/link"
import { Button } from "@/components/ui/button"
import { UserButton } from "@clerk/nextjs"
import { auth } from "@clerk/nextjs/server"
import { clerkAppearance } from "@/lib/clerk-appearance"
import { BrandLockup } from "@/components/layout/BrandLockup"
import { isDemoMode } from "@/lib/demo-mode"

export async function Navbar() {
  const demoMode = isDemoMode()
  const authObj = demoMode ? null : await auth()
  const userId = authObj?.userId

  return (
    <header className="fixed top-0 w-full z-50 bg-background/80 backdrop-blur-md border-b border-surface-border">
      <div className="flex justify-between items-center w-full px-4 md:px-8 py-4 max-w-7xl mx-auto">
        <BrandLockup />
        <nav className="hidden md:flex items-center gap-8">
          <Link className="text-text-secondary text-sm hover:text-emerald-400 transition-colors duration-200" href="/#platform">Platform</Link>
          <Link className="text-text-secondary text-sm hover:text-emerald-400 transition-colors duration-200" href="/pricing">Pricing</Link>
          <Link className="text-text-secondary text-sm hover:text-emerald-400 transition-colors duration-200" href="/gallery">Gallery</Link>
          <Link className="text-text-secondary text-sm hover:text-emerald-400 transition-colors duration-200" href="/docs">Docs</Link>
        </nav>
        <div className="flex gap-4 items-center">
          {demoMode ? (
            <Button variant="primary" size="sm" asChild>
              <Link href="/dashboard">Open local demo</Link>
            </Button>
          ) : !userId ? (
            <>
              <Button variant="outline" size="sm" asChild>
                <Link href="/sign-in">Sign In</Link>
              </Button>
              <Button variant="primary" size="sm" className="hidden sm:flex" asChild>
                <Link href="/sign-up">Get Started</Link>
              </Button>
            </>
          ) : (
            <>
              <Button variant="outline" size="sm" asChild>
                <Link href="/dashboard" target="_blank" rel="noopener noreferrer">
                  Dashboard
                </Link>
              </Button>
              <UserButton
                appearance={clerkAppearance}
                userProfileProps={{ appearance: clerkAppearance }}
              />
            </>
          )}
        </div>
      </div>
    </header>
  )
}

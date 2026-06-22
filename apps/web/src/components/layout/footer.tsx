import Link from "next/link"

export function Footer() {
  return (
    <footer className="border-t border-surface-border bg-background py-12 mt-auto">
      <div className="max-w-7xl mx-auto px-4 md:px-8 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="flex flex-col gap-4">
          <Link href="/" className="font-bold text-xl tracking-tighter text-emerald-500">
            SHAPESHIFT
          </Link>
          <p className="text-sm text-text-secondary">
            Real-time interface transformation engine. The internet, your way.
          </p>
        </div>
        <div className="flex flex-col gap-2">
          <h3 className="font-semibold text-text-primary mb-2">Product</h3>
          <Link href="/#platform" className="text-sm text-text-secondary hover:text-emerald-400">Platform</Link>
          <Link href="/pricing" className="text-sm text-text-secondary hover:text-emerald-400">Pricing</Link>
          <Link href="/gallery" className="text-sm text-text-secondary hover:text-emerald-400">Gallery</Link>
        </div>
        <div className="flex flex-col gap-2">
          <h3 className="font-semibold text-text-primary mb-2">Resources</h3>
          <Link href="/docs" className="text-sm text-text-secondary hover:text-emerald-400">Documentation</Link>
          <Link href="/api" className="text-sm text-text-secondary hover:text-emerald-400">API Reference</Link>
        </div>
        <div className="flex flex-col gap-2">
          <h3 className="font-semibold text-text-primary mb-2">Company</h3>
          <Link href="/about" className="text-sm text-text-secondary hover:text-emerald-400">About</Link>
          <Link href="/contact" className="text-sm text-text-secondary hover:text-emerald-400">Contact</Link>
          <Link href="/privacy" className="text-sm text-text-secondary hover:text-emerald-400">Privacy Policy</Link>
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-4 md:px-8 mt-12 pt-8 border-t border-surface-border flex flex-col md:flex-row justify-between items-center">
        <p className="text-xs text-text-tertiary">
          © {new Date().getFullYear()} Shapeshift. All rights reserved.
        </p>
      </div>
    </footer>
  )
}

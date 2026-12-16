import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { BrandLockup } from "@/components/layout/BrandLockup";

const linkClass =
  "text-sm text-text-secondary transition-colors hover:text-emerald-400";

export function Footer() {
  return (
    <footer className="mt-auto overflow-hidden border-t border-surface-border bg-background pt-10 md:pt-12">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 md:grid-cols-4 md:px-8">
        <div className="flex flex-col gap-4">
          <BrandLockup className="self-start" />
          <p className="max-w-xs text-sm leading-relaxed text-text-secondary">
            Make the pages you visit feel a little more like your own.
          </p>
        </div>
        <div className="flex flex-col gap-2">
          <h2 className="mb-2 font-semibold text-text-primary">Product</h2>
          <Link href="/#platform" className={linkClass}>Platform</Link>
          <Link href="/pricing" className={linkClass}>Pricing</Link>
          <Link href="/gallery" className={linkClass}>Gallery</Link>
        </div>
        <div className="flex flex-col gap-2">
          <h2 className="mb-2 font-semibold text-text-primary">Resources</h2>
          <Link href="/docs" className={linkClass}>Documentation</Link>
          <Link href="/api" className={linkClass}>API reference</Link>
        </div>
        <div className="flex flex-col gap-2">
          <h2 className="mb-2 font-semibold text-text-primary">Company</h2>
          <Link href="/about" className={linkClass}>About</Link>
          <Link href="/contact" className={linkClass}>Contact</Link>
          <Link href="/privacy" className={linkClass}>Privacy policy</Link>
        </div>
      </div>

      <div className="mx-auto mt-10 flex max-w-7xl flex-col items-center justify-between border-t border-surface-border px-4 pt-5 text-xs text-text-tertiary md:mt-12 md:flex-row md:px-8">
        <p>© {new Date().getFullYear()} Shape Shift. All rights reserved.</p>
        <p className="mt-2 md:mt-0">Your web, your rules.</p>
      </div>

      <div className="footer-bleed" role="group" aria-label="Shape Shift and its maker">
        <Link
          href="/#home"
          scroll
          className="footer-bleed__wordmark"
          aria-label="Shape Shift home"
        >
          <span>Shape</span>
          <span>Shift</span>
        </Link>
        <a
          href="https://github.com/QuantumGlitch404"
          target="_blank"
          rel="noreferrer"
          className="footer-bleed__credit"
          aria-label="Cooked By QuantumGlitch404 on GitHub"
        >
          <span>Cooked By</span>
          <strong>QuantumGlitch404</strong>
          <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
        </a>
      </div>
    </footer>
  );
}

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Check } from "lucide-react"

export default function PricingPage() {
  return (
    <div className="flex flex-col items-center">
      <section className="w-full max-w-7xl mx-auto px-4 md:px-8 py-24 md:py-32 flex flex-col items-center text-center border-b border-surface-border mb-24">
        <p className="font-mono text-xs uppercase tracking-[0.18em] text-emerald-400 mb-5">While we build</p>
        <h1 className="font-display text-4xl md:text-6xl text-text-primary mb-6">
          Start simple. Keep control.
        </h1>
        <p className="text-lg text-text-secondary max-w-2xl">
          You can try the current preview for free. There’s no checkout or paid plan yet, and we’ll be clear here when that changes.
        </p>
      </section>

      <section className="w-full max-w-7xl mx-auto px-4 md:px-8 mb-32">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          {/* Free Tier */}
          <div className="bg-surface border border-surface-border p-8 rounded-xl flex flex-col">
            <h3 className="text-xl font-bold text-text-primary mb-2">Preview</h3>
            <p className="text-sm text-text-secondary mb-6">Everything currently available in the dashboard and extension.</p>
            <div className="mb-6 flex items-baseline gap-2">
              <span className="text-3xl font-bold text-text-primary">Free</span>
              <span className="text-text-secondary text-sm">/ preview</span>
            </div>
            <ul className="flex flex-col gap-3 mb-8 flex-1">
              <li className="flex items-center gap-3 text-sm text-text-secondary">
                <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                Save and manage rules for your sites
              </li>
              <li className="flex items-center gap-3 text-sm text-text-secondary">
                <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                Try built-in style suggestions
              </li>
              <li className="flex items-center gap-3 text-sm text-text-secondary">
                <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                Sync rules with the extension
              </li>
            </ul>
            <Button variant="outline" className="w-full" asChild>
              <Link href="/sign-up">Try the preview</Link>
            </Button>
          </div>

          {/* Pro Tier */}
          <div className="bg-[#0A0A0A] border-2 border-emerald-500 p-8 rounded-xl flex flex-col relative">
            <div className="absolute top-0 right-8 -translate-y-1/2 bg-[#17211A] border border-emerald-500/30 text-emerald-300 text-[10px] font-mono px-3 py-1 rounded-full uppercase tracking-wider">
              Not available yet
            </div>
            <h3 className="text-xl font-bold text-text-primary mb-2">Professional</h3>
            <p className="text-sm text-text-secondary mb-6">We’re still working out what a paid plan would include.</p>
            <div className="mb-6 flex items-baseline gap-2">
              <span className="text-3xl font-bold text-text-primary">Planned</span>
            </div>
            <ul className="flex flex-col gap-3 mb-8 flex-1">
              <li className="flex items-center gap-3 text-sm text-text-secondary">
                <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                Expanded rule management
              </li>
              <li className="flex items-center gap-3 text-sm text-text-secondary">
                <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                More saved presets
              </li>
              <li className="flex items-center gap-3 text-sm text-text-secondary">
                <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                Rule health insights
              </li>
              <li className="flex items-center gap-3 text-sm text-text-secondary">
                <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                Advanced site rules
              </li>
            </ul>
            <Button variant="primary" className="w-full" asChild>
              <Link href="/contact">Share your thoughts</Link>
            </Button>
          </div>

          {/* Team Tier */}
          <div className="bg-surface border border-surface-border p-8 rounded-xl flex flex-col">
            <h3 className="text-xl font-bold text-text-primary mb-2">Team</h3>
            <p className="text-sm text-text-secondary mb-6">Team accounts are an idea, not a feature you can use today.</p>
            <div className="mb-6 flex items-baseline gap-2">
              <span className="text-3xl font-bold text-text-primary">Planned</span>
            </div>
            <ul className="flex flex-col gap-3 mb-8 flex-1">
              <li className="flex items-center gap-3 text-sm text-text-secondary">
                <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                Shared rule collections
              </li>
              <li className="flex items-center gap-3 text-sm text-text-secondary">
                <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                Team review workflows
              </li>
              <li className="flex items-center gap-3 text-sm text-text-secondary">
                <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                Account management
              </li>
              <li className="flex items-center gap-3 text-sm text-text-secondary">
                <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                Support options
              </li>
            </ul>
            <Button variant="outline" className="w-full" asChild>
              <Link href="/contact">Tell us what you need</Link>
            </Button>
          </div>

        </div>
      </section>
    </div>
  )
}

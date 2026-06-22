import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Check } from "lucide-react"

export default function PricingPage() {
  return (
    <div className="flex flex-col items-center">
      <section className="w-full max-w-7xl mx-auto px-4 md:px-8 py-24 md:py-32 flex flex-col items-center text-center border-b border-surface-border mb-24">
        <h1 className="text-4xl md:text-5xl font-bold tracking-tighter text-text-primary mb-6">
          Transparent, Developer-first Pricing.
        </h1>
        <p className="text-lg text-text-secondary max-w-2xl">
          Scale your interface transformations without arbitrary limits. Choose the tier that matches your workflow.
        </p>
      </section>

      <section className="w-full max-w-7xl mx-auto px-4 md:px-8 mb-32">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          {/* Free Tier */}
          <div className="bg-surface border border-surface-border p-8 rounded-xl flex flex-col">
            <h3 className="text-xl font-bold text-text-primary mb-2">Hobby</h3>
            <p className="text-sm text-text-secondary mb-6">For personal experimentation and minimal usage.</p>
            <div className="mb-6 flex items-baseline gap-2">
              <span className="text-4xl font-bold text-text-primary">$0</span>
              <span className="text-text-secondary text-sm">/ forever</span>
            </div>
            <ul className="flex flex-col gap-3 mb-8 flex-1">
              <li className="flex items-center gap-3 text-sm text-text-secondary">
                <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                3 Active Transformations
              </li>
              <li className="flex items-center gap-3 text-sm text-text-secondary">
                <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                Standard AI Option Generation (10-20 ops)
              </li>
              <li className="flex items-center gap-3 text-sm text-text-secondary">
                <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                Local Disk Persistence
              </li>
            </ul>
            <Button variant="outline" className="w-full" asChild>
              <Link href="/sign-up">Start Free</Link>
            </Button>
          </div>

          {/* Pro Tier */}
          <div className="bg-[#0A0A0A] border-2 border-emerald-500 p-8 rounded-xl flex flex-col relative">
            <div className="absolute top-0 right-8 -translate-y-1/2 bg-emerald-500 text-black text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
              Most Popular
            </div>
            <h3 className="text-xl font-bold text-text-primary mb-2">Professional</h3>
            <p className="text-sm text-text-secondary mb-6">For power users who heavily modify their daily workflow.</p>
            <div className="mb-6 flex items-baseline gap-2">
              <span className="text-4xl font-bold text-text-primary">$15</span>
              <span className="text-text-secondary text-sm">/ month</span>
            </div>
            <ul className="flex flex-col gap-3 mb-8 flex-1">
              <li className="flex items-center gap-3 text-sm text-text-secondary">
                <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                50 Active Transformations
              </li>
              <li className="flex items-center gap-3 text-sm text-text-secondary">
                <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                Priority Option Generation
              </li>
              <li className="flex items-center gap-3 text-sm text-text-secondary">
                <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                Proactive Staleness Detection (24hr audits)
              </li>
              <li className="flex items-center gap-3 text-sm text-text-secondary">
                <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                Advanced Site Rules & CSS Injection
              </li>
            </ul>
            <Button variant="primary" className="w-full" asChild>
              <Link href="/sign-up">Upgrade to Pro</Link>
            </Button>
          </div>

          {/* Team Tier */}
          <div className="bg-surface border border-surface-border p-8 rounded-xl flex flex-col">
            <h3 className="text-xl font-bold text-text-primary mb-2">Team</h3>
            <p className="text-sm text-text-secondary mb-6">For organizations enforcing universal design systems.</p>
            <div className="mb-6 flex items-baseline gap-2">
              <span className="text-4xl font-bold text-text-primary">$49</span>
              <span className="text-text-secondary text-sm">/ user / month</span>
            </div>
            <ul className="flex flex-col gap-3 mb-8 flex-1">
              <li className="flex items-center gap-3 text-sm text-text-secondary">
                <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                Unlimited Active Transformations
              </li>
              <li className="flex items-center gap-3 text-sm text-text-secondary">
                <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                Shared Preset Gallery
              </li>
              <li className="flex items-center gap-3 text-sm text-text-secondary">
                <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                SSO & Advanced Role Management
              </li>
              <li className="flex items-center gap-3 text-sm text-text-secondary">
                <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                Dedicated Account Manager
              </li>
            </ul>
            <Button variant="outline" className="w-full" asChild>
              <Link href="/contact">Contact Sales</Link>
            </Button>
          </div>

        </div>
      </section>
    </div>
  )
}

import Link from "next/link"
import { ArrowDownRight, ArrowUpRight, Puzzle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { VisualDemo } from "@/components/marketing/visual-demo"

const steps = [
  {
    number: "01",
    title: "Pick a page",
    description: "Open the site you want to tidy up. Your changes stay scoped to that domain.",
  },
  {
    number: "02",
    title: "Choose an element",
    description: "Use the extension’s visual scanner to select the parts of the page you want to adjust.",
  },
  {
    number: "03",
    title: "Make it yours",
    description: "Choose a preset or write a small CSS rule, then save it to your account.",
  },
]

export default function HomePage() {
  return (
    <div className="flex flex-col items-center">
      <section id="home" className="w-full max-w-7xl mx-auto px-4 md:px-8 pt-20 pb-16 md:pt-28 md:pb-20 scroll-mt-24">
        <div className="max-w-4xl">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-emerald-400 mb-6">
            A browser that feels more like yours
          </p>
          <h1 className="font-display text-5xl md:text-7xl leading-[1.02] tracking-tight text-text-primary max-w-4xl">
            Your favourite sites,
            <span className="block text-emerald-400">a little more you.</span>
          </h1>
          <p className="mt-7 text-lg md:text-xl leading-relaxed text-text-secondary max-w-2xl">
            Tuck away distractions, make text easier to read, or give a page a little breathing room.
            Pick the changes. Keep the ones that help.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Button variant="primary" size="lg" className="gap-2" asChild>
              <Link href="/docs">
                <Puzzle className="w-4 h-4" />
                Get started
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            </Button>
            <Button variant="outline" size="lg" asChild>
              <Link href="/gallery">See a few ideas</Link>
            </Button>
          </div>
          <p className="mt-5 text-xs text-text-tertiary">
            For Chromium browsers · Your saved rules stay yours
          </p>
        </div>
      </section>

      <section className="w-full max-w-7xl mx-auto px-4 md:px-8 pb-24 md:pb-32" aria-label="Interface preview">
        <VisualDemo />
      </section>

      <section id="platform" className="w-full max-w-7xl mx-auto px-4 md:px-8 pb-24 md:pb-32 scroll-mt-24">
        <div className="grid lg:grid-cols-[0.8fr_1.2fr] gap-12 lg:gap-20">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-emerald-400 mb-4">Made to fit your habits</p>
            <h2 className="font-display text-4xl md:text-5xl text-text-primary leading-tight">
              A few thoughtful changes can make a page feel different.
            </h2>
            <p className="mt-5 text-text-secondary leading-relaxed">
              Choose the part that gets in your way, try a change, and save it if it works.
              Your rules are tied to your account and the site they belong to.
            </p>
            <Link href="/docs" className="inline-flex items-center gap-2 mt-7 text-sm text-emerald-400 hover:text-emerald-300">
              Read how it works <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="divide-y divide-surface-border border-y border-surface-border">
            {steps.map((step) => (
              <article key={step.number} className="grid grid-cols-[3.5rem_1fr] gap-4 py-6">
                <span className="font-mono text-sm text-emerald-400 pt-1">{step.number}</span>
                <div>
                  <h3 className="text-lg font-medium text-text-primary">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-text-secondary">{step.description}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="w-full border-y border-surface-border bg-surface/60">
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-12 md:py-16 flex flex-col md:flex-row gap-6 md:items-center md:justify-between">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-text-tertiary">Start whenever you’re ready</p>
              <h2 className="font-display text-3xl text-text-primary mt-2">Try it on a page you know well.</h2>
          </div>
          <Link href="/sign-up" className="inline-flex items-center gap-2 text-sm text-emerald-400 hover:text-emerald-300">
            Create an account <ArrowDownRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </div>
  )
}

import { ArrowUpRight, Mail } from "lucide-react"

export default function ContactPage() {
  return (
    <div className="w-full max-w-7xl mx-auto px-4 md:px-8 pt-20 pb-24 md:pt-28 md:pb-32">
      <p className="font-mono text-xs uppercase tracking-[0.18em] text-emerald-400 mb-5">Contact</p>
      <div className="max-w-3xl">
        <h1 className="font-display text-5xl md:text-6xl text-text-primary">Have a question or an idea?</h1>
        <p className="mt-5 text-lg leading-relaxed text-text-secondary">
          Tell us what went wrong, what you’d change, or what you’d like Shape Shift to do. A short email is a good place to start.
        </p>
        <a
          href="mailto:mmm045762s@gmail.com?subject=Shape%20Shift%20feedback"
          className="mt-8 inline-flex items-center gap-2 rounded-md border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300 transition-colors hover:bg-emerald-500/15"
        >
          <Mail className="h-4 w-4" />
          Email the project
          <ArrowUpRight className="h-4 w-4" />
        </a>
        <p className="mt-4 text-xs text-text-tertiary">Please leave out passwords, connection tokens, and private page content.</p>
      </div>
    </div>
  )
}

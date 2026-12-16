import Link from "next/link"
import { ArrowUpRight, Eye, SlidersHorizontal, WandSparkles } from "lucide-react"

const principles = [
  {
    icon: SlidersHorizontal,
    title: "You stay in charge",
    description: "Try a change, keep it if it helps, and remove it when you’re done.",
  },
  {
    icon: Eye,
    title: "Rules stay with their site",
    description: "Your saved changes belong to your account and only run on the site you set them up for.",
  },
  {
    icon: WandSparkles,
    title: "Suggestions are optional",
    description: "Start with a simple style change. Review every suggestion before you save it.",
  },
]

export default function AboutPage() {
  return (
    <div className="w-full max-w-7xl mx-auto px-4 md:px-8 pt-20 pb-24 md:pt-28 md:pb-32">
      <p className="font-mono text-xs uppercase tracking-[0.18em] text-emerald-400 mb-5">About Shape Shift</p>
      <div className="grid lg:grid-cols-[1fr_0.7fr] gap-12 lg:gap-24">
        <div>
          <h1 className="font-display text-5xl md:text-6xl leading-tight text-text-primary">
            Make the pages you use feel right.
          </h1>
          <p className="mt-6 text-lg leading-relaxed text-text-secondary max-w-2xl">
            Shape Shift is a small dashboard and browser extension for changing the parts of websites that get in your way.
            Hide a distracting panel, make an article easier to read, or write a CSS rule yourself.
          </p>
          <p className="mt-4 leading-relaxed text-text-secondary max-w-2xl">
            You choose a page, pick an element, and decide what to do with it. Shape Shift is still a work in progress;
            paid plans and some account features aren’t available yet.
          </p>
          <Link href="/docs" className="inline-flex items-center gap-2 mt-8 text-sm text-emerald-400 hover:text-emerald-300">
            See how it works <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="border-y border-surface-border divide-y divide-surface-border">
          {principles.map(({ icon: Icon, title, description }) => (
            <article key={title} className="py-6">
              <Icon className="h-5 w-5 text-emerald-400" />
              <h2 className="mt-4 text-base font-medium text-text-primary">{title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-text-secondary">{description}</p>
            </article>
          ))}
        </div>
      </div>
    </div>
  )
}

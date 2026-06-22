import { Topbar } from "@/components/dashboard/topbar"

export default function DocsPage() {
  return (
    <div className="flex flex-col items-center">
      <section className="w-full max-w-7xl mx-auto px-4 md:px-8 py-24 md:py-32 flex flex-col items-center text-center">
        <h1 className="text-4xl md:text-5xl font-bold tracking-tighter text-text-primary mb-6">
          Documentation
        </h1>
        <p className="text-lg text-text-secondary max-w-2xl mb-12">
          Learn how to build and apply custom interface transformations.
        </p>
        <div className="text-emerald-500 font-mono text-sm border border-surface-border p-8 rounded bg-surface">
          Documentation is being updated for v1.0. Check back soon!
        </div>
      </section>
    </div>
  )
}

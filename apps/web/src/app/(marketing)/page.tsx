import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Terminal, Puzzle } from "lucide-react"

export default function HomePage() {
  return (
    <div className="flex flex-col items-center">
      {/* Hero Section */}
      <section className="w-full max-w-7xl mx-auto px-4 md:px-8 py-24 md:py-32 flex flex-col items-center text-center">
        <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold tracking-tighter text-text-primary max-w-4xl mb-8 leading-tight">
          The Internet, <span className="text-emerald-500">Your Way.</span>
        </h1>
        <p className="text-lg md:text-xl text-text-secondary max-w-2xl mb-12">
          Transform any website interface in real-time with natural language. Override cluttered designs, enforce true dark mode, and regain absolute control over your digital environment.
        </p>
        <div className="flex flex-col sm:flex-row gap-4">
          <Button variant="primary" size="lg" className="font-mono text-sm gap-2" asChild>
            <Link href="/sign-up">
              <Puzzle className="w-4 h-4" />
              Add to Chrome
            </Link>
          </Button>
          <Button variant="outline" size="lg" className="font-mono text-sm" asChild>
            <Link href="/gallery">View Gallery</Link>
          </Button>
        </div>
      </section>

      {/* Demo Section */}
      <section className="w-full max-w-7xl mx-auto px-4 md:px-8 mb-32">
        <div className="relative bg-surface border border-surface-border p-4 rounded-xl overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-b from-transparent to-black/80 z-10 pointer-events-none" />
          
          <div className="w-full h-[400px] md:h-[600px] relative overflow-hidden bg-[#050505] rounded-lg border border-surface-border flex items-center justify-center">
             <div className="text-text-tertiary flex flex-col items-center gap-4">
                <span className="font-mono text-sm">&lt;Visual Demo Component /&gt;</span>
                <p className="text-sm max-w-md text-center">A split-screen comparison of a chaotic web interface transformed into a hyper-minimalist AMOLED dark mode layout.</p>
             </div>
          </div>

          {/* Floating Command Bar Overlay */}
          <div className="absolute bottom-12 left-1/2 -translate-x-1/2 z-20 w-full max-w-2xl px-4">
            <div className="bg-[#0A0A0A] border border-surface-border p-2 flex items-center gap-3 shadow-2xl rounded-md focus-within:border-emerald-500 transition-colors">
              <Terminal className="text-emerald-500 w-5 h-5 ml-2 shrink-0" />
              <input 
                className="w-full bg-transparent border-none text-text-primary font-mono text-sm focus:outline-none focus:ring-0 px-2 py-1 placeholder:text-text-secondary" 
                readOnly
                type="text" 
                value="Gmail: convert to AMOLED dark mode and hide sidebar"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Workflow Section */}
      <section id="platform" className="w-full max-w-7xl mx-auto px-4 md:px-8 mb-32">
        <h2 className="text-3xl font-bold tracking-tighter text-text-primary mb-12 border-b border-surface-border pb-4">Workflow Protocol</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Step 1 */}
          <div className="bg-surface border border-surface-border p-8 rounded-xl flex flex-col gap-4">
            <div className="w-12 h-12 flex items-center justify-center bg-[#111] text-emerald-500 rounded border border-surface-border mb-2">
              <span className="font-mono font-medium">01</span>
            </div>
            <h3 className="text-xl font-semibold text-text-primary">Install Extension</h3>
            <p className="text-text-secondary leading-relaxed">Deploy the lightweight Shapeshift engine directly to your chromium-based browser.</p>
          </div>
          {/* Step 2 */}
          <div className="bg-surface border border-surface-border p-8 rounded-xl flex flex-col gap-4">
            <div className="w-12 h-12 flex items-center justify-center bg-[#111] text-emerald-500 rounded border border-surface-border mb-2">
              <span className="font-mono font-medium">02</span>
            </div>
            <h3 className="text-xl font-semibold text-text-primary">Target Interface</h3>
            <p className="text-text-secondary leading-relaxed">Navigate to any web property that requires structural or aesthetic optimization.</p>
          </div>
          {/* Step 3 */}
          <div className="bg-surface border border-surface-border p-8 rounded-xl flex flex-col gap-4">
            <div className="w-12 h-12 flex items-center justify-center bg-[#111] text-emerald-500 rounded border border-surface-border mb-2">
              <span className="font-mono font-medium">03</span>
            </div>
            <h3 className="text-xl font-semibold text-text-primary">Execute Transformation</h3>
            <p className="text-text-secondary leading-relaxed">Select components and command Shapeshift to reconstruct the UI according to your logic.</p>
          </div>
        </div>
      </section>
    </div>
  )
}

import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import { Footer } from "@/components/layout/footer"
import { Navbar } from "@/components/layout/navbar"

const endpoints = [
  { method: "POST", path: "/api/token", auth: "Signed-in session", purpose: "Create or rotate the extension connection token." },
  { method: "POST", path: "/api/scans", auth: "Signed-in session", purpose: "Create a scan for a target URL." },
  { method: "GET", path: "/api/scans/:scanId", auth: "Session or extension token", purpose: "Read scan status, components, and selected IDs." },
  { method: "POST", path: "/api/scans/:scanId", auth: "Extension token", purpose: "Save components discovered by the extension." },
  { method: "POST", path: "/api/scans/:scanId/select", auth: "Extension token", purpose: "Report selected or deselected components." },
  { method: "POST", path: "/api/scans/:scanId/confirm", auth: "Session or extension token", purpose: "Confirm the current component selection." },
  { method: "GET", path: "/api/transformations", auth: "Signed-in session", purpose: "List transformations owned by the signed-in user." },
  { method: "POST", path: "/api/transformations", auth: "Signed-in session", purpose: "Save rules for a site domain." },
  { method: "POST", path: "/api/transformations/generate", auth: "Signed-in session", purpose: "Generate design suggestions for a selected component." },
  { method: "GET", path: "/api/transformations/client-sync?domain=…", auth: "Extension token", purpose: "Fetch the active rules for one domain." },
  { method: "GET · POST · PATCH · DELETE", path: "/api/site-rules", auth: "Signed-in session", purpose: "List, create, update, pause, or remove custom CSS rules." },
]

export default function ApiReferencePage() {
  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-background px-4 pb-20 pt-28 text-text-primary md:px-8">
        <div className="mx-auto max-w-6xl">
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-emerald-400">Developer reference</p>
          <h1 className="font-display mt-5 text-5xl">API, in plain terms.</h1>
          <p className="mt-5 max-w-2xl leading-relaxed text-text-secondary">
            These routes power the dashboard and its browser extension. They are an application API, not a
            versioned public service; use the authenticated dashboard or extension flow rather than exposing tokens.
          </p>

          <div className="mt-10 overflow-x-auto rounded-xl border border-surface-border">
            <table className="w-full min-w-[700px] border-collapse text-left text-sm">
              <thead className="bg-surface text-xs uppercase tracking-wider text-text-tertiary">
                <tr>
                  <th className="px-4 py-3 font-medium">Method</th>
                  <th className="px-4 py-3 font-medium">Endpoint</th>
                  <th className="px-4 py-3 font-medium">Authentication</th>
                  <th className="px-4 py-3 font-medium">Purpose</th>
                </tr>
              </thead>
              <tbody>
                {endpoints.map((endpoint) => (
                  <tr key={`${endpoint.method}-${endpoint.path}`} className="border-t border-surface-border">
                    <td className="px-4 py-4 font-mono text-xs text-emerald-400">{endpoint.method}</td>
                    <td className="px-4 py-4 font-mono text-xs text-text-primary">{endpoint.path}</td>
                    <td className="px-4 py-4 text-xs text-text-secondary">{endpoint.auth}</td>
                    <td className="px-4 py-4 text-xs text-text-secondary">{endpoint.purpose}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-8 rounded-xl border border-surface-border bg-surface p-5">
            <h2 className="text-base font-medium">Authentication notes</h2>
            <p className="mt-2 text-sm leading-relaxed text-text-secondary">
              Dashboard requests use your Clerk session. Extension requests use the connection token as a Bearer
              value; the extension hashes it locally and the server validates that hash. Keep the original token private.
            </p>
          </div>

          <Link href="/docs" className="mt-8 inline-flex items-center gap-2 text-sm text-emerald-400 hover:text-emerald-300">
            Read the setup guide <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </main>
      <Footer />
    </>
  )
}

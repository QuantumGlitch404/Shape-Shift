"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { Topbar } from "@/components/dashboard/topbar"
import { Terminal, Globe, Loader2, Info } from "lucide-react"

interface LogItem {
  time: string
  msg: string
  type: "info" | "success" | "warn" | "error"
}

interface ExtensionMessageResponse {
  success?: boolean
  error?: string
}

interface ChromeRuntimeBridge {
  lastError?: { message?: string }
  sendMessage(
    extensionId: string,
    message: { action: "START_SCAN"; scanId: string; url: string },
    callback: (response?: ExtensionMessageResponse) => void
  ): void
}

type WindowWithChrome = Window & { chrome?: { runtime?: ChromeRuntimeBridge } }

export default function NewTransformationPage() {
  const router = useRouter()
  const [url, setUrl] = React.useState("")
  const [extensionId, setExtensionId] = React.useState("")
  const [isScanning, setIsScanning] = React.useState(false)
  const [activeScanId, setActiveScanId] = React.useState<string | null>(null)
  const [selectedCount, setSelectedCount] = React.useState(0)
  const [logs, setLogs] = React.useState<LogItem[]>([
    { time: "16:42:01", msg: "Ready. Enter a website address to get started.", type: "info" },
  ])

  React.useEffect(() => {
    // Load cached extension ID from localStorage if exists
    const cached = localStorage.getItem("shapeshift_extension_id")
    if (cached) {
      setExtensionId(cached)
    }
  }, [])

  const addLog = React.useCallback(
    (msg: string, type: "info" | "success" | "warn" | "error" = "info") => {
      const time = new Date().toTimeString().split(" ")[0]
      setLogs((prev) => [...prev, { time, msg, type }])
    },
    [],
  )

  React.useEffect(() => {
    if (!activeScanId || !isScanning) return

    let cancelled = false
    let transitionStarted = false
    let completionLogged = false
    let previousSelectedCount = -1
    let timeout: number | undefined

    const checkProgress = async () => {
      try {
        const response = await fetch(`/api/scans/${activeScanId}`, {
          cache: "no-store",
        })
        if (!response.ok) throw new Error("Scan progress request failed")

        const scan = (await response.json()) as {
          status: string
          components?: unknown
          selectedIds?: unknown
        }
        if (cancelled) return

        const components = Array.isArray(scan.components) ? scan.components : []
        const selectedIds = Array.isArray(scan.selectedIds)
          ? scan.selectedIds.filter((id): id is string => typeof id === "string")
          : []

        setSelectedCount(selectedIds.length)
        if (previousSelectedCount !== selectedIds.length) {
          if (previousSelectedCount >= 0) {
            addLog(
              `${selectedIds.length} ${selectedIds.length === 1 ? "element" : "elements"} selected.`,
              "info",
            )
          }
          previousSelectedCount = selectedIds.length
        }

        if (scan.status === "COMPLETED" && !completionLogged) {
          addLog(`Found ${components.length} elements on the page.`, "success")
          completionLogged = true
        }

        if (scan.status === "CONFIRMED" && !transitionStarted) {
          transitionStarted = true
          addLog("Selection confirmed. Opening the rule editor.", "success")
          setIsScanning(false)
          router.push(`/transformations/configure?scanId=${activeScanId}`)
        }
      } catch {
        if (!cancelled) {
          addLog("Lost connection while checking scan progress. Try again.", "error")
          setIsScanning(false)
        }
      } finally {
        if (!cancelled) {
          timeout = window.setTimeout(() => void checkProgress(), 1500)
        }
      }
    }

    addLog("Scan progress will appear here.", "info")
    void checkProgress()

    return () => {
      cancelled = true
      if (timeout !== undefined) window.clearTimeout(timeout)
    }
  }, [activeScanId, addLog, isScanning, router])

  const handleScan = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!url.trim()) return

    if (!extensionId.trim()) {
      addLog("Enter your extension ID to start a scan.", "error")
      return
    }

    // Save extension ID to local storage
    localStorage.setItem("shapeshift_extension_id", extensionId)
    setIsScanning(true)
    addLog(`Starting a scan for ${url}.`, "info")

    try {
      // 1. Create scan session in Database
      const res = await fetch("/api/scans", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      })

      if (!res.ok) {
        throw new Error("Failed to initialize scan session.")
      }

      const scan = (await res.json()) as { id: string }
      setActiveScanId(scan.id)
      addLog("Scan started.", "success")

      // Send message to Chrome Extension via externally connectable
      const chromeRuntime = typeof window !== "undefined"
        ? (window as WindowWithChrome).chrome?.runtime
        : undefined
      if (chromeRuntime) {
        addLog("Connecting to the browser extension…", "info")
        
        chromeRuntime.sendMessage(
          extensionId,
          { action: "START_SCAN", scanId: scan.id, url },
          (response) => {
            if (chromeRuntime.lastError) {
              addLog("Couldn't reach the extension. Check that it's installed and enabled, then try again.", "error")
              setIsScanning(false)
              return
            }
            if (response && response.success) {
              addLog("Connected. Opening the website in another tab.", "success")
              addLog("Choose the parts you want to change, then click Confirm Selection at the bottom of the page.", "warn")
            } else {
              addLog(`The extension couldn't start: ${response?.error || "please try again"}`, "error")
              setIsScanning(false)
            }
          }
        )
      } else {
        setActiveScanId(null)
        addLog("The extension isn't available in this tab, so we're showing a demo scan instead.", "warn")
        // Simulated workflow for standard browser demo support (Path A / Visual flow)
        setTimeout(() => {
          addLog("Demo scan found 14 example elements.", "success")
          addLog("Selected the page header.", "info")
          setSelectedCount(1)
          setTimeout(() => {
            addLog("Selected a table row.", "info")
            setSelectedCount(2)
            setTimeout(() => {
              addLog("Demo selection complete. Review your choices to continue.", "success")
              setIsScanning(false)
              router.push(`/transformations/configure?scanId=${scan.id}&mock=true`)
            }, 3000)
          }, 2000)
        }, 3000)
      }

    } catch (err) {
      addLog(`The scan couldn't start: ${err instanceof Error ? err.message : String(err)}`, "error")
      setIsScanning(false)
    }
  }

  return (
    <div className="flex flex-col">
      <Topbar title="Scan a website" subtitle="Choose a page to get started" />

      <div data-scroll-reveal className="grid grid-cols-12 gap-8 items-start">
        {/* Input Panel */}
        <div className="col-span-12 lg:col-span-5 flex flex-col gap-6">
          <form onSubmit={handleScan} className="bg-surface border border-surface-border p-6 rounded flex flex-col gap-4">
            <h3 className="text-sm font-semibold text-text-primary">Target website</h3>

            <div className="flex flex-col gap-2">
              <label htmlFor="target-url" className="text-xs font-medium text-text-secondary">Website address</label>
              <input
                id="target-url"
                type="url"
                required
                placeholder="https://news.ycombinator.com"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                disabled={isScanning}
                className="w-full bg-black border border-surface-border text-sm text-text-primary px-3 py-2 focus:outline-none focus:border-emerald-500 rounded"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="extension-id" className="text-xs font-medium text-text-secondary flex justify-between">
                <span>Chrome Extension ID</span>
                <span className="text-[9px] text-text-tertiary lowercase font-normal">find in chrome://extensions</span>
              </label>
              <input
                id="extension-id"
                type="text"
                required
                placeholder="e.g. gpkchocgfkbobidmclhpdhlfmbdjkknb"
                value={extensionId}
                onChange={(e) => setExtensionId(e.target.value)}
                disabled={isScanning}
                className="w-full bg-black border border-surface-border text-sm text-text-primary px-3 py-2 focus:outline-none focus:border-emerald-500 rounded"
              />
            </div>

            <button
              type="submit"
              disabled={isScanning}
              className={`w-full h-10 border text-sm transition-all flex items-center justify-center gap-2 font-semibold ${
                isScanning 
                  ? "border-yellow-500 text-yellow-500 bg-[#16120c]" 
                  : "border-emerald-500 text-emerald-500 bg-[#0c160e] hover:bg-emerald-500 hover:text-black"
              }`}
            >
              {isScanning ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Waiting for your selection…
                </>
              ) : (
                <>
                  <Globe className="w-4 h-4" />
                  Start scan
                </>
              )}
            </button>
          </form>

          {/* Tips box */}
          <div className="border border-surface-border bg-surface p-4 rounded flex gap-3 items-start">
            <Info className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" />
            <div className="text-xs text-text-secondary leading-relaxed">
              <p className="font-semibold text-text-primary mb-1">How scanning works</p>
              <p>Shape Shift opens the site in another tab. Point to the parts you want to change, select them, then confirm to continue.</p>
            </div>
          </div>
        </div>

        {/* Console / Diagnostics Terminal */}
        <div className="col-span-12 lg:col-span-7 flex flex-col">
          <div className="bg-surface border border-surface-border rounded overflow-hidden flex flex-col h-[400px]">
            {/* Console Header */}
            <div className="bg-[#0D0D0D] border-b border-surface-border px-4 py-3 flex justify-between items-center">
              <div className="flex items-center gap-2">
                <Terminal className="w-4 h-4 text-emerald-500" />
                <span className="font-mono text-xs text-text-secondary uppercase">Scan progress</span>
              </div>
              <div className="flex items-center gap-4">
                <span className="font-mono text-[10px] text-text-tertiary">
                  Selected: <span className="text-emerald-500 font-semibold">{selectedCount}</span>
                </span>
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
              </div>
            </div>

            {/* Console Output */}
            <div className="flex-1 p-4 bg-black overflow-y-auto font-mono text-xs flex flex-col gap-2 scrollbar-thin">
              {logs.map((log, index) => (
                <div key={index} className="flex gap-2 items-start leading-5">
                  <span className="text-text-tertiary select-none">[{log.time}]</span>
                  <span
                    className={
                      log.type === "success"
                        ? "text-emerald-500"
                        : log.type === "warn"
                          ? "text-yellow-500"
                          : log.type === "error"
                            ? "text-red-500"
                            : "text-text-secondary"
                    }
                  >
                    {log.msg}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

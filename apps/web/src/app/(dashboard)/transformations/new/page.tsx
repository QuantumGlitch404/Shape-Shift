"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { Topbar } from "@/components/dashboard/topbar"
import { Terminal, Globe, ArrowRight, Loader2, Info } from "lucide-react"

interface LogItem {
  time: string
  msg: string
  type: "info" | "success" | "warn" | "error"
}

export default function NewTransformationPage() {
  const router = useRouter()
  const [url, setUrl] = React.useState("")
  const [extensionId, setExtensionId] = React.useState("")
  const [isScanning, setIsScanning] = React.useState(false)
  const [selectedCount, setSelectedCount] = React.useState(0)
  const [logs, setLogs] = React.useState<LogItem[]>([
    { time: "16:42:01", msg: "Engine idle. Ready for routing request.", type: "info" },
  ])

  React.useEffect(() => {
    // Load cached extension ID from localStorage if exists
    const cached = localStorage.getItem("shapeshift_extension_id")
    if (cached) {
      setExtensionId(cached)
    }
  }, [])

  const addLog = (msg: string, type: "info" | "success" | "warn" | "error" = "info") => {
    const time = new Date().toTimeString().split(" ")[0]
    setLogs((prev) => [...prev, { time, msg, type }])
  }

  const handleScan = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!url.trim()) return

    if (!extensionId.trim()) {
      addLog("Extension ID is required to communicate with Chrome Extension.", "error")
      return
    }

    // Save extension ID to local storage
    localStorage.setItem("shapeshift_extension_id", extensionId)
    setIsScanning(true)
    addLog(`Creating scan session for: ${url}`, "info")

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

      const scan = await res.json()
      addLog(`Scan session created in Database: ${scan.id}`, "success")

      // 2. Open SSE Realtime channel to receive updates
      const eventSource = new EventSource(`/api/scans/${scan.id}/realtime`)
      
      eventSource.addEventListener("open", () => {
        addLog("Realtime SSE sync channel established successfully.", "success")
      })

      eventSource.addEventListener("scan_complete", (event: any) => {
        const data = JSON.parse(event.data)
        addLog(`Extension finished scanning target DOM: ${data.components.length} elements detected.`, "success")
      })

      eventSource.addEventListener("component_selected", (event: any) => {
        const data = JSON.parse(event.data)
        addLog(`[Selected] Scanned component: ${data.component.type} (${data.component.selector.split(" > ").pop()})`, "info")
        setSelectedCount((prev) => prev + 1)
      })

      eventSource.addEventListener("component_deselected", (event: any) => {
        const data = JSON.parse(event.data)
        addLog(`[Deselected] Component removed: ${data.componentId}`, "info")
        setSelectedCount((prev) => Math.max(0, prev - 1))
      })

      // 3. Send message to Chrome Extension via externally connectable
      if (typeof window !== "undefined" && (window as any).chrome && (window as any).chrome.runtime) {
        addLog("Attempting handshake with browser extension...", "info")
        
        ;(window as any).chrome.runtime.sendMessage(
          extensionId,
          { action: "START_SCAN", scanId: scan.id, url },
          (response: any) => {
            if ((window as any).chrome.runtime.lastError) {
              addLog(`Handshake failed. Ensure the Extension is loaded with matching ID: ${extensionId}`, "error")
              eventSource.close()
              setIsScanning(false)
              return
            }
            if (response && response.success) {
              addLog("Extension accepted handshake! Opening target tab (Tab 2)...", "success")
              addLog("ACTION REQUIRED: Go to the new tab, click the components you want to change, and click Confirm Selection at the bottom.", "warn")
            } else {
              addLog(`Extension error: ${response?.error || "Unknown rejection"}`, "error")
              eventSource.close()
              setIsScanning(false)
            }
          }
        )
      } else {
        addLog("Handshake skipped: Running in browser outside extension environment. Simulated scan sequence starting...", "warn")
        // Simulated workflow for standard browser demo support (Path A / Visual flow)
        setTimeout(() => {
          addLog("Target site components mapped: 14 elements found.", "success")
          addLog("[Selected] Simulated component: Header (#header)", "info")
          setSelectedCount(1)
          setTimeout(() => {
            addLog("[Selected] Simulated component: TableRow (tr:nth-of-type(4))", "info")
            setSelectedCount(2)
            setTimeout(() => {
              addLog("Simulated selection complete. Click manual configure to proceed.", "success")
              setIsScanning(false)
              router.push(`/transformations/configure?scanId=${scan.id}&mock=true`)
            }, 3000)
          }, 2000)
        }, 3000)
      }

      eventSource.addEventListener("selection_confirmed", () => {
        addLog("Selection confirmed by extension! Navigating dashboard...", "success")
        setIsScanning(false)
        eventSource.close()
        router.push(`/transformations/configure?scanId=${scan.id}`)
      })

    } catch (err: any) {
      addLog(`Execution error: ${err.message}`, "error")
      setIsScanning(false)
    }
  }

  return (
    <div className="flex flex-col">
      <Topbar title="Initialize Scan Sequence" subtitle="NODE_PROBING" />

      <div className="grid grid-cols-12 gap-8 items-start">
        {/* Input Panel */}
        <div className="col-span-12 lg:col-span-5 flex flex-col gap-6">
          <form onSubmit={handleScan} className="bg-surface border border-surface-border p-6 rounded flex flex-col gap-4">
            <h3 className="font-mono text-sm font-bold uppercase text-text-primary">Target Probing</h3>

            <div className="flex flex-col gap-2">
              <label className="font-mono text-[10px] uppercase text-text-secondary">Target Domain URL</label>
              <input
                type="url"
                required
                placeholder="https://news.ycombinator.com"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                disabled={isScanning}
                className="w-full bg-black border border-surface-border text-sm text-text-primary px-3 py-2 focus:outline-none focus:border-emerald-500 font-mono rounded"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label className="font-mono text-[10px] uppercase text-text-secondary flex justify-between">
                <span>Chrome Extension ID</span>
                <span className="text-[9px] text-text-tertiary lowercase font-normal">find in chrome://extensions</span>
              </label>
              <input
                type="text"
                required
                placeholder="e.g. gpkchocgfkbobidmclhpdhlfmbdjkknb"
                value={extensionId}
                onChange={(e) => setExtensionId(e.target.value)}
                disabled={isScanning}
                className="w-full bg-black border border-surface-border text-sm text-text-primary px-3 py-2 focus:outline-none focus:border-emerald-500 font-mono rounded"
              />
            </div>

            <button
              type="submit"
              disabled={isScanning}
              className={`w-full h-10 border font-mono text-xs uppercase transition-all flex items-center justify-center gap-2 font-bold ${
                isScanning 
                  ? "border-yellow-500 text-yellow-500 bg-[#16120c]" 
                  : "border-emerald-500 text-emerald-500 bg-[#0c160e] hover:bg-emerald-500 hover:text-black"
              }`}
            >
              {isScanning ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  WAITING FOR SELECTION IN TAB 2...
                </>
              ) : (
                <>
                  <Globe className="w-4 h-4" />
                  engage scan sequence
                </>
              )}
            </button>
          </form>

          {/* Tips box */}
          <div className="border border-surface-border bg-surface p-4 rounded flex gap-3 items-start">
            <Info className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" />
            <div className="font-mono text-[10px] text-text-secondary leading-relaxed">
              <p className="font-bold text-text-primary uppercase mb-1">Three-Tab Choreography</p>
              <p>Scanning happens directly on the target website DOM. Shapeshift will open the target page in a separate tab so you can select components via a visual pointer overlay.</p>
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
                <span className="font-mono text-xs text-text-secondary uppercase">Scanning Diagnostics Console</span>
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

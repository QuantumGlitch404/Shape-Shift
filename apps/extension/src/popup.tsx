import * as React from "react"
import { createRoot } from "react-dom/client"
import { ShieldAlert, ShieldCheck, Play, Square, Link2, ExternalLink } from "lucide-react"

function Popup() {
  const [token, setToken] = React.useState("")
  const [tokenHash, setTokenHash] = React.useState<string | null>(null)
  const [currentDomain, setCurrentDomain] = React.useState("")
  const [isEnabled, setIsEnabled] = React.useState(false)
  const [transformCount, setTransformCount] = React.useState(0)
  const [connectionMessage, setConnectionMessage] = React.useState<{ text: string; error?: boolean } | null>(null)

  React.useEffect(() => {
    // Read connection token from storage
    if (typeof chrome !== "undefined" && chrome.storage) {
      chrome.storage.local.get(["tokenHash", "activeRules"], (result) => {
        if (result.tokenHash) {
          setTokenHash(result.tokenHash)
        }
      })

      // Get current active tab domain
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        if (tabs[0]?.url) {
          try {
            const url = new URL(tabs[0].url)
            setCurrentDomain(url.hostname)
            
            // Check if there are active transformations for this domain
            chrome.storage.local.get(["transformations"], (result) => {
              const list = result.transformations || {}
              const siteRules = list[url.hostname]
              if (siteRules) {
                setIsEnabled(siteRules.enabled)
                setTransformCount(siteRules.rules?.length || 0)
              }
            })
          } catch (e) {
            console.error(e)
          }
        }
      })
    } else {
      // Mock data for local testing/development outside extension context
      setTokenHash("mock-token-hash")
      setCurrentDomain("mail.google.com")
      setIsEnabled(true)
      setTransformCount(3)
    }
  }, [])

  const handleConnect = async () => {
    if (!token.trim()) {
      setConnectionMessage({ text: "Enter your connection token to continue.", error: true })
      return
    }

    try {
      const trimmedToken = token.trim()
      const encoder = new TextEncoder()
      const data = encoder.encode(trimmedToken)
      const hashBuffer = await crypto.subtle.digest("SHA-256", data)
      const hashArray = Array.from(new Uint8Array(hashBuffer))
      const hashHex = hashArray.map(b => b.toString(16).padStart(2, "0")).join("")

      if (typeof chrome !== "undefined" && chrome.storage) {
        chrome.storage.local.set({ tokenHash: hashHex }, () => {
          if (chrome.runtime.lastError) {
            setConnectionMessage({ text: "Could not save the connection. Please try again.", error: true })
            return
          }
          setTokenHash(hashHex)
          setToken("")
          setConnectionMessage({ text: "Connected. Your saved rules will sync when a page opens." })
        })
      } else {
        setTokenHash(hashHex)
        setToken("")
        setConnectionMessage({ text: "Preview connection enabled." })
      }
    } catch (err) {
      console.error("Token hashing failed:", err)
      setConnectionMessage({ text: "Could not create a secure connection. Please try again.", error: true })
    }
  }

  const handleDisconnect = () => {
    if (typeof chrome !== "undefined" && chrome.storage) {
      chrome.storage.local.remove(["tokenHash"], () => {
        if (chrome.runtime.lastError) {
          setConnectionMessage({ text: "Could not revoke the connection. Please try again.", error: true })
          return
        }
        setTokenHash(null)
        setConnectionMessage({ text: "Connection revoked." })
      })
    } else {
      setTokenHash(null)
      setConnectionMessage({ text: "Preview connection revoked." })
    }
  }

  const toggleEngine = () => {
    const nextState = !isEnabled
    setIsEnabled(nextState)

    if (typeof chrome !== "undefined" && chrome.storage) {
      chrome.storage.local.get(["transformations"], (result) => {
        const list = result.transformations || {}
        if (list[currentDomain]) {
          list[currentDomain].enabled = nextState
          chrome.storage.local.set({ transformations: list }, () => {
            // Send message to content script to reload or re-apply
            chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
              if (tabs[0]?.id) {
                chrome.tabs.sendMessage(tabs[0].id, { 
                  action: "TOGGLE_ENGINE", 
                  domain: currentDomain, 
                  enabled: nextState 
                })
              }
            })
          })
        }
      })
    }
  }

  return (
    <div className="popup-shell flex flex-col w-[400px] min-h-[500px] bg-background text-text-primary overflow-hidden border border-surface-border">
      {/* Header */}
      <div className="popup-header flex justify-between items-center px-6 py-5 border-b border-surface-border bg-gradient-to-r from-[#101411] to-background">
        <div className="group flex items-center gap-2">
          <div className="extension-brand-mark" aria-hidden="true">
            <svg viewBox="0 0 64 64" fill="none">
              <rect x="3" y="3" width="58" height="58" rx="17" fill="#101411" stroke="#344039" />
              <path d="M15 23h32l-7-7m7 7-7 7M49 41H17l7 7m-7-7 7-7" />
            </svg>
          </div>
          <h1 className="extension-wordmark font-sans text-sm font-bold tracking-[0.12em] text-white uppercase">Shape Shift</h1>
        </div>
        <div className="flex items-center gap-2 px-2.5 py-1 border border-surface-border bg-background text-emerald-500 text-[10px] uppercase font-mono rounded-full shadow-[0_0_10px_rgba(16,185,129,0.1)]">
          <span className={`w-1.5 h-1.5 rounded-full ${tokenHash ? "bg-emerald-500 animate-pulse shadow-[0_0_5px_#10b981]" : "bg-text-tertiary"}`}></span>
          <span>{tokenHash ? "Linked" : "Not linked"}</span>
        </div>
      </div>

      <div className="p-6 flex flex-col flex-1 relative z-10">
        {/* Subtle background glow */}
        <div className="popup-ambient absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-emerald-500/5 rounded-full blur-[80px] -z-10 pointer-events-none"></div>

        {!tokenHash ? (
          /* Unconnected State */
          <div className="popup-panel flex flex-col gap-6 mt-4">
            <div className="popup-card border border-yellow-500/20 rounded-lg p-5 bg-yellow-500/5 flex gap-4 items-start backdrop-blur-sm">
              <ShieldAlert className="w-5 h-5 text-yellow-500 shrink-0 mt-0.5" />
              <div>
                  <h3 className="text-sm font-bold text-white mb-1.5">Connect your account</h3>
                  <p className="text-xs text-text-secondary leading-relaxed">Paste the connection token from your dashboard to sync your saved rules to this browser.</p>
              </div>
            </div>
            <div className="flex flex-col gap-2 mt-2">
              <label htmlFor="connection-token" className="font-mono text-[10px] text-text-secondary uppercase tracking-wider">Connection token</label>
              <input
                id="connection-token"
                type="password"
                placeholder="Paste your connection token"
                value={token}
                onChange={(e) => setToken(e.target.value)}
                autoComplete="off"
                className="w-full bg-[#0C100E] border border-[#344039] rounded-md px-4 py-3 text-sm text-white focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/50 font-mono transition-all"
              />
            </div>
            <button
              type="button"
              onClick={handleConnect}
              className="popup-interactive w-full bg-emerald-500 text-black font-mono text-xs py-3 px-4 rounded-md flex items-center justify-center gap-2 hover:bg-emerald-400 font-bold transition-all shadow-[0_0_15px_rgba(16,185,129,0.2)] hover:shadow-[0_0_20px_rgba(16,185,129,0.4)] hover:-translate-y-0.5"
            >
              <Link2 className="w-4 h-4" />
              Connect extension
            </button>
          </div>
        ) : (
        /* Connected State */
          <div className="popup-panel flex flex-col gap-6 flex-1 mt-2">
            {/* Node Status Card */}
            <div className="popup-card border border-surface-border rounded-lg p-5 bg-gradient-to-b from-surface to-background flex flex-col gap-5 shadow-lg backdrop-blur-md relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-emerald-500/50 to-transparent"></div>
              
              <div className="flex justify-between items-start">
                <div>
                  <p className="font-mono text-[10px] text-emerald-500/80 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                    This site
                  </p>
                  <h3 className="text-lg font-bold text-white truncate max-w-[200px]" title={currentDomain || "Unmapped Page"}>
                    {currentDomain || "This tab isn't available"}
                  </h3>
                </div>
                {transformCount > 0 && (
                  <button
                    type="button"
                    aria-label={`${isEnabled ? "Pause" : "Resume"} rules for ${currentDomain}`}
                    aria-pressed={isEnabled}
                    onClick={toggleEngine}
                    className={`popup-interactive px-3 py-1.5 text-[11px] font-mono font-bold flex items-center gap-1.5 rounded-full transition-all border ${
                      isEnabled
                        ? "border-red-500/30 bg-red-500/10 text-red-300 hover:bg-red-500/20 shadow-[0_0_10px_rgba(239,68,68,0.2)]"
                        : "border-emerald-500/30 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20 shadow-[0_0_10px_rgba(16,185,129,0.2)]"
                    }`}
                  >
                    {isEnabled ? (
                      <>
                        <Square className="w-3 h-3 fill-current" /> Pause rules
                      </>
                    ) : (
                      <>
                        <Play className="w-3 h-3 fill-current" /> Turn rules on
                      </>
                    )}
                  </button>
                )}
              </div>

              <div className="pt-4 border-t border-surface-border flex justify-between items-center text-xs font-mono">
                <span className="text-text-secondary uppercase text-[10px]">Saved rules</span>
                <span className={transformCount > 0 ? "text-emerald-500 font-bold bg-emerald-500/10 px-2.5 py-1 rounded border border-emerald-500/20" : "text-text-tertiary"}>
                  {transformCount} {transformCount === 1 ? "rule" : "rules"}
                </span>
              </div>
            </div>

            {/* Quick Actions / Info */}
            <div className="flex flex-col gap-3 font-mono text-xs mt-4">
              <button
                type="button"
                onClick={() => {
                  chrome.storage.local.get(["backendUrl"], (res) => {
                    const base = res.backendUrl || "http://localhost:3000";
                    chrome.tabs.create({ url: `${base}/dashboard` });
                  });
                }}
                className="popup-interactive flex w-full justify-between items-center p-3.5 border border-surface-border rounded-lg hover:border-emerald-500/50 text-text-secondary hover:text-emerald-500 transition-all bg-surface hover:bg-surface-hover group"
              >
                <span className="font-bold tracking-wide">Open dashboard</span>
                <ExternalLink className="w-4 h-4 opacity-50 group-hover:opacity-100 transition-opacity" />
              </button>
            </div>

            {/* Disconnect action */}
            <div className="mt-auto pt-5 border-t border-surface-border flex justify-between items-center text-[10px] font-mono text-text-tertiary">
              <span className="flex items-center gap-1.5"><ShieldCheck className="w-3 h-3 text-emerald-500/70" /> Connected · {tokenHash.slice(0, 8)}</span>
              <button onClick={handleDisconnect} className="text-red-300/70 hover:text-red-300 transition-colors hover:underline underline-offset-2">
                Disconnect
              </button>
            </div>
          </div>
        )}
        {connectionMessage && (
          <p
            role={connectionMessage.error ? "alert" : "status"}
            aria-live={connectionMessage.error ? "assertive" : "polite"}
            className={`mt-4 text-xs leading-relaxed ${connectionMessage.error ? "text-red-300" : "text-emerald-300"}`}
          >
            {connectionMessage.text}
          </p>
        )}
      </div>
    </div>
  )
}

const rootElement = document.getElementById("root")
if (rootElement) {
  createRoot(rootElement).render(<Popup />)
}

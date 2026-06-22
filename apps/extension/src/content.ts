// content.ts
import { ComponentType, ScannedComponent, TransformOp } from "@shapeshift/shared-types"

console.log("[SHAPESHIFT] Content script loaded.")

// Define local states
let activeScanId: string | null = null
let scannedComponents: ScannedComponent[] = []
const selectedComponents = new Set<ScannedComponent>()
let hoverElement: HTMLElement | null = null

// Shadow root elements for scanning overlays
let shadowRoot: ShadowRoot | null = null
let overlayContainer: HTMLDivElement | null = null

// Apply existing transformations on target page load
applyTransformations()

// Request scanning instructions from background
if (typeof chrome !== "undefined" && chrome.runtime) {
  chrome.runtime.sendMessage({ action: "CONTENT_READY" }, (response) => {
    console.log("Background readiness check response:", response)
  })

  // Listen for background commands
  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    console.log("Received script command:", message)
    if (message.action === "EXECUTE_SCAN") {
      activeScanId = message.scanId
      startScanningFlow()
      sendResponse({ success: true })
    } else if (message.action === "TOGGLE_ENGINE") {
      if (message.enabled) {
        applyTransformations()
      } else {
        removeTransformations()
      }
      sendResponse({ success: true })
    }
    return true
  })
}

// ----------------------------------------------------
// 1. Core Transform Engine Application
// ----------------------------------------------------
function applyTransformations() {
  if (typeof chrome === "undefined" || !chrome.storage) return

  const hostname = window.location.hostname
  chrome.storage.local.get(["transformations"], (result) => {
    const list = result.transformations || {}
    const config = list[hostname]

    // 1. Render immediately from cache (Zero latency / instant load)
    if (config && config.enabled && config.rules) {
      console.log(`[SHAPESHIFT] Applying cached ${config.rules.length} rules to ${hostname}`)
      applyInjectedCSS(config.rules)
    }

    // 2. Fetch fresh config in parallel to reconcile
    fetchFreshConfig(hostname)
  })
}

function applyInjectedCSS(rules: { appliedOp: TransformOp }[]) {
  removeTransformations()

  const styleEl = document.createElement("style")
  styleEl.id = "shapeshift-injected-styles"
  
  let cssRules = ""
  rules.forEach((rule) => {
    try {
      const op = rule.appliedOp
      if (op.type === "hide") {
        cssRules += `${op.selector} { display: none !important; }\n`
      } else if (op.type === "restyle") {
        const styles = op.params.styles || {}
        let declarations = ""
        for (const [prop, val] of Object.entries(styles)) {
          const kebabProp = prop.replace(/[A-Z]/g, m => `-${m.toLowerCase()}`)
          declarations += `${kebabProp}: ${val} !important; `
        }
        if (declarations) {
          cssRules += `${op.selector} { ${declarations} }\n`
        }
      } else if (op.type === "injectCSS") {
        cssRules += `${op.selector} { ${op.params.css} }\n`
      }
    } catch (err) {
      console.error("[SHAPESHIFT] Failed to compile rule:", rule, err)
    }
  })

  if (cssRules) {
    styleEl.textContent = cssRules
    document.head.appendChild(styleEl)
  }
}

async function fetchFreshConfig(hostname: string) {
  try {
    const tokenHash = await getStoredTokenHash()
    
    const response = await new Promise<any>((resolve) => {
      if (typeof chrome !== "undefined" && chrome.runtime) {
        chrome.runtime.sendMessage({
          action: "API_GET",
          endpoint: `/api/transformations/client-sync?domain=${hostname}`,
          tokenHash
        }, (res) => resolve(res))
      } else {
        resolve({ success: false })
      }
    })

    if (!response || !response.success) {
      console.warn("[SHAPESHIFT] Session token unauthorized or fetch failed.", JSON.stringify(response));
      return;
    }

    const config = response.data;
    
    chrome.storage.local.get(["transformations"], (result) => {
      const list = result.transformations || {}
      const cached = list[hostname]

      const isDiff = !cached || 
                     cached.enabled !== config.enabled || 
                     JSON.stringify(cached.rules) !== JSON.stringify(config.rules)

      if (isDiff) {
        console.log("[SHAPESHIFT] Local cache out of date. Syncing config from server...")
        list[hostname] = config
        chrome.storage.local.set({ transformations: list }, () => {
          if (config.enabled && config.rules && config.rules.length > 0) {
            applyInjectedCSS(config.rules)
          } else {
            removeTransformations()
          }
        })
      }
    })
  } catch (err) {
    console.error("[SHAPESHIFT] Reconcile sync error:", err)
  }
}

function removeTransformations() {
  const existing = document.getElementById("shapeshift-injected-styles")
  if (existing) {
    existing.remove()
    console.log("[SHAPESHIFT] Injected styles revoked.")
  }
}

// ----------------------------------------------------
// 2. DOM Scanner & Component Detection (Heuristics)
// ----------------------------------------------------
function startScanningFlow() {
  console.log("[SHAPESHIFT] Initializing DOM Scanner for session:", activeScanId)

  // 1. We don't need to push an empty scan immediately if we do dynamic inspect
  // but we can signal readiness
  // 2. Initialize Overlay UI (Shadow DOM)
  initOverlayUI()

  // 3. Bind mouse and interaction handlers
  bindInteractionEvents()
  console.log("[SHAPESHIFT] Scanner initialized. Hover over elements to select them.")
}

function runDOMScanner(): ScannedComponent[] {
  const list: ScannedComponent[] = []
  const allElements = document.querySelectorAll("*")

  allElements.forEach((el, index) => {
    if (!(el instanceof HTMLElement)) return
    
    // Ignore script, style, link, and our overlay root
    if (["SCRIPT", "STYLE", "LINK", "TEMPLATE", "NOSCRIPT"].includes(el.tagName)) return
    if (el.id === "shapeshift-overlay-root") return

    // Simple heuristic parser for components
    let matchedType: ComponentType | null = null

    const tagName = el.tagName.toLowerCase()
    const id = el.id.toLowerCase()
    const className = el.className && typeof el.className === "string" ? el.className.toLowerCase() : ""

    if (tagName === "header" || id.includes("header") || className.includes("header")) {
      matchedType = "Header"
    } else if (tagName === "footer" || id.includes("footer") || className.includes("footer")) {
      matchedType = "Footer"
    } else if (tagName === "aside" || className.includes("sidebar") || id.includes("sidebar")) {
      if (el.getBoundingClientRect().left < window.innerWidth / 2) {
        matchedType = "SidebarLeft"
      } else {
        matchedType = "SidebarRight"
      }
    } else if (tagName === "nav" || className.includes("navbar") || className.includes("nav-bar")) {
      matchedType = "Navbar"
    } else if (tagName === "form") {
      matchedType = "Form"
    } else if (tagName === "table") {
      matchedType = "Table"
    } else if (tagName === "tr") {
      matchedType = "TableRow"
    } else if (tagName === "button" || el.getAttribute("role") === "button") {
      matchedType = "ButtonPrimary"
    } else if (className.includes("card")) {
      matchedType = "Card"
    } else if (className.includes("ad-") || id.includes("google_ads") || className.includes("banner-ad")) {
      matchedType = "Advertisement"
    }

    if (matchedType) {
      const rect = el.getBoundingClientRect()
      // Skip offscreen or invisible items
      if (rect.width === 0 || rect.height === 0) return

      list.push({
        id: `comp_${index}`,
        type: matchedType,
        selector: getUniqueSelector(el),
        contentSummary: el.innerText ? el.innerText.substring(0, 60) : "",
        boundingBox: {
          top: rect.top + window.scrollY,
          left: rect.left + window.scrollX,
          width: rect.width,
          height: rect.height,
        },
      })
    }
  })

  return list
}

function getUniqueSelector(el: HTMLElement): string {
  if (el.id) return `#${CSS.escape(el.id)}`
  const path: string[] = []
  let current: HTMLElement | null = el
  while (current && current.nodeType === Node.ELEMENT_NODE) {
    let selector = current.nodeName.toLowerCase()
    if (current.id) {
      selector += `#${CSS.escape(current.id)}`
      path.unshift(selector)
      break
    } else {
      let sib = current.previousElementSibling
      let nth = 1
      while (sib) {
        if (sib.nodeName === current.nodeName) {
          nth++
        }
        sib = sib.previousElementSibling
      }
      if (nth > 1) {
        selector += `:nth-of-type(${nth})`
      }
    }
    path.unshift(selector)
    current = current.parentElement
  }
  return path.join(" > ")
}

// ----------------------------------------------------
// 3. Highlight Overlay & Selection Tray (UI)
// ----------------------------------------------------
function initOverlayUI() {
  const root = document.createElement("div")
  root.id = "shapeshift-overlay-root"
  // Apply inline styles to the shadow host to ensure it sits on top of everything!
  root.style.position = "absolute";
  root.style.top = "0";
  root.style.left = "0";
  root.style.width = "100%";
  root.style.height = "100%";
  root.style.pointerEvents = "none";
  root.style.zIndex = "2147483647"; // Max z-index

  document.body.appendChild(root)

  shadowRoot = root.attachShadow({ mode: "open" })
  
  overlayContainer = document.createElement("div")
  overlayContainer.id = "overlay-container"
  
  // Inject basic shadow-dom styling
  const style = document.createElement("style")
  style.textContent = `
    #overlay-container {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      pointer-events: none;
      z-index: 2147483647;
    }
    .highlight-box {
      position: absolute;
      border: 2px dashed #00FF85;
      background-color: rgba(0, 255, 133, 0.05);
      transition: all 0.15s ease;
      pointer-events: none; /* Let clicks pass through to the real element */
      display: flex;
      align-items: flex-start;
      justify-content: flex-start;
      box-sizing: border-box;
      z-index: 9999;
    }
    .highlight-box.selected {
      border-style: solid;
      background-color: rgba(0, 255, 133, 0.15);
    }
    .highlight-label {
      background: #00FF85;
      color: #000;
      font-family: monospace;
      font-size: 10px;
      font-weight: bold;
      padding: 2px 4px;
      position: absolute;
      top: -20px;
      left: -2px;
      white-space: nowrap;
    }
    #selection-tray {
      position: fixed;
      bottom: 24px;
      left: 50%;
      transform: translateX(-50%);
      width: 90%;
      max-width: 600px;
      background: #0A0A0A;
      border: 1px solid #333;
      padding: 16px;
      display: flex;
      flex-direction: column;
      gap: 12px;
      pointer-events: auto;
      box-shadow: 0 10px 30px rgba(0,0,0,0.5);
      color: #dae6d8;
      font-family: sans-serif;
    }
    .tray-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 14px;
      font-weight: bold;
    }
    .tray-chips {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      max-height: 80px;
      overflow-y: auto;
    }
    .chip {
      background: #1A1A1A;
      border: 1px solid #333;
      padding: 4px 8px;
      font-size: 11px;
      display: flex;
      align-items: center;
      gap: 6px;
      font-family: monospace;
    }
    .chip-remove {
      color: #ff5555;
      cursor: pointer;
      font-weight: bold;
    }
    .tray-footer {
      display: flex;
      justify-content: flex-end;
      gap: 8px;
    }
    .btn {
      padding: 6px 12px;
      font-size: 12px;
      font-family: monospace;
      cursor: pointer;
      border: none;
    }
    .btn-primary {
      background: #00FF85;
      color: #000;
      font-weight: bold;
    }
    .btn-secondary {
      background: transparent;
      border: 1px solid #333;
      color: #dae6d8;
    }
  `

  shadowRoot.appendChild(style)
  shadowRoot.appendChild(overlayContainer)
  
  updateSelectionTray()
}

function bindInteractionEvents() {
  document.addEventListener("mousemove", handleGlobalMouseMove)
  document.addEventListener("click", handleGlobalClick, true)
}

function handleGlobalMouseMove(e: MouseEvent) {
  if (!overlayContainer) return

  const target = e.target as HTMLElement
  if (!target || target === document.body || target === document.documentElement) return
  
  // Ignore events targeting our overlay (e.g. mouse moving over the tray)
  if (target.id === "shapeshift-overlay-root") {
    hoverElement = null;
    removeHoverHighlight();
    return;
  }

  // Traverse up to avoid highlighting tiny irrelevant spans if possible
  const validTarget = target.closest("div, header, footer, section, article, nav, aside, main, button, a, table, tr") as HTMLElement || target;

  if (validTarget && validTarget.getBoundingClientRect().width > 0) {
    hoverElement = validTarget;
    
    // Create a temporary ScannedComponent for the hover
    const tempComp: ScannedComponent = {
      id: `temp_${Date.now()}`,
      type: "Card", // default generic
      selector: getUniqueSelector(validTarget),
      boundingBox: {
        top: validTarget.getBoundingClientRect().top + window.scrollY,
        left: validTarget.getBoundingClientRect().left + window.scrollX,
        width: validTarget.getBoundingClientRect().width,
        height: validTarget.getBoundingClientRect().height,
      }
    };
    drawHoverHighlight(tempComp)
  } else {
    hoverElement = null;
    removeHoverHighlight()
  }
}

function drawHoverHighlight(comp: ScannedComponent) {
  if (!overlayContainer) return
  
  let hoverBox = overlayContainer.querySelector(".hover-highlight")
  if (!hoverBox) {
    hoverBox = document.createElement("div")
    hoverBox.className = "highlight-box hover-highlight"
    overlayContainer.appendChild(hoverBox)
  }

  const el = hoverBox as HTMLDivElement
  el.style.top = `${comp.boundingBox.top}px`
  el.style.left = `${comp.boundingBox.left}px`
  el.style.width = `${comp.boundingBox.width}px`
  el.style.height = `${comp.boundingBox.height}px`

  el.innerHTML = `<span class="highlight-label">${comp.type}</span>`
}

function removeHoverHighlight() {
  const hoverBox = overlayContainer?.querySelector(".hover-highlight")
  hoverBox?.remove()
}

function handleGlobalClick(e: MouseEvent, capture = true) {
  const target = e.target as HTMLElement
  
  // If the user clicks on our shadow DOM (the tray/buttons), do NOT intercept it
  if (target && target.id === "shapeshift-overlay-root") {
    return;
  }

  if (!activeScanId || !hoverElement) return

  // Intercept action for page elements
  e.preventDefault()
  e.stopPropagation()

  // Generate a scanned component from the hovered element
  const selector = getUniqueSelector(hoverElement)
  
  // Check if it's already selected
  const existingMatch = Array.from(selectedComponents).find(c => c.selector === selector)

  if (existingMatch) {
    selectedComponents.delete(existingMatch)
    sendSelectionUpdate("component_deselected", existingMatch.id)
  } else {
    const newComp: ScannedComponent = {
      id: `comp_${Date.now()}`,
      type: "Card", // Default type, user configures this later
      selector: selector,
      contentSummary: hoverElement.innerText ? hoverElement.innerText.substring(0, 60) : "",
      boundingBox: {
        top: hoverElement.getBoundingClientRect().top + window.scrollY,
        left: hoverElement.getBoundingClientRect().left + window.scrollX,
        width: hoverElement.getBoundingClientRect().width,
        height: hoverElement.getBoundingClientRect().height,
      }
    }
    
    // Add to global list and selected list
    scannedComponents.push(newComp)
    selectedComponents.add(newComp)
    sendSelectionUpdate("component_selected", newComp)
    
    // Also push a full save since we are adding a new component to the DB
    saveScanToDatabase(scannedComponents)
  }

  updateSelectionTray()
  drawSelectionHighlights()
}

function drawSelectionHighlights() {
  if (!overlayContainer) return

  // Remove existing selection boxes
  overlayContainer.querySelectorAll(".selected-highlight").forEach((el) => el.remove())

  selectedComponents.forEach((comp) => {
    const box = document.createElement("div")
    box.className = "highlight-box selected selected-highlight"
    box.style.top = `${comp.boundingBox.top}px`
    box.style.left = `${comp.boundingBox.left}px`
    box.style.width = `${comp.boundingBox.width}px`
    box.style.height = `${comp.boundingBox.height}px`

    box.innerHTML = `<span class="highlight-label">${comp.type} (Selected)</span>`
    overlayContainer!.appendChild(box)
  })
}

function updateSelectionTray() {
  if (!shadowRoot) return

  let tray = shadowRoot.getElementById("selection-tray")
  if (!tray) {
    tray = document.createElement("div")
    tray.id = "selection-tray"
    shadowRoot.appendChild(tray)
  }

  const trayEl = tray as HTMLDivElement
  const count = selectedComponents.size

  if (count === 0) {
    trayEl.style.display = "none"
    return
  } else {
    trayEl.style.display = "flex"
  }

  const chipsHtml = Array.from(selectedComponents)
    .map((c) => `
      <div class="chip" data-id="${c.id}">
        <span>${c.type}: ${c.selector.split(" > ").pop()}</span>
        <span class="chip-remove" data-id="${c.id}">×</span>
      </div>
    `)
    .join("")

  trayEl.innerHTML = `
    <div class="tray-header">
      <span>${count} UI components selected</span>
      <span class="chip-remove" id="clear-all" style="cursor:pointer;">Clear all</span>
    </div>
    <div class="tray-chips">
      ${chipsHtml}
    </div>
    <div class="tray-footer">
      <button class="btn btn-secondary" id="btn-cancel">Cancel</button>
      <button class="btn btn-primary" id="btn-confirm">Confirm Selection</button>
    </div>
  `

  // Bind Tray events
  trayEl.querySelectorAll(".chip-remove").forEach((el) => {
    el.addEventListener("click", (e) => {
      const id = (e.target as HTMLElement).getAttribute("data-id")
      if (id === "clear-all") {
        selectedComponents.clear()
        scannedComponents.forEach(c => sendSelectionUpdate("component_deselected", c.id))
      } else if (id) {
        const found = Array.from(selectedComponents).find((c) => c.id === id)
        if (found) {
          selectedComponents.delete(found)
          sendSelectionUpdate("component_deselected", id)
        }
      }
      updateSelectionTray()
      drawSelectionHighlights()
    })
  })

  trayEl.querySelector("#btn-cancel")?.addEventListener("click", () => {
    cleanupScanUI()
  })

  trayEl.querySelector("#btn-confirm")?.addEventListener("click", async () => {
    if (activeScanId) {
      try {
        const tokenHash = await getStoredTokenHash()
        const res = await new Promise<any>((resolve) => {
          chrome.runtime.sendMessage({
            action: "API_POST",
            endpoint: `/api/scans/${activeScanId}/confirm`,
            tokenHash,
            body: {}
          }, resolve)
        })

        if (!res || !res.success) {
          alert("SHAPESHIFT ERROR: Extension is not connected to your account! Please open the Shapeshift extension popup and paste your Connection Token (Hex) from the Dashboard Settings.");
          return; // Stop the redirect
        }
      } catch (err) {
        console.error("[SHAPESHIFT] Failed to send confirm signal:", err)
        return;
      }
    }

    // 2. Notify background worker to redirect Tab 2
    if (typeof chrome !== "undefined" && chrome.runtime) {
      chrome.runtime.sendMessage({
        action: "CONFIRM_SELECTION",
        scanId: activeScanId,
        selectedIds: Array.from(selectedComponents).map((c) => c.id),
      })
    }
    cleanupScanUI()
  })
}

function cleanupScanUI() {
  document.removeEventListener("mousemove", handleGlobalMouseMove)
  document.removeEventListener("click", handleGlobalClick, true)
  document.getElementById("shapeshift-overlay-root")?.remove()
  activeScanId = null
  selectedComponents.clear()
}

// ----------------------------------------------------
// 4. API Handlers & DB Push
// ----------------------------------------------------
async function saveScanToDatabase(components: ScannedComponent[]) {
  if (!activeScanId) return

  console.log("[SHAPESHIFT] Pushing scanned components data to database:", components.length)
  try {
    const tokenHash = await getStoredTokenHash()
    const res = await new Promise<any>((resolve) => {
      chrome.runtime.sendMessage({
        action: "API_POST",
        endpoint: `/api/scans/${activeScanId}`,
        tokenHash,
        body: { components }
      }, resolve)
    })

    if (!res || !res.success) {
      console.warn("[SHAPESHIFT] Failed to save to database. Are you authenticated?", JSON.stringify(res));
      alert("SHAPESHIFT ERROR: Extension is not connected to your account! Please open the Shapeshift extension popup and paste your Connection Token (Hex) from the Dashboard Settings.");
    }
  } catch (err) {
    console.error("[SHAPESHIFT] Scan save error:", err)
  }
}

async function sendSelectionUpdate(action: "component_selected" | "component_deselected", payload: any) {
  if (!activeScanId) return

  try {
    const tokenHash = await getStoredTokenHash()
    chrome.runtime.sendMessage({
      action: "API_POST",
      endpoint: `/api/scans/${activeScanId}/select`,
      tokenHash,
      body: { action, payload }
    })
  } catch (err) {
    console.error("[SHAPESHIFT] Selection reporting failed:", err)
  }
}

async function getStoredTokenHash(): Promise<string> {
  return new Promise((resolve) => {
    if (typeof chrome !== "undefined" && chrome.storage) {
      chrome.storage.local.get(["tokenHash"], (res) => {
        resolve(res.tokenHash || "anonymous")
      })
    } else {
      resolve("mock-token-hash")
    }
  })
}

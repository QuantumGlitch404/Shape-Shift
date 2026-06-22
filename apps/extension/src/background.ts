// background.ts

interface ScanSession {
  scanId: string;
  targetUrl: string;
  webTabId?: number; // Tab 1
  scanTabId?: number; // Tab 2
}

const activeScans = new Map<string, ScanSession>();

// Listen for external messages (from the website)
chrome.runtime.onMessageExternal.addListener((message, sender, sendResponse) => {
  console.log("Received external message:", message, "from sender:", sender);

  if (message.action === "PING") {
    sendResponse({ success: true, message: "PONG" });
    return true;
  }

  if (message.action === "START_SCAN") {
    const { scanId, url } = message;
    if (!scanId || !url) {
      sendResponse({ success: false, error: "Missing scanId or url" });
      return true;
    }

    // Save the backend URL based on the sender
    if (sender.url) {
      try {
        const origin = new URL(sender.url).origin;
        chrome.storage.local.set({ backendUrl: origin });
      } catch (e) {
        console.error("Failed to parse sender URL:", e);
      }
    }

    // Open target URL in a new tab (Tab 2)
    chrome.tabs.create({ url, active: true }, (newTab) => {
      activeScans.set(scanId, {
        scanId,
        targetUrl: url,
        webTabId: sender.tab?.id,
        scanTabId: newTab?.id,
      });

      sendResponse({ success: true, tabId: newTab?.id });
    });

    return true; // Keep channel open for async response
  }
});

// Listen for internal messages (from the content script or popup)
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  console.log("Received internal message:", message, "from sender:", sender);

  // If a tab reports it is ready to scan, check if it's one of our active scans
  if (message.action === "CONTENT_READY") {
    const tabId = sender.tab?.id;
    let matchingScan: ScanSession | undefined;

    for (const scan of activeScans.values()) {
      if (scan.scanTabId === tabId) {
        matchingScan = scan;
        break;
      }
    }

    if (matchingScan) {
      // Send a command to content script to start scanning
      chrome.tabs.sendMessage(tabId!, {
        action: "EXECUTE_SCAN",
        scanId: matchingScan.scanId,
      });
      sendResponse({ success: true, scanning: true });
    } else {
      sendResponse({ success: true, scanning: false });
    }
    return true;
  }

  // Handle Scan Confirmation (Navigation redirect)
  if (message.action === "CONFIRM_SELECTION") {
    const { scanId } = message;
    const session = activeScans.get(scanId);

    if (session && session.scanTabId) {
      // Direct Tab 2 (Target site) to redirect back to website selection step
      chrome.storage.local.get(["backendUrl"], (res) => {
        const base = res.backendUrl || "http://localhost:3000";
        const redirectUrl = `${base}/transformations/configure?scanId=${scanId}`;
        chrome.tabs.update(session.scanTabId!, { url: redirectUrl });
        activeScans.delete(scanId);
      });
    }
    sendResponse({ success: true });
    return true;
  }

  // Handle API Proxy to bypass Mixed Content restrictions
  if (message.action === "API_POST") {
    const { endpoint, body, tokenHash } = message;
    
    chrome.storage.local.get(["backendUrl"], (res) => {
      const base = res.backendUrl || "http://localhost:3000";
      const url = `${base}${endpoint}`;
      
      fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${tokenHash}`,
        },
        body: JSON.stringify(body)
      })
      .then(async (res) => {
        if (!res.ok) {
          const text = await res.text();
          throw new Error(`HTTP ${res.status}: ${text}`);
        }
        return res.json();
      })
      .then(data => sendResponse({ success: true, data }))
      .catch(err => sendResponse({ success: false, error: err.message }));
    });

    return true; // Keep channel open for async fetch
  }

  if (message.action === "API_GET") {
    const { endpoint, tokenHash } = message;
    
    chrome.storage.local.get(["backendUrl"], (res) => {
      const base = res.backendUrl || "http://localhost:3000";
      const url = `${base}${endpoint}`;
      
      fetch(url, {
        method: "GET",
        headers: {
          "Authorization": `Bearer ${tokenHash}`,
        }
      })
      .then(async res => {
        if (!res.ok) {
          const text = await res.text();
          throw new Error(`HTTP ${res.status}: ${text}`);
        }
        return res.json();
      })
      .then(data => sendResponse({ success: true, data }))
      .catch(err => sendResponse({ success: false, error: err.message }));
    });

    return true;
  }
});

export type SSEClient = (data: string) => void

const clients = new Map<string, Set<SSEClient>>()

export function registerClient(scanId: string, client: SSEClient) {
  if (!clients.has(scanId)) {
    clients.set(scanId, new Set())
  }
  clients.get(scanId)!.add(client)
}

export function unregisterClient(scanId: string, client: SSEClient) {
  const scanClients = clients.get(scanId)
  if (scanClients) {
    scanClients.delete(client)
    if (scanClients.size === 0) {
      clients.delete(scanId)
    }
  }
}

export function broadcastSSE(scanId: string, event: string, data: any) {
  const scanClients = clients.get(scanId)
  if (scanClients) {
    const payload = `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`
    scanClients.forEach((client) => {
      try {
        client(payload)
      } catch (err) {
        console.error("SSE client delivery failure:", err)
      }
    })
  }
}

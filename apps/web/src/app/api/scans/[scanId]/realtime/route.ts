export const dynamic = 'force-dynamic'
import { registerClient, unregisterClient } from "@/lib/sse"

export async function GET(
  req: Request,
  { params }: { params: { scanId: string } }
) {
  const { scanId } = params
  let clientFn: ((data: string) => void) | undefined

  const stream = new ReadableStream({
    start(controller) {
      clientFn = (data: string) => {
        try {
          controller.enqueue(new TextEncoder().encode(data))
        } catch (err) {
          console.error("SSE enqueue error:", err)
        }
      }
      registerClient(scanId, clientFn)
      
      // Send initial keep-alive ping
      controller.enqueue(new TextEncoder().encode("event: open\ndata: connected\n\n"))
    },
    cancel() {
      if (clientFn) {
        unregisterClient(scanId, clientFn)
      }
    },
  })

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      "Connection": "keep-alive",
    },
  })
}

import type { Server } from "node:http";

declare global {
  /**
   * HTTP servers the production renderer opened, filled by
   * ./renderer-listeners.preload.ts. Undefined when the preload did not run
   * (Node, `vibe dev`).
   */
  var __vibeRendererListeners: Set<Server> | undefined;
}

/**
 * Stop accepting new connections on every HTTP server the renderer preload
 * recorded. In-flight requests and open streams continue. Returns the number
 * of servers closed, or null when this process has no recorded listeners.
 */
export function closeRecordedListeners(): number | null {
  const recorded = globalThis.__vibeRendererListeners;
  if (recorded === undefined) {
    return null;
  }
  let closed = 0;
  for (const server of recorded) {
    if (server.listening) {
      server.close();
      closed++;
    }
  }
  return closed;
}

import type { IncomingMessage, ServerResponse } from "node:http";

/**
 * Bun's `node:http` never emits `close` on a ServerResponse whose client
 * disconnected before the response finished (Node does: it destroys the
 * response when its socket closes). Next.js derives a route handler's
 * `request.signal` from exactly that event (`signalFromNodeResponse`), so on
 * the Bun renderer the signal never fired: a caller that gave up at the proxy
 * left its handler running (a run-code call kept the only sandbox slot until
 * its wall limit).
 *
 * Mirror Node: when the request's socket closes while the response is still
 * open, destroy the response. That emits `close` with `writableFinished`
 * false, which is the client-disconnect signal Next and srvx listen for.
 * Work that must outlive the HTTP caller (AI chat runs) never derives its
 * lifetime from this signal.
 */
export function bridgeClientClose(
  request: IncomingMessage,
  response: ServerResponse,
): void {
  const socket = request.socket;
  const onSocketClose = (): void => {
    if (!response.writableFinished && !response.destroyed) {
      response.destroy();
    }
  };
  const detach = (): void => {
    socket.off("close", onSocketClose);
  };
  socket.once("close", onSocketClose);
  // A keep-alive socket outlives this response: drop the listener with it.
  response.once("finish", detach);
  response.once("close", detach);
}

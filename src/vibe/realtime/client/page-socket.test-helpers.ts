import { LINE_CHECK_STREAM_ID } from "../core/event-stream";

/**
 * Collects the sockets a page opens for its channels. The line check asks the
 * hub over a socket of its own (line-check.ts): a test that drives "the newest
 * socket" as the page's connection would otherwise answer or fail that
 * question instead, and leave the page's own retry hanging.
 */
export function collectPageSocket<TSocket extends { readonly url: string }>(
  sockets: TSocket[],
  socket: TSocket,
): void {
  if (!socket.url.includes(`=${LINE_CHECK_STREAM_ID}`)) {
    sockets.push(socket);
  }
}

/**
 * Request bodies the HTTP proxy is still receiving from clients.
 *
 * The proxy buffers an upload before the renderer sees the request, so the
 * renderer's in-flight counter cannot know it. A deploy drain that ignored it
 * recreated the app under a 3.3 MB AI stream POST that was still uploading
 * (prod 2026-12-15 03:44:41: the edge answered 503 upstream-body-write after
 * 61 s). The drain watcher reports this count as work the deploy waits on.
 *
 * State lives on globalThis: the proxy and the drain watcher can be separate
 * bundles.
 */

declare global {
  var __vibeBodyUploads: number | undefined;
}

export function beginBodyUpload(): void {
  globalThis.__vibeBodyUploads = (globalThis.__vibeBodyUploads ?? 0) + 1;
}

export function endBodyUpload(): void {
  globalThis.__vibeBodyUploads = Math.max(
    0,
    (globalThis.__vibeBodyUploads ?? 0) - 1,
  );
}

export function bodyUploadCount(): number {
  return globalThis.__vibeBodyUploads ?? 0;
}

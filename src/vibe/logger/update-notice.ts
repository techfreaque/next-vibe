/**
 * The one notice about an update: this page can no longer do its work. Shown
 * for an answer it cannot read (call-api.ts), for a request a server of another
 * build refuses (use-ai-stream.ts) and for a file that is gone and
 * that the one recovery reload did not bring back (chunk-reload.ts). A page
 * that is merely older switches quietly instead (stale-build.ts).
 */

import { OperationalOutcome } from "./operational-outcomes";
import type { EndpointLogger } from "./types";

/** The failed action says so in a toast of its own, and the last toast wins. */
export const NOTICE_DELAY_MS = 500;

let show: (() => void) | null = null;
let shown = false;

/** The mounted app draws the notice. Returns the unregister function. */
export function registerUpdateNotice(draw: () => void): () => void {
  show = draw;
  return (): void => {
    if (show === draw) {
      show = null;
    }
  };
}

/** Once per page: it stays until the user closes it. */
export function showUpdateNotice(
  logger: EndpointLogger,
  reason: "unreadable-answer" | "refused-request" | "file-gone",
): void {
  if (shown || show === null) {
    return;
  }
  shown = true;
  logger.info(OperationalOutcome.UPDATE_NOTICE_SHOWN, { reason });
  setTimeout(() => show?.(), NOTICE_DELAY_MS);
}

export function resetUpdateNoticeForTests(): void {
  show = null;
  shown = false;
}

/**
 * Caddy logs "aborting with incomplete response" when the browser leaves
 * while the edge is still writing. The host report carries the edge request
 * id (hostRuntimeReceipt.edgeRequestId). The app node that served the request
 * leaves a receipt under that id when the browser cancels the body
 * (realtime/server/http-proxy.ts): whether the renderer had already finished
 * producing the response, its status, bytes and time to first byte.
 *
 * Split, with no invented time cutoff:
 * - app-completed: the renderer finished the body before the browser left.
 *   Client behaviour; counted as an outcome, not a log row.
 * - app-incomplete: the renderer had not finished. Stays a warning that names
 *   the TTFB, bytes and status, so slow routes can be found and fixed.
 * - no-receipt: no app node saw the cancel (it never arrived, or the browser
 *   left before the response headers). Stays a warning, stated as such.
 */

import "server-only";

import {
  readRequestReceipt,
  type RequestReceiptStore,
} from "../../../realtime/server/request-receipts";
import type { LoggerMetadata } from "../../types";
import type { ClientLogRequestOutput } from "./definition";

export const EDGE_INCOMPLETE_RESPONSE_PREFIX = "Caddy incomplete response";

const EDGE_REQUEST_ID = /^[0-9a-f-]{36}$/i;

export type EdgeIncompleteResponseVerdict =
  | { verdict: "app-completed" }
  | { verdict: "app-incomplete" | "no-receipt"; evidence: LoggerMetadata };

function edgeRequestId(
  metadata: ClientLogRequestOutput["metadata"],
): string | null {
  for (const entry of metadata ?? []) {
    if (
      entry === null ||
      typeof entry !== "object" ||
      Array.isArray(entry) ||
      entry instanceof Date
    ) {
      continue;
    }
    const receipt = entry["hostRuntimeReceipt"];
    if (
      receipt === null ||
      typeof receipt !== "object" ||
      Array.isArray(receipt) ||
      receipt instanceof Date
    ) {
      continue;
    }
    const id = receipt["edgeRequestId"];
    if (typeof id === "string" && EDGE_REQUEST_ID.test(id)) {
      return id;
    }
  }
  return null;
}

/** Null when the report names no edge request id (nothing to join). */
export async function edgeIncompleteResponseVerdict(
  metadata: ClientLogRequestOutput["metadata"],
  store?: RequestReceiptStore,
): Promise<EdgeIncompleteResponseVerdict | null> {
  const id = edgeRequestId(metadata);
  if (id === null) {
    return null;
  }
  const receipt = await readRequestReceipt(id, store);
  if (receipt?.outcome !== "client-left-during-response") {
    return { verdict: "no-receipt", evidence: { appReceipt: "none-recorded" } };
  }
  if (receipt.appCompleted === true) {
    return { verdict: "app-completed" };
  }
  return {
    verdict: "app-incomplete",
    evidence: {
      appReceipt: "found",
      appCompleted: false,
      appResponseStatus: receipt.responseStatus ?? null,
      appResponseBytes: receipt.responseBytes ?? null,
      appTtfbMs: receipt.ttfbMs ?? null,
      appElapsedMs: receipt.elapsedMs,
    },
  };
}

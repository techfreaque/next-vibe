/**
 * Join a Caddy response-copy failure with the app proxy's observation under
 * the same edge request ID. Each proxy only observes its adjacent hop.
 * An intact renderer response leaves the client-facing failure unexplained.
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
export async function edgeIncompleteResponseEvidence(
  metadata: ClientLogRequestOutput["metadata"],
  store?: RequestReceiptStore,
): Promise<LoggerMetadata> {
  const id = edgeRequestId(metadata);
  if (id === null) {
    return null;
  }
  const receipt = await readRequestReceipt(id, store);
  if (
    receipt?.outcome !== "client-left-during-response" &&
    receipt?.outcome !== "upstream-response-interrupted"
  ) {
    return { appReceipt: "none-recorded" };
  }
  return {
    appReceipt: "found",
    appResponseOutcome: receipt.outcome,
    appCompleted: receipt.appCompleted ?? null,
    appResponseStatus: receipt.responseStatus ?? null,
    appResponseBytes: receipt.responseBytes ?? null,
    appTtfbMs: receipt.ttfbMs ?? null,
    appElapsedMs: receipt.elapsedMs,
  };
}

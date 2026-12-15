/**
 * Stamps a browser transport failure with what the app nodes saw of that
 * request (see realtime/server/request-receipts.ts): did the upload die
 * mid-body (and at which byte), or did the browser leave before the response.
 * Absence is stated as "none-recorded": no app node saw the request end
 * abnormally, so it either finished here or never arrived.
 */

import "server-only";

import {
  readRequestReceipt,
  recordRequestReceipt,
  type RequestReceiptStore,
} from "../../../realtime/server/request-receipts";
import type { LoggerMetadata } from "../../types";
import type { ClientLogRequestOutput } from "./definition";

const REQUEST_ID_KEYS = ["requestId", "retryRequestId"] as const;

function requestIds(
  metadata: ClientLogRequestOutput["metadata"],
): readonly string[] {
  const ids: string[] = [];
  for (const entry of metadata ?? []) {
    if (
      entry === null ||
      typeof entry !== "object" ||
      Array.isArray(entry) ||
      entry instanceof Date
    ) {
      continue;
    }
    for (const key of REQUEST_ID_KEYS) {
      const value = entry[key];
      if (typeof value === "string" && value.length > 0) {
        ids.push(value);
      }
    }
  }
  return ids;
}

/** Evidence record, or null when the report carries no request id. */
export async function requestReceiptEvidence(
  metadata: ClientLogRequestOutput["metadata"],
  store?: RequestReceiptStore,
): Promise<Record<string, LoggerMetadata> | null> {
  const ids = requestIds(metadata);
  if (ids.length === 0) {
    return null;
  }
  for (const id of ids) {
    const receipt = await readRequestReceipt(id, store);
    if (receipt) {
      return {
        serverReceipt: "found",
        serverReceiptRequestId: id,
        serverReceiptOutcome: receipt.outcome,
        serverReceiptReceivedBytes: receipt.receivedBytes,
        serverReceiptContentLength: receipt.contentLength,
        serverReceiptElapsedMs: receipt.elapsedMs,
        serverReceiptAgeMs: Math.max(0, Date.now() - receipt.at),
      };
    }
  }
  return { serverReceipt: "none-recorded" };
}

const EDGE_REQUEST_ID = /^[0-9a-f-]{36}$/i;

function receiptNumber(value: LoggerMetadata | undefined): number | null {
  return typeof value === "number" && Number.isFinite(value) && value >= 0
    ? value
    : null;
}

/**
 * Stores the edge's report of an upload that ended early under the browser's
 * request id (host report: hostRuntimeReceipt.edgeReceiptRequestId, bytesRead,
 * contentLength, elapsedMs). Malformed reports are ignored.
 */
export async function edgeUploadReceipt(
  metadata: ClientLogRequestOutput["metadata"],
  store?: RequestReceiptStore,
): Promise<void> {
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
    const requestId = receipt["edgeReceiptRequestId"];
    const elapsedMs = receiptNumber(receipt["elapsedMs"]);
    if (
      typeof requestId === "string" &&
      EDGE_REQUEST_ID.test(requestId) &&
      elapsedMs !== null
    ) {
      // An app node's own receipt knows more (and came first): keep it.
      if (await readRequestReceipt(requestId, store)) {
        return;
      }
      await recordRequestReceipt(
        requestId,
        {
          outcome: "edge-upload-cut",
          receivedBytes: receiptNumber(receipt["bytesRead"]),
          contentLength: receiptNumber(receipt["contentLength"]),
          elapsedMs,
          at: Date.now(),
        },
        store,
      );
      return;
    }
  }
}

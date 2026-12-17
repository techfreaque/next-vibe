/**
 * Join a Caddy response-copy failure with the app proxy's observation under
 * the same edge request ID. Each proxy only observes its adjacent hop.
 * An intact renderer response leaves the client-facing failure unexplained.
 */

import "server-only";

import { readEdgeRequestId } from "../../../realtime/core/proxy-timing";
import {
  readRequestReceipt,
  type RequestReceiptStore,
} from "../../../realtime/server/request-receipts";
import type { LoggerMetadata } from "../../types";
import type { ClientLogRequestOutput } from "./definition";

export const EDGE_INCOMPLETE_RESPONSE_PREFIX = "Caddy incomplete response";

function readReceiptId(value: LoggerMetadata | undefined): string | null {
  return typeof value === "string" ? readEdgeRequestId(value) : null;
}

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
    const id = readReceiptId(receipt["edgeRequestId"]);
    if (id !== null) {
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
  return await appResponseReceipt(id, store);
}

/** Match a renderer response-copy receipt by the ingress response ID. */
export async function appResponseReceipt(
  id: string,
  store?: RequestReceiptStore,
): Promise<Record<string, LoggerMetadata>> {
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

function resourceTimingId(
  value: NonNullable<ClientLogRequestOutput["metadata"]>[number] | undefined,
  tag: "img" | "script",
): string | null {
  if (
    !value ||
    typeof value !== "object" ||
    Array.isArray(value) ||
    value instanceof Date ||
    value["resourceTimingCandidateCount"] !== 1 ||
    (value["resourceTimingInitiator"] !== tag &&
      value["resourceTimingInitiator"] !== "link")
  ) {
    return null;
  }
  return readReceiptId(value["edgeRequestId"]);
}

/** Match the failed element's response, including timing published after the event. */
export async function resourceResponseReceiptEvidence(
  metadata: ClientLogRequestOutput["metadata"],
  tag: "img" | "script",
  store?: RequestReceiptStore,
): Promise<LoggerMetadata> {
  for (const entry of metadata ?? []) {
    if (
      entry === null ||
      typeof entry !== "object" ||
      Array.isArray(entry) ||
      entry instanceof Date ||
      entry["source"] !== "window.error.resource" ||
      entry["tag"] !== tag
    ) {
      continue;
    }
    const age = entry["resourceTimingAgeMs"];
    const original =
      typeof age === "number" && age >= 0 && age <= 1_000
        ? resourceTimingId(entry, tag)
        : null;
    const context = entry["resourceLoadContext"];
    const lateTransfer =
      context &&
      typeof context === "object" &&
      !Array.isArray(context) &&
      !(context instanceof Date)
        ? context["failedTransferAtRecheck"]
        : undefined;
    // A second candidate can appear after the error event. An early unique
    // entry no longer identifies the transfer if the recheck found ambiguity.
    if (
      lateTransfer &&
      typeof lateTransfer === "object" &&
      !Array.isArray(lateTransfer) &&
      !(lateTransfer instanceof Date) &&
      typeof lateTransfer["resourceTimingCandidateCount"] === "number" &&
      lateTransfer["resourceTimingCandidateCount"] > 1
    ) {
      return null;
    }
    const late = resourceTimingId(lateTransfer, tag);
    if (original && late && original !== late) {
      return null;
    }
    const id = late ?? original;
    return id
      ? { edgeRequestId: id, ...(await appResponseReceipt(id, store)) }
      : null;
  }
  return null;
}

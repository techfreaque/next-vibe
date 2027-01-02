/**
 * Join a Caddy response-copy failure with the app proxy's observation under
 * the same edge request ID. Each proxy only observes its adjacent hop.
 * An intact renderer response leaves the client-facing failure unexplained.
 */

import "server-only";

import { parseJsonData, type WidgetData } from "../../../core/utils/json";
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
  tag: "img" | "script" | "video",
  allowPreload = true,
): string | null {
  if (
    !value ||
    typeof value !== "object" ||
    Array.isArray(value) ||
    value instanceof Date ||
    value["resourceTimingCandidateCount"] !== 1 ||
    (value["resourceTimingInitiator"] !== tag &&
      !(allowPreload && value["resourceTimingInitiator"] === "link"))
  ) {
    return null;
  }
  return readReceiptId(value["edgeRequestId"]);
}

function timingRecord(value: WidgetData): Record<string, WidgetData> | null {
  return value &&
    typeof value === "object" &&
    !Array.isArray(value) &&
    !(value instanceof Date)
    ? value
    : null;
}

/** Join a browser body read failure when its response supplied the ingress ID. */
export async function browserResponseBodyReceiptEvidence(
  metadata: ClientLogRequestOutput["metadata"],
  store?: RequestReceiptStore,
): Promise<Record<string, LoggerMetadata> | null> {
  for (const entry of metadata ?? []) {
    const report = timingRecord(entry);
    if (report?.["phase"] !== "body") {
      continue;
    }
    const id = readReceiptId(report["edgeRequestId"]);
    if (id !== null) {
      return { edgeRequestId: id, ...(await appResponseReceipt(id, store)) };
    }
  }
  return null;
}

function resourceContext(value: WidgetData): Record<string, WidgetData> | null {
  if (typeof value !== "string") {
    return timingRecord(value);
  }
  // Older documents serialize the context as a JSON string.
  try {
    return timingRecord(parseJsonData(value));
  } catch {
    return null;
  }
}

/** Match the failed element's response, including timing published after the event. */
export async function resourceResponseReceiptEvidence(
  metadata: ClientLogRequestOutput["metadata"],
  tag: "img" | "script" | "video",
  store?: RequestReceiptStore,
): Promise<Record<string, LoggerMetadata> | null> {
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
    const context = resourceContext(entry["resourceLoadContext"]);
    const lateTransfer = timingRecord(context?.["failedTransferAtRecheck"]);
    // A second candidate can appear after the error event. An early unique
    // entry no longer identifies the transfer if the recheck found ambiguity.
    const originalAmbiguous =
      typeof lateTransfer?.["resourceTimingCandidateCount"] === "number" &&
      lateTransfer["resourceTimingCandidateCount"] > 1;
    const late = resourceTimingId(lateTransfer, tag);
    const id =
      originalAmbiguous || (original && late && original !== late)
        ? null
        : (late ?? original);
    const retry = tag === "img" ? timingRecord(context?.["imageRetry"]) : null;
    const retryId = resourceTimingId(retry?.["transfer"], "img", false);
    const status =
      late !== null
        ? lateTransfer?.["responseStatus"]
        : entry["responseStatus"];
    // Safari reports no status, so only a reported success rules a refusal out.
    const lookupId =
      tag !== "script" &&
      (typeof status !== "number" ||
        status === 0 ||
        status === 403 ||
        status === 404)
        ? id
        : null;
    const [originalReceipt, retryReceipt, lookupReceipt] = await Promise.all([
      id ? appResponseReceipt(id, store) : null,
      retryId && retryId !== original && retryId !== late
        ? appResponseReceipt(retryId, store)
        : null,
      lookupId
        ? readRequestReceipt(lookupId, store, "attachment-lookup")
        : null,
    ]);
    if (!originalReceipt && !retryReceipt) {
      return null;
    }
    return {
      ...(originalReceipt && { edgeRequestId: id, ...originalReceipt }),
      ...(lookupReceipt?.outcome === "attachment-lookup-refused" && {
        attachmentLookupDenial: lookupReceipt.attachmentLookupDenial ?? null,
      }),
      ...(retryReceipt && {
        retryResponseReceipt: { edgeRequestId: retryId, ...retryReceipt },
      }),
    };
  }
  return null;
}

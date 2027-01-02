/**
 * Client Error Log Repository
 * Receives client-side error reports and persists them via the same error-persist mechanism.
 */

import "server-only";

import type { NextRequest } from "next-vibe/ui/lib/request";

import { hostingAsnFromCache } from "@/leads/geo/asn/lookup";

import {
  getFullPath,
  pathSegmentsToToolName,
} from "../../../core/core-utils/path";
import type { CountryLanguage } from "../../../core/i18n/core/config";
import type { ResponseType } from "../../../core/route/response.schema";
import { success } from "../../../core/route/response.schema";
import type { JwtPayloadType } from "../../../identity/auth/types";
import { EDGE_UPLOAD_RECEIPT_MESSAGE } from "../../../realtime/server/request-receipts";
import { OCCURRENCE_EVIDENCE_LOG_KEY, persistErrorLog } from "../../db-persist";
import { isFileLoggingEnabled } from "../../debug";
import { isForeignErrorSource } from "../../error-source";
import { clientFileLog } from "../../file";
import { fingerprintFields } from "../../fingerprint-identity";
import {
  boundedOutcomeCount,
  isClientOperationalOutcome,
  OperationalOutcome,
  OUTCOME_REPORT_PREFIX,
} from "../../operational-outcomes";
import {
  endpointOfDimension,
  parseDimensionedOutcome,
} from "../../outcome-dimension";
import { parseReceivedScripts } from "../../received-scripts";
import { securityClientIp } from "../../security-event";
import type { EndpointLogger } from "../../types";
import { REQUEST_ID_HEADER_NAME } from "../../with-log-context";
import { recordOperationalOutcome } from "../operational-outcome-counter";
import { classifyAutomatedClient } from "./automated-client";
import { CLIENT_LOG_OCCURRENCES_KEY } from "./constants";
import type {
  ClientLogRequestOutput,
  ClientLogResponseOutput,
} from "./definition";
import {
  browserResponseBodyReceiptEvidence,
  EDGE_INCOMPLETE_RESPONSE_PREFIX,
  edgeIncompleteResponseEvidence,
  resourceResponseReceiptEvidence,
} from "./edge-incomplete-response";
import {
  CLIENT_LOG_FINGERPRINT_IGNORE_KEYS,
  FOREIGN_SOURCE_FINGERPRINT_IGNORE_KEYS,
} from "./fingerprint-keys";
import { scopedTranslation } from "./i18n";
import { isNetworkFailureReport, leadNetworkEvidence } from "./lead-network";
import { clientOccurrenceEvidence } from "./occurrence-evidence";
import { checkReleaseFiles, isNeverServedFile } from "./release-file";
import {
  edgeUploadReceipt,
  requestReceiptEvidence,
  stoppedRunEvidence,
  websocketReceiptEvidence,
} from "./request-receipt-evidence";
import {
  checkVisitorNetworkOutage,
  VISITOR_NETWORK_OUTAGE_MESSAGE,
  WS_OUTAGE_MESSAGES,
} from "./visitor-network-outage";

function extractTabId(
  metadata: ClientLogRequestOutput["metadata"],
): string | undefined {
  if (!metadata) {
    return undefined;
  }
  for (const m of metadata) {
    if (
      m !== null &&
      m !== undefined &&
      typeof m === "object" &&
      !Array.isArray(m) &&
      !(m instanceof Date) &&
      "tabId" in m &&
      typeof m["tabId"] === "string"
    ) {
      return m["tabId"];
    }
  }
  return undefined;
}

/** First string value of `key` across the metadata records. */
function findString(
  metadata: ClientLogRequestOutput["metadata"],
  key: string,
): string | undefined {
  for (const m of metadata ?? []) {
    if (
      m !== null &&
      typeof m === "object" &&
      !Array.isArray(m) &&
      !(m instanceof Date) &&
      key in m
    ) {
      const v = m[key];
      if (typeof v === "string" && v.length > 0) {
        return v;
      }
    }
  }
  return undefined;
}

/** Deduplicated occurrence count flushed by the client logger (default 1). */
function findOccurrences(
  metadata: ClientLogRequestOutput["metadata"],
): number | undefined {
  for (const m of metadata ?? []) {
    if (
      m !== null &&
      typeof m === "object" &&
      !Array.isArray(m) &&
      !(m instanceof Date) &&
      CLIENT_LOG_OCCURRENCES_KEY in m
    ) {
      const v = m[CLIENT_LOG_OCCURRENCES_KEY];
      if (typeof v === "number" && Number.isInteger(v) && v > 0) {
        // Bounded: a client can't inflate a row arbitrarily
        return Math.min(v, 10_000);
      }
    }
  }
  return undefined;
}

/** A key that names an endpoint counts only when that endpoint exists here. */
function namesUnknownEndpoint(key: string): boolean {
  const endpoint = endpointOfDimension(
    key.slice(key.lastIndexOf(" [") + 2, -1),
  );
  if (endpoint === null) {
    return false;
  }
  const path = endpoint.split("/");
  const method = path.pop() ?? "";
  return getFullPath(pathSegmentsToToolName(path, method)) === null;
}

export class ClientLogRepository {
  static async log(
    data: ClientLogRequestOutput,
    locale: CountryLanguage,
    user: JwtPayloadType,
    request?: NextRequest,
    logger?: EndpointLogger,
  ): Promise<ResponseType<ClientLogResponseOutput>> {
    if (
      data.level === "warn" &&
      data.message.startsWith(OUTCOME_REPORT_PREFIX)
    ) {
      const outcome = data.message.slice(OUTCOME_REPORT_PREFIX.length);
      // A plain outcome, or its bounded breakdown key (outcome-dimension.ts).
      const key = isClientOperationalOutcome(outcome)
        ? outcome
        : parseDimensionedOutcome(outcome, isClientOperationalOutcome);
      if (key !== null) {
        if (!namesUnknownEndpoint(key)) {
          await recordOperationalOutcome(
            key,
            boundedOutcomeCount(findOccurrences(data.metadata) ?? 1),
          );
        }
        return success({ ok: true });
      }
    }
    if (data.message === EDGE_UPLOAD_RECEIPT_MESSAGE) {
      // The edge's own record of an upload that ended early: evidence for the
      // browser's later failure report, never an error row.
      await edgeUploadReceipt(data.metadata);
      return success({ ok: true });
    }
    // A stale browser or a header-less one on a cloud network is a fleet,
    // not a visitor; the row names it and keeps its level.
    const automatedClient =
      request && logger
        ? classifyAutomatedClient({
            hostingAsn: hostingAsnFromCache(
              securityClientIp(request.headers),
              logger,
            ),
            userAgent: request.headers.get("user-agent"),
            acceptLanguage: request.headers.get("accept-language"),
            now: Date.now(),
          })
        : null;
    // The fleet's own gateway answered, not our edge: nothing of ours failed
    // and no visitor was there (prod 0exiNphOVIDgP7zb).
    if (
      automatedClient?.["automatedClient"] === true &&
      fingerprintFields(data.metadata ?? []).get("gatewayOutsideOurEdges") ===
        true
    ) {
      await recordOperationalOutcome(
        OperationalOutcome.AUTOMATED_CLIENT_GATEWAY_FAILURE,
        boundedOutcomeCount(findOccurrences(data.metadata) ?? 1),
      );
      return success({ ok: true });
    }
    // Join the edge's response-copy failure with the renderer-side receipt.
    const incompleteResponse = data.message.startsWith(
      EDGE_INCOMPLETE_RESPONSE_PREFIX,
    )
      ? await edgeIncompleteResponseEvidence(data.metadata)
      : null;
    const imageReceipt = data.message.startsWith(
      "Resource failed to load: <img>",
    )
      ? await resourceResponseReceiptEvidence(data.metadata, "img")
      : null;
    const scriptReceipt = data.message.startsWith(
      "Resource failed to load: <script>",
    )
      ? await resourceResponseReceiptEvidence(data.metadata, "script")
      : null;
    const videoReceipt = data.message.startsWith(
      "Resource failed to load: <video>",
    )
      ? await resourceResponseReceiptEvidence(data.metadata, "video")
      : null;
    const attachmentLookupDenial =
      imageReceipt?.["attachmentLookupDenial"] ??
      videoReceipt?.["attachmentLookupDenial"];
    // The file route already counted this same request as its expected answer
    // (DELETED_THREAD_MEDIA_LOAD_REFUSED): the chat and its files are gone.
    if (attachmentLookupDenial === "attachment-thread-deleted") {
      return success({ ok: true });
    }
    // A WebSocket outage, however it ended, is the visitor's network
    // only with proof from both the browser and our edge
    // (visitor-network-outage.ts); otherwise the row stays the error and says
    // which proof was missing.
    const visitorNetworkCheck = WS_OUTAGE_MESSAGES.has(data.message)
      ? await checkVisitorNetworkOutage(data.metadata)
      : null;
    const visitorNetwork = visitorNetworkCheck?.verdict === "visitor-network";
    const message = `[client] ${
      visitorNetwork ? VISITOR_NETWORK_OUTAGE_MESSAGE : data.message
    }`;
    const level = visitorNetwork ? "warn" : data.level;
    // A lost request from a client that routes every call through another
    // network (rotating proxy automation) explains itself here: the browser
    // cannot see it. Pattern only, never the addresses.
    const leadNetwork =
      request && isNetworkFailureReport(data.message)
        ? await leadNetworkEvidence(
            user.leadId,
            securityClientIp(request.headers),
          )
        : null;
    // What the app nodes saw of the failed request (upload cut at byte N,
    // browser left before the response, or no abort seen at all).
    const requestReceipt = WS_OUTAGE_MESSAGES.has(data.message)
      ? await websocketReceiptEvidence(data.metadata)
      : isNetworkFailureReport(data.message) ||
          data.message.startsWith("Endpoint call failed:") ||
          data.message === "callApi: non-JSON response"
        ? await requestReceiptEvidence(data.metadata)
        : null;
    const responseBodyReceipt = await browserResponseBodyReceiptEvidence(
      data.metadata,
    );
    const stoppedRun = await stoppedRunEvidence(data.metadata);
    // A script that did not parse: did this release's own bytes arrive?
    const received = findString(data.metadata, "receivedScripts");
    const releaseFiles = received
      ? await checkReleaseFiles({
          scripts: parseReceivedScripts(received),
          pageBuildId: findString(data.metadata, "pageBuildId"),
        })
      : null;
    const reported = fingerprintFields(data.metadata ?? []);
    const neverServed =
      /^Resource failed to load: <(?:script|link)>$/.test(data.message) &&
      reported.get("responseStatus") === 404 &&
      reported.get("resourceOrigin") === "same-origin" &&
      (await isNeverServedFile({
        resource: findString(data.metadata, "resource"),
        pageBuildId: findString(data.metadata, "pageBuildId"),
      }));
    // Who hit it, from the verified JWT - ids and roles only, never PII.
    const metadata = [
      ...(data.metadata ?? []),
      {
        userId: user.isPublic ? null : user.id,
        leadId: user.leadId,
        isPublic: user.isPublic,
        userRoles: (user.roles ?? []).join(","),
      },
      ...(leadNetwork ? [leadNetwork] : []),
      ...(neverServed ? [{ neverServed }] : []),
      ...(automatedClient ? [automatedClient] : []),
      ...(requestReceipt ? [requestReceipt] : []),
      ...(responseBodyReceipt
        ? [{ responseServerReceipt: responseBodyReceipt }]
        : []),
      ...(stoppedRun ? [stoppedRun] : []),
      ...(releaseFiles ? [{ releaseFile: releaseFiles.releaseFile }] : []),
      ...(incompleteResponse ? [incompleteResponse] : []),
      ...(imageReceipt ? [{ imageResponseReceipt: imageReceipt }] : []),
      ...(scriptReceipt ? [{ scriptResponseReceipt: scriptReceipt }] : []),
      ...(videoReceipt ? [{ videoResponseReceipt: videoReceipt }] : []),
      ...(attachmentLookupDenial ? [{ attachmentLookupDenial }] : []),
      ...(visitorNetworkCheck
        ? [
            {
              visitorNetworkCheck: {
                verdict: visitorNetworkCheck.verdict,
                ...visitorNetworkCheck.evidence,
              },
            },
          ]
        : []),
    ];

    const occurrence = clientOccurrenceEvidence(
      metadata,
      requestReceipt,
      request?.headers.get(REQUEST_ID_HEADER_NAME),
    );
    const persisted = occurrence
      ? [...metadata, { [OCCURRENCE_EVIDENCE_LOG_KEY]: occurrence }]
      : metadata;

    // DB gets locale in metadata, file does not
    persistErrorLog(level, message, undefined, persisted, locale, {
      occurrences: findOccurrences(data.metadata),
      // The browser's stack/class name - fills error_logs.stack_trace/error_type
      stackTrace:
        findString(data.metadata, "errorStack") ??
        findString(data.metadata, "componentStack"),
      errorType: findString(data.metadata, "errorName"),
      // Injected/extension/opaque errors group across routes (route stays
      // in metadata); everything else keeps its per-route rows.
      fingerprintIgnoreKeys: isForeignErrorSource(
        findString(data.metadata, "errorSource"),
      )
        ? FOREIGN_SOURCE_FINGERPRINT_IGNORE_KEYS
        : CLIENT_LOG_FINGERPRINT_IGNORE_KEYS,
    });

    if (isFileLoggingEnabled()) {
      const tabId = extractTabId(data.metadata);
      if (tabId) {
        const metaObj = metadata.length > 0 ? { metadata } : undefined;
        clientFileLog(tabId, message, metaObj);
      }
    }

    if (releaseFiles?.changed) {
      const { t } = scopedTranslation.scopedT(locale);
      return success({
        ok: true,
        notice: t("post.changedFile.text"),
        noticeClose: t("post.changedFile.close"),
      });
    }
    return success({ ok: true });
  }
}

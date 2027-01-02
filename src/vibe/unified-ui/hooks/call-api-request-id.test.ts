/**
 * Request-id propagation: callApi mints one id per call, sends it as
 * x-request-id, and stamps it on its own failure report. The server half is in
 * core/route/request-id.test.ts: these cases stage a browser on the global
 * scope, and server modules (the database start-up) would run inside it.
 */

import { DefaultFolderId } from "next-vibe/core/execution-context";
import { setImmediate as nextTurn } from "node:timers/promises";

import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  jest,
  mock,
  spyOn,
} from "bun:test";
import type {
  JwtPrivatePayloadType,
  JWTPublicPayloadType,
} from "next-vibe/identity/auth/types";
import { EngagementTypes } from "next-vibe/identity/lead/enum";
import * as cookies from "next-vibe/ui/lib/cookies";
import * as location from "next-vibe/ui/lib/location";
import * as media from "next-vibe/ui/lib/media";

import webVitalsDefinition from "@/analytics/web-vitals/definition";
import ledgerDefinition from "@/chart-of-accounts/ledger/[accountId]/definition";
import creditsDefinition from "@/credits/definition";
import funnelDefinition from "@/credits/public-cap/funnel/definition";
import {
  CSRF_COOKIE_READABLE_HEADER_NAME,
  CSRF_REJECTED_HEADER_NAME,
  CSRF_RETRY_HEADER_NAME,
  CSRF_TOKEN_COOKIE_NAME,
  CSRF_TOKEN_HEADER_NAME,
  REQUEST_ID_HEADER_NAME,
} from "@/env/constants";
import engagementDefinition from "@/leads/events/definition";
import trackingDefinition from "@/leads/tracking/definition";
import notificationCountDefinition from "@/notifications/unread-count/definition";
import logoutDefinition from "@/user/private/logout/definition";
import signupDefinition from "@/user/public/signup/definition";

import type { CreateApiEndpointAny } from "../../core/definition/endpoint-base";
import type { WidgetData } from "../../core/utils/json";
import type { LostWriteEvidence } from "./lost-write-report";
import { IDEMPOTENCY_KEY_HEADER_NAME } from "../../core/route/idempotency/constants";
import { ErrorResponseTypes } from "../../core/route/response.schema";
import { coreClientEnv, platform } from "../../core/env-client";
import cancelDefinition from "../../agent/ai-stream/cancel/definition";
import streamDefinition from "../../agent/ai-stream/stream/definition";
import aiStreamDefinition from "../../agent/ai-stream/stream/definition";
import favoriteDefinition from "../../agent/skills/favorites/[id]/definition";
import favoriteDeleteBatchDefinition from "../../agent/skills/favorites/delete-batch/definition";
import helpDefinition from "../../help-tool/definition";
import chatSettingsDefinition from "../../agent/chat/settings/definition";
import { onGuestLeadRecovered } from "../../identity/auth/tab-sync";
import {
  browserRequestAbortEvidence,
  recordBrowserEdgeResponse,
  recordBrowserTransportFailure,
  resetBrowserTransportEvidenceForTests,
} from "../../logger/browser-transport-evidence";
import * as chunkReload from "../../logger/chunk-reload";
import { POST as clientLogEndpoint } from "../../logger/error-monitor/client-log/definition";
import {
  CHAT_SETTINGS_IDENTITY_MISSING_METRIC,
  DOCUMENT_LEAD_HEADER,
  GUEST_DOCUMENT_PROOF_HEADER,
  GUEST_LEAD_RECOVERED_TIMING_METRIC,
} from "../../logger/document-lead-timing";
import { PAGE_BUILD_HEADER_NAME } from "../../logger/page-build-header";
import * as resourceDiagnostics from "../../logger/resource-diagnostics";
import type { EndpointLogger, LoggerMetadata } from "../../logger/types";
import {
  DOCUMENT_EDGE_REQUEST_HEADER,
  leadFailureTimingHeader,
} from "../../realtime/core/proxy-timing";

interface LogRow {
  level: "error" | "warn" | "info" | "debug" | "vibe";
  message: string;
  metadata: LoggerMetadata[];
}

function recordingLogger(rows: LogRow[]): EndpointLogger {
  return {
    info: (message, ...metadata): void => {
      rows.push({ level: "info", message, metadata });
    },
    warn: (message, ...metadata): void => {
      rows.push({ level: "warn", message, metadata });
    },
    error: (message, error, ...metadata): void => {
      rows.push({ level: "error", message, metadata: [error, ...metadata] });
    },
    vibe: (message, ...metadata): void => {
      rows.push({ level: "vibe", message, metadata });
    },
    debug: (message, ...metadata): void => {
      rows.push({ level: "debug", message, metadata });
    },
    isDebugEnabled: false,
  };
}

/** Every `requestId` value found in a row's metadata records. */
function requestIdsOf(row: LogRow): string[] {
  const ids: string[] = [];
  for (const m of row.metadata) {
    if (
      m !== null &&
      typeof m === "object" &&
      !Array.isArray(m) &&
      !(m instanceof Date) &&
      !(m instanceof Error) &&
      "requestId" in m &&
      typeof m["requestId"] === "string"
    ) {
      ids.push(m["requestId"]);
    }
  }
  return ids;
}

const originalFetch = globalThis.fetch;
const sentHeaders: Array<Partial<Record<string, string>>> = [];
const sentBodies: Array<RequestInit["body"]> = [];
const sentKeepalive: Array<boolean | undefined> = [];
const sentCache: Array<RequestInit["cache"]> = [];
const sentRedirect: Array<RequestInit["redirect"]> = [];
const queuedResponses: Array<
  Response | Promise<Response> | (() => Promise<Response>)
> = [];

function holdNextFetch(): PromiseWithResolvers<Response> & {
  started: Promise<void>;
} {
  const started = Promise.withResolvers<void>();
  const response = Promise.withResolvers<Response>();
  queuedResponses.push(() => {
    started.resolve();
    return response.promise;
  });
  return { ...response, started: started.promise };
}

/** A same-origin request that got no response; `requestStart` 0 means never sent. */
class FakeResourceTiming implements PerformanceResourceTiming {
  readonly entryType = "resource";
  readonly connectEnd = 0;
  readonly connectStart = 0;
  readonly contentType = "";
  readonly decodedBodySize = 0;
  readonly deliveryType = "";
  readonly domainLookupEnd = 0;
  readonly domainLookupStart = 0;
  readonly duration = 100;
  readonly encodedBodySize = 0;
  readonly fetchStart: number;
  readonly finalResponseHeadersStart = 0;
  readonly firstInterimResponseStart = 0;
  readonly initiatorType = "fetch";
  readonly name: string;
  readonly nextHopProtocol = "";
  readonly redirectEnd = 0;
  readonly redirectStart = 0;
  readonly requestStart: number;
  readonly responseEnd: number;
  readonly responseStart = 0;
  readonly responseStatus = 0;
  readonly secureConnectionStart = 0;
  readonly serverTiming: ReadonlyArray<PerformanceServerTiming>;
  readonly startTime: number;
  readonly transferSize = 0;
  readonly workerStart = 0;
  constructor(
    url: string,
    startTime: number,
    requestStart: number,
    serverTiming: ReadonlyArray<PerformanceServerTiming> = [],
  ) {
    this.name = url;
    this.serverTiming = serverTiming;
    this.startTime = startTime;
    this.fetchStart = startTime;
    this.requestStart = requestStart;
    this.responseEnd = startTime + 100;
  }
  toJSON(): string {
    return "";
  }
}

function observeRetryBackoff(delayMs: number): {
  armed: Promise<void>;
  restore: () => void;
} {
  const armed = Promise.withResolvers<void>();
  const schedule = globalThis.setTimeout;
  const timer = spyOn(globalThis, "setTimeout").mockImplementation(
    Object.assign((...args: Parameters<typeof schedule>) => {
      const handle = schedule(...args);
      if (args[1] === delayMs) {
        armed.resolve();
      }
      return handle;
    }, schedule),
  );
  return { armed: armed.promise, restore: () => timer.mockRestore() };
}

function recordedResponse(): Response {
  return Response.json({ success: true, data: { recorded: 1 } });
}
let fetchFailures = 0;
let malformedError = false;
/** When set, answer with this 4xx envelope and echo the request id back. */
let refusalStatus: number | null = null;

describe("request id propagation", () => {
  beforeEach(() => {
    resetBrowserTransportEvidenceForTests();
  });

  beforeAll(() => {
    globalThis.fetch = Object.assign(
      (
        ...args: [input: string | URL | Request, init?: RequestInit]
      ): Promise<Response> => {
        const headers = args[1]?.headers;
        sentBodies.push(args[1]?.body);
        sentKeepalive.push(args[1]?.keepalive);
        sentCache.push(args[1]?.cache);
        sentRedirect.push(args[1]?.redirect);
        sentHeaders.push(
          headers && !Array.isArray(headers) && !(headers instanceof Headers)
            ? { ...headers }
            : {},
        );
        if (fetchFailures > 0) {
          fetchFailures--;
          return Promise.reject(new TypeError("Failed to fetch"));
        }
        const queued = queuedResponses.shift();
        if (queued) {
          return typeof queued === "function"
            ? queued()
            : Promise.resolve(queued);
        }
        if (refusalStatus !== null) {
          const limited = refusalStatus === 429;
          const echoed =
            headers && !Array.isArray(headers) && !(headers instanceof Headers)
              ? headers[REQUEST_ID_HEADER_NAME]
              : undefined;
          return Promise.resolve(
            new Response(
              JSON.stringify({
                success: false,
                message: limited
                  ? "Too many requests. Wait a moment and try again."
                  : "An account with this email already exists.",
                errorType: {
                  errorKey: limited
                    ? "errorTypes.too_many_requests"
                    : "errorTypes.conflict",
                  errorCode: refusalStatus,
                },
              }),
              {
                status: refusalStatus,
                headers: {
                  "content-type": "application/json",
                  ...(limited ? { "retry-after": "120" } : {}),
                  ...(echoed ? { [REQUEST_ID_HEADER_NAME]: echoed } : {}),
                },
              },
            ),
          );
        }
        return Promise.resolve(
          new Response(
            JSON.stringify(
              malformedError
                ? { message: "HTTPError" }
                : {
                    success: false,
                    message: "boom",
                    errorType: {
                      errorKey: "errorTypes.internal_error",
                      errorCode: 500,
                    },
                  },
            ),
            { status: 500, headers: { "content-type": "application/json" } },
          ),
        );
      },
      { preconnect: originalFetch.preconnect },
    );
  });

  it("tells the caller that a send lost with its closing page is already counted", async () => {
    // Prod FSXtwp72UB1zSOoB: the send hook logged the same loss again.
    const { callApi } = await import("./call-api");
    const { armLostWriteHold, settleLostWrite } =
      await import("./lost-write-report");
    const rows: LogRow[] = [];
    const reportedIds: string[] = [];
    const previousBrowser = platform.isBrowser;
    const currentPath = spyOn(location, "getCurrentPathname").mockReturnValue(
      "/en-US/threads/incognito/new",
    );
    const currentOrigin = spyOn(location, "getCurrentOrigin").mockReturnValue(
      new URL(coreClientEnv.NEXT_PUBLIC_APP_URL).origin,
    );
    platform.isBrowser = true;
    fetchFailures = 1;
    const { signal } = new AbortController();
    armLostWriteHold(signal);
    try {
      await callApi<CreateApiEndpointAny>(
        aiStreamDefinition.POST,
        recordingLogger(rows),
        {
          isPublic: true,
          leadId: "00000000-0000-4000-8000-000000000004",
          roles: [],
        },
        "en-GLOBAL",
        {},
        undefined,
        undefined,
        {
          signal,
          onTransportFailureReported: (id) => {
            reportedIds.push(id);
          },
        },
      );
      expect(reportedIds).toEqual([]);
      settleLostWrite(signal, {
        recovered: false,
        settledBy: "left-to-next-page",
      });
      expect(reportedIds).toHaveLength(1);
      expect(rows.filter((row) => row.level === "error")).toEqual([]);
    } finally {
      platform.isBrowser = previousBrowser;
      currentPath.mockRestore();
      currentOrigin.mockRestore();
      fetchFailures = 0;
    }
  });

  it("leaves a browser chat start POST at its original URL on an HTTP redirect", async () => {
    const { callApi } = await import("./call-api");
    const previousBrowser = platform.isBrowser;
    const currentPath = spyOn(location, "getCurrentPathname").mockReturnValue(
      "/en-US/threads/private/new",
    );
    const currentOrigin = spyOn(location, "getCurrentOrigin").mockReturnValue(
      new URL(coreClientEnv.NEXT_PUBLIC_APP_URL).origin,
    );
    platform.isBrowser = true;
    queuedResponses.push(new Response(null, { status: 302 }));
    try {
      const before = sentRedirect.length;
      const result = await callApi<CreateApiEndpointAny>(
        aiStreamDefinition.POST,
        recordingLogger([]),
        {
          isPublic: true,
          leadId: "00000000-0000-4000-8000-000000000004",
          roles: [],
        },
        "en-GLOBAL",
        {},
        undefined,
      );
      expect(result.success).toBe(false);
      expect(sentRedirect.slice(before)).toEqual(["manual"]);
    } finally {
      platform.isBrowser = previousBrowser;
      currentPath.mockRestore();
      currentOrigin.mockRestore();
      queuedResponses.length = 0;
    }
  });

  it("reports a verified NetFree block without exposing the block URL", async () => {
    const { callApi } = await import("./call-api");
    const rows: LogRow[] = [];
    const encoder = new TextEncoder();
    const prefix = new ReadableStream<Uint8Array>({
      start(controller): void {
        controller.enqueue(encoder.encode('{"blockBy'));
        controller.enqueue(
          encoder.encode(
            'NetFree":true,"blockUrl":"https://filter.example/blocked/fixture"}',
          ),
        );
        // A filtering response can keep streaming after its identifying fields.
      },
    });
    queuedResponses.push(
      new Response(prefix, {
        status: 418,
        headers: { "content-type": "text/html" },
      }),
    );

    try {
      const result = await callApi<CreateApiEndpointAny>(
        creditsDefinition.GET,
        recordingLogger(rows),
        {
          isPublic: true,
          leadId: "00000000-0000-4000-8000-000000000002",
          roles: [],
        },
        "en-GLOBAL",
        undefined,
        undefined,
      );
      expect(result).toMatchObject({
        success: false,
        message:
          "NetFree blocked this request. Contact your network administrator.",
      });
      expect(rows).toContainEqual(
        expect.objectContaining({
          level: "error",
          message: "callApi: non-JSON response",
          metadata: expect.arrayContaining([
            expect.objectContaining({ status: 418, networkFilter: "netfree" }),
          ]),
        }),
      );
      expect(JSON.stringify(rows)).not.toContain("filter.example");
    } finally {
      queuedResponses.length = 0;
    }
  });

  it("distinguishes empty, script-only and unreadable HTML responses", async () => {
    const { callApi } = await import("./call-api");
    const headers = { "content-type": "text/html", "content-length": "561" };
    const cases = [
      {
        body: null,
        evidence: { outcome: "empty", responseBodyPresent: false },
      },
      {
        body: "<html><script>window.fixturePrivateValue=1</script></html>",
        evidence: { outcome: "no-visible-text", containsScript: true },
      },
      {
        body: new ReadableStream({
          start(controller): void {
            controller.error(new TypeError("fixturePrivateValue"));
          },
        }),
        evidence: {
          outcome: "unreadable",
          errorName: "TypeError",
          responseBodyPresent: true,
        },
      },
    ];
    try {
      for (const { body, evidence } of cases) {
        const rows: LogRow[] = [];
        queuedResponses.push(new Response(body, { headers }));
        const result = await callApi<CreateApiEndpointAny>(
          creditsDefinition.GET,
          recordingLogger(rows),
          {
            isPublic: true,
            leadId: "00000000-0000-4000-8000-000000000002",
            roles: [],
          },
          "en-GLOBAL",
          undefined,
          undefined,
        );
        expect(result.success).toBe(false);
        expect(rows).toContainEqual(
          expect.objectContaining({
            level: "error",
            message: "callApi: non-JSON response",
            metadata: expect.arrayContaining([
              expect.objectContaining({
                status: 200,
                bodyReadEvidence: expect.objectContaining(evidence),
              }),
            ]),
          }),
        );
        expect(JSON.stringify(rows)).not.toContain("fixturePrivateValue");
      }
    } finally {
      queuedResponses.length = 0;
    }
  });

  it("reports a non-API HTTP status while a foreign body is still open", async () => {
    const { callApi } = await import("./call-api");
    const rows: LogRow[] = [];
    let cancelled = false;
    const body = new ReadableStream<Uint8Array>({
      start(controller): void {
        controller.enqueue(
          new TextEncoder().encode(
            `<html><title>fixturePrivateValue</title>${" ".repeat(20_000)}`,
          ),
        );
      },
      cancel(): void {
        cancelled = true;
      },
    });
    const responseRequestId = "e591ed87-f9b3-4f4f-b16f-992ad06ec725";
    const response = new Response(body, {
      status: 200,
      headers: {
        "content-type": "text/html",
        [REQUEST_ID_HEADER_NAME]: responseRequestId,
      },
    });
    Object.defineProperty(response, "url", {
      value: "https://filter.example/private/fixturePrivateValue",
    });
    queuedResponses.push(response);

    try {
      const result = await callApi<CreateApiEndpointAny>(
        creditsDefinition.GET,
        recordingLogger(rows),
        {
          isPublic: true,
          leadId: "00000000-0000-4000-8000-000000000002",
          roles: [],
        },
        "en-GLOBAL",
        undefined,
        undefined,
      );
      expect(result.success).toBe(false);
      expect(cancelled).toBe(true);
      const failure = rows.find(
        (row) => row.message === "callApi: non-JSON response",
      );
      expect(failure && requestIdsOf(failure)).toContain(
        sentHeaders.at(-1)?.[REQUEST_ID_HEADER_NAME],
      );
      expect(JSON.stringify(rows)).not.toContain("fixturePrivateValue");
      expect(JSON.stringify(rows)).not.toContain("filter.example");
      expect(failure).toMatchObject({
        level: "error",
        metadata: expect.arrayContaining([
          expect.objectContaining({
            status: 200,
            responseRequestId,
            responseUrl: "different-origin",
            bodyReadEvidence: expect.objectContaining({
              outcome: "preview",
              containsTitle: true,
              sampledBytes: 20_000,
              reachedEnd: false,
            }),
          }),
        ]),
      });
    } finally {
      queuedResponses.length = 0;
    }
  });

  afterAll(() => {
    globalThis.fetch = originalFetch;
  });

  it("joins a failed HTTP response validation to the responding request", async () => {
    const { callApi } = await import("./call-api");
    const rows: LogRow[] = [];
    const responseRequestId = "e591ed87-f9b3-4f4f-b16f-992ad06ec725";
    queuedResponses.push(
      Response.json(
        { success: true, data: null },
        { headers: { [REQUEST_ID_HEADER_NAME]: responseRequestId } },
      ),
    );

    try {
      const result = await callApi<CreateApiEndpointAny>(
        creditsDefinition.GET,
        recordingLogger(rows),
        {
          isPublic: true,
          leadId: "00000000-0000-4000-8000-000000000002",
          roles: [],
        },
        "en-GLOBAL",
        undefined,
        undefined,
      );
      expect(result).toMatchObject({
        success: false,
        errorType: { errorKey: "errorTypes.validation_error" },
      });
      for (const message of [
        "Validation error details",
        "callApi: response failed schema validation: credits/GET",
      ]) {
        expect(rows).toContainEqual(
          expect.objectContaining({
            level: "error",
            message,
            metadata: expect.arrayContaining([
              expect.objectContaining({
                responseValidationDetail: expect.objectContaining({
                  bodyKind: "null",
                  phase: "rejected",
                  responseRequestId,
                  status: 200,
                }),
              }),
            ]),
          }),
        );
      }
    } finally {
      queuedResponses.length = 0;
    }
  });

  it("names the top-level fields of a rejected object body, never ids", async () => {
    // Prod pfiRBu (2026-12-08): a 200 lacked a field its build always returns.
    const { callApi } = await import("./call-api");
    const rows: LogRow[] = [];
    queuedResponses.push(
      Response.json({
        success: true,
        data: {
          total: "not-a-number",
          "00000000-0000-4000-8000-000000000009": true,
        },
      }),
    );

    try {
      await callApi<CreateApiEndpointAny>(
        creditsDefinition.GET,
        recordingLogger(rows),
        {
          isPublic: true,
          leadId: "00000000-0000-4000-8000-000000000002",
          roles: [],
        },
        "en-GLOBAL",
        undefined,
        undefined,
      );
      expect(rows).toContainEqual(
        expect.objectContaining({
          message: "callApi: response failed schema validation: credits/GET",
          metadata: expect.arrayContaining([
            expect.objectContaining({
              responseValidationDetail: expect.objectContaining({
                bodyKind: "object",
                bodyKeys: ["total"],
              }),
            }),
          ]),
        }),
      );
    } finally {
      queuedResponses.length = 0;
    }
  });

  it("records an unattributed empty tracking reply without replaying the POST", async () => {
    const { callApi } = await import("./call-api");
    const userAgent = spyOn(media, "getUserAgent").mockReturnValue(
      "Mozilla/5.0 HiBrowser/v3.00.12.02 UWS/ Mobile Safari/537.36",
    );
    const rows: LogRow[] = [];
    const before = sentHeaders.length;
    queuedResponses.push(
      Response.json({}, { headers: { "content-length": "2" } }),
    );

    try {
      const result = await callApi<CreateApiEndpointAny>(
        trackingDefinition.POST,
        recordingLogger(rows),
        {
          isPublic: true,
          leadId: "00000000-0000-4000-8000-000000000002",
          roles: [],
        },
        "en-GLOBAL",
        { engagementType: EngagementTypes.CONSENT_SHOWN },
        undefined,
      );

      expect(result.success).toBe(false);
      expect(sentHeaders.length - before).toBe(1);
      expect(rows).toContainEqual(
        expect.objectContaining({
          level: "error",
          message: "Endpoint call failed: leads/tracking/POST",
          metadata: expect.arrayContaining([
            expect.objectContaining({
              trackingReceipt: "unattributed-empty-json",
              trackingBrowser: "HiBrowser",
              malformedResponseShape: expect.objectContaining({
                responseHeaderCount: 2,
                declaredLengthBytes: 2,
              }),
            }),
          ]),
        }),
      );
    } finally {
      userAgent.mockRestore();
      queuedResponses.length = 0;
    }
  });

  it.each([true, false])(
    "retries an unconfirmed idempotent onboarding write once (confirmed: %s)",
    async (confirmed) => {
      const { callApi } = await import("./call-api");
      const originalIsBrowser = platform.isBrowser;
      platform.isBrowser = true;
      const currentPath = spyOn(location, "getCurrentPathname").mockReturnValue(
        "/en-GLOBAL/threads/incognito/new",
      );
      const currentOrigin = spyOn(location, "getCurrentOrigin").mockReturnValue(
        new URL(coreClientEnv.NEXT_PUBLIC_APP_URL).origin,
      );
      const dom = await import("next-vibe/ui/lib/dom");
      const visibility = spyOn(dom, "getVisibilityState").mockReturnValue(
        "visible",
      );
      const online = spyOn(media, "isOnline").mockReturnValue(true);
      const rows: LogRow[] = [];
      const reportedIds: string[] = [];
      const before = sentHeaders.length;
      const emptyReply = (): Response =>
        Response.json({}, { headers: { "content-length": "2" } });
      queuedResponses.push(
        emptyReply(),
        confirmed
          ? Response.json({
              success: true,
              data: trackingDefinition.POST.examples.responses?.default,
            })
          : emptyReply(),
      );

      try {
        const result = await callApi<CreateApiEndpointAny>(
          trackingDefinition.POST,
          recordingLogger(rows),
          {
            isPublic: true,
            leadId: "00000000-0000-4000-8000-000000000002",
            roles: [],
          },
          "en-GLOBAL",
          {
            engagementType: EngagementTypes.FORM_SUBMIT,
            metadata: {
              formType: "onboarding",
              customData: {
                clientRequestId: "00000000-0000-4000-8000-000000000003",
              },
            },
          },
          undefined,
          undefined,
          {
            retryIdempotentTransport: true,
            onTransportFailureReported: (id) => {
              reportedIds.push(id);
            },
          },
        );

        expect(result.success).toBe(confirmed);
        expect(sentHeaders.length - before).toBe(2);
        expect(sentBodies[before]).toBe(sentBodies[before + 1]);
        expect(sentKeepalive.slice(before)).toEqual([true, undefined]);
        const firstRequestId = sentHeaders[before]?.[REQUEST_ID_HEADER_NAME];
        const retryRequestId =
          sentHeaders[before + 1]?.[REQUEST_ID_HEADER_NAME];
        expect(firstRequestId).not.toBe(retryRequestId);
        expect(rows).toContainEqual(
          expect.objectContaining({
            level: "error",
            message: "Endpoint call failed: leads/tracking/POST",
            metadata: expect.arrayContaining([
              expect.objectContaining({
                trackingReceipt: "unattributed-empty-json",
                requestId: firstRequestId,
                retryRequestId,
                retryOutcome: confirmed ? "succeeded" : "failed",
              }),
            ]),
          }),
        );
        // A matching opaque resend belongs to the same diagnostic. It does
        // not identify which layer supplied the response.
        expect(rows.filter((row) => row.level === "error").length).toBe(1);
        if (!confirmed && retryRequestId !== undefined) {
          expect(reportedIds).toContain(retryRequestId);
        }
      } finally {
        platform.isBrowser = originalIsBrowser;
        currentPath.mockRestore();
        currentOrigin.mockRestore();
        visibility.mockRestore();
        online.mockRestore();
        queuedResponses.length = 0;
      }
    },
  );

  it("does not resend an engagement when its app receipt arrived before the body was lost", async () => {
    const { callApi } = await import("./call-api");
    const { OperationalOutcome } =
      await import("../../logger/operational-outcomes");
    const dom = await import("next-vibe/ui/lib/dom");
    const visibility = spyOn(dom, "getVisibilityState").mockReturnValue(
      "visible",
    );
    const online = spyOn(media, "isOnline").mockReturnValue(true);
    const rows: LogRow[] = [];
    const before = sentHeaders.length;

    try {
      const result = await callApi<CreateApiEndpointAny>(
        engagementDefinition.POST,
        recordingLogger(rows),
        {
          isPublic: true,
          leadId: "00000000-0000-4000-8000-000000000002",
          roles: [],
        },
        "en-GLOBAL",
        { engagementType: EngagementTypes.CREDIT_WALL },
        undefined,
        (id) => {
          const body = new ReadableStream<Uint8Array>({
            start(controller): void {
              controller.error(new TypeError("Failed to fetch"));
            },
          });
          queuedResponses.push(
            new Response(body, {
              status: 200,
              headers: {
                "content-type": "application/json",
                [REQUEST_ID_HEADER_NAME]: id,
              },
            }),
          );
        },
        { retryIdempotentTransport: true },
      );

      expect(sentHeaders.length - before).toBe(1);
      expect(result).toMatchObject({
        success: false,
        lostResponseAdmitted: true,
      });
      expect(rows.filter((row) => row.level === "error")).toHaveLength(0);
      expect(rows).toContainEqual(
        expect.objectContaining({
          level: "info",
          message: OperationalOutcome.HTTP_WRITE_ADMITTED_RESPONSE_LOST,
        }),
      );
    } finally {
      visibility.mockRestore();
      online.mockRestore();
      queuedResponses.length = 0;
    }
  });

  it("reports an edge upload rejection with the request body size", async () => {
    const { callApi } = await import("./call-api");
    const rows: LogRow[] = [];
    const request = { engagementType: EngagementTypes.WEBSITE_VISIT };
    queuedResponses.push(
      new Response("Request Entity Too Large", { status: 413 }),
    );

    try {
      const result = await callApi<CreateApiEndpointAny>(
        trackingDefinition.POST,
        recordingLogger(rows),
        {
          isPublic: true,
          leadId: "00000000-0000-4000-8000-000000000002",
          roles: [],
        },
        "en-GLOBAL",
        request,
        undefined,
      );
      expect(result).toMatchObject({
        success: false,
        message:
          "The server rejected this upload as too large. Remove or shrink files and try again.",
      });
      expect(rows).toContainEqual(
        expect.objectContaining({
          level: "error",
          message: "callApi: non-JSON response",
          metadata: expect.arrayContaining([
            expect.objectContaining({
              status: 413,
              requestBodyKind: "json",
              requestBodySize: JSON.stringify(request).length,
            }),
          ]),
        }),
      );
    } finally {
      queuedResponses.length = 0;
    }
  });

  it("sends the CSRF cookie header for a visit POST and omits it for a read", async () => {
    const { callApi } = await import("./call-api");
    const getCookie = spyOn(cookies, "getCookie").mockResolvedValue(
      "fixture-csrf-token",
    );
    const logger = recordingLogger([]);
    const user: JWTPublicPayloadType = {
      isPublic: true,
      leadId: "00000000-0000-4000-8000-000000000002",
      roles: [],
    };
    try {
      await callApi<CreateApiEndpointAny>(
        trackingDefinition.POST,
        logger,
        user,
        "en-GLOBAL",
        { engagementType: EngagementTypes.WEBSITE_VISIT },
        undefined,
      );
      expect(getCookie.mock.calls[0]?.[0]).toBe(CSRF_TOKEN_COOKIE_NAME);
      expect(sentHeaders.at(-1)?.[CSRF_TOKEN_HEADER_NAME]).toBe(
        "fixture-csrf-token",
      );
      getCookie.mockClear();
      await callApi<CreateApiEndpointAny>(
        creditsDefinition.GET,
        logger,
        user,
        "en-GLOBAL",
        undefined,
        undefined,
      );
      expect(getCookie).not.toHaveBeenCalled();
      expect(sentHeaders.at(-1)?.[CSRF_TOKEN_HEADER_NAME]).toBeUndefined();
    } finally {
      getCookie.mockRestore();
    }
  });

  it("never lets the browser answer a read from its HTTP cache", async () => {
    // Prod 3bc1c76a/77310e5b: a 200 with someone else's request id and a
    // pre-12-07 body shape. Native fetch polyfills turn no-store into a query.
    const { callApi } = await import("./call-api");
    const originalIsBrowser = platform.isBrowser;
    const currentPath = spyOn(location, "getCurrentPathname").mockReturnValue(
      "/en-US/threads/private/new",
    );
    const currentOrigin = spyOn(location, "getCurrentOrigin").mockReturnValue(
      new URL(coreClientEnv.NEXT_PUBLIC_APP_URL).origin,
    );
    const user: JWTPublicPayloadType = {
      isPublic: true,
      leadId: "00000000-0000-4000-8000-000000000002",
      roles: [],
    };
    try {
      platform.isBrowser = true;
      await callApi<CreateApiEndpointAny>(
        creditsDefinition.GET,
        recordingLogger([]),
        user,
        "en-GLOBAL",
        undefined,
        undefined,
      );
      expect(sentCache.at(-1)).toBe("no-store");
      platform.isBrowser = false;
      await callApi<CreateApiEndpointAny>(
        creditsDefinition.GET,
        recordingLogger([]),
        user,
        "en-GLOBAL",
        undefined,
        undefined,
      );
      expect(sentCache.at(-1)).toBeUndefined();
    } finally {
      platform.isBrowser = originalIsBrowser;
      currentPath.mockRestore();
      currentOrigin.mockRestore();
    }
  });

  it("refreshes the tab only for a correlated web vitals guest recovery", async () => {
    const { callApi } = await import("./call-api");
    const originalIsBrowser = platform.isBrowser;
    platform.isBrowser = true;
    const currentOrigin = spyOn(location, "getCurrentOrigin").mockReturnValue(
      new URL(coreClientEnv.NEXT_PUBLIC_APP_URL).origin,
    );
    const currentPath = spyOn(location, "getCurrentPathname").mockReturnValue(
      "/en-US/threads/incognito/new",
    );
    const getCookie = spyOn(cookies, "getCookie").mockResolvedValue(
      "fixture-csrf-token",
    );
    const proof = spyOn(
      resourceDiagnostics,
      "guestDocumentProof",
    ).mockReturnValue("fixture-guest-document-proof");
    const recovered = mock(() => undefined);
    const stop = onGuestLeadRecovered(recovered);
    const user = {
      isPublic: true,
      leadId: "00000000-0000-4000-8000-000000000003",
      roles: [],
    } satisfies JWTPublicPayloadType;
    try {
      for (const [hasMarker, echoed] of [
        [false, true],
        [true, false],
        [true, true],
      ]) {
        const reply = recordedResponse();
        if (hasMarker) {
          reply.headers.set(
            "server-timing",
            `edge;dur=1, ${GUEST_LEAD_RECOVERED_TIMING_METRIC}`,
          );
        }
        queuedResponses.push(reply);
        await callApi<CreateApiEndpointAny>(
          webVitalsDefinition.POST,
          recordingLogger([]),
          user,
          "en-US",
          webVitalsDefinition.POST.examples.requests?.default,
          undefined,
          (requestId) => {
            if (echoed) {
              reply.headers.set(REQUEST_ID_HEADER_NAME, requestId);
            }
          },
        );
        expect(sentHeaders.at(-1)?.[CSRF_TOKEN_HEADER_NAME]).toBe(
          "fixture-csrf-token",
        );
        expect(sentHeaders.at(-1)?.[GUEST_DOCUMENT_PROOF_HEADER]).toBe(
          "fixture-guest-document-proof",
        );
        expect(recovered).toHaveBeenCalledTimes(hasMarker && echoed ? 1 : 0);
      }
    } finally {
      stop();
      proof.mockRestore();
      getCookie.mockRestore();
      currentPath.mockRestore();
      currentOrigin.mockRestore();
      platform.isBrowser = originalIsBrowser;
      queuedResponses.length = 0;
    }
  });

  it("refreshes the chat identity only for a matching settings refusal", async () => {
    const { callApi } = await import("./call-api");
    const originalIsBrowser = platform.isBrowser;
    platform.isBrowser = true;
    const currentOrigin = spyOn(location, "getCurrentOrigin").mockReturnValue(
      new URL(coreClientEnv.NEXT_PUBLIC_APP_URL).origin,
    );
    const currentPath = spyOn(location, "getCurrentPathname").mockReturnValue(
      "/en-US/threads/incognito/new",
    );
    const refresh = spyOn(location, "reloadPage").mockImplementation(
      () => undefined,
    );
    const user = {
      isPublic: false,
      id: "00000000-0000-4000-8000-000000000004",
      leadId: "00000000-0000-4000-8000-000000000003",
      roles: [],
    } satisfies JwtPrivatePayloadType;
    try {
      for (const echoesRequestId of [false, true]) {
        const reply = Response.json(
          { success: false, error: "invalid_identity" },
          {
            status: 401,
            headers: { "server-timing": CHAT_SETTINGS_IDENTITY_MISSING_METRIC },
          },
        );
        queuedResponses.push(reply);
        const result = await callApi<CreateApiEndpointAny>(
          chatSettingsDefinition.GET,
          recordingLogger([]),
          user,
          "en-US",
          undefined,
          undefined,
          (requestId) => {
            if (echoesRequestId) {
              reply.headers.set(REQUEST_ID_HEADER_NAME, requestId);
            }
          },
        );
        expect(result.success).toBe(false);
        expect(refresh).toHaveBeenCalledTimes(echoesRequestId ? 1 : 0);
      }
    } finally {
      refresh.mockRestore();
      currentOrigin.mockRestore();
      currentPath.mockRestore();
      platform.isBrowser = originalIsBrowser;
      queuedResponses.length = 0;
    }
  });

  it("sends telemetry and every resend-safe write with keepalive on a visible page", async () => {
    const { callApi } = await import("./call-api");
    const originalIsBrowser = platform.isBrowser;
    platform.isBrowser = true;
    const currentPath = spyOn(location, "getCurrentPathname").mockReturnValue(
      "/en-US/story",
    );
    const currentOrigin = spyOn(location, "getCurrentOrigin").mockReturnValue(
      new URL(coreClientEnv.NEXT_PUBLIC_APP_URL).origin,
    );
    const build = spyOn(chunkReload, "currentBuildId").mockReturnValue(
      "33xwzN6MC7WA7joTPPxPw",
    );
    const documentEdgeRequestId = "00000000-0000-4000-8000-000000000005";
    const navigation = spyOn(
      resourceDiagnostics,
      "navigationTimingEvidence",
    ).mockReturnValue({
      documentEdgeTimingNode: "s1",
      documentEdgeRequestId,
      documentProxyTimingStage: null,
      documentNavigationType: "navigate",
      documentNavigationPath: "/en-US/story",
    });
    const documentLead = spyOn(
      resourceDiagnostics,
      "documentLeadTimingEvidence",
    ).mockReturnValue("cookie-set");
    const user = {
      isPublic: true,
      leadId: "00000000-0000-4000-8000-000000000003",
      roles: [],
    } satisfies JWTPublicPayloadType;
    try {
      const before = sentKeepalive.length;
      queuedResponses.push(recordedResponse(), recordedResponse());
      await callApi<CreateApiEndpointAny>(
        webVitalsDefinition.POST,
        recordingLogger([]),
        user,
        "en-US",
        webVitalsDefinition.POST.examples.requests?.default,
        undefined,
      );
      await callApi<CreateApiEndpointAny>(
        trackingDefinition.POST,
        recordingLogger([]),
        user,
        "en-US",
        { engagementType: EngagementTypes.WEBSITE_VISIT },
        undefined,
      );
      queuedResponses.push(recordedResponse());
      await callApi<CreateApiEndpointAny>(
        signupDefinition.PATCH,
        recordingLogger([]),
        user,
        "en-US",
        { pendingId: "00000000-0000-4000-8000-000000000004" },
        undefined,
      );
      // Confirming a signup code has no idempotency key: never sent twice.
      expect(sentKeepalive.slice(before)).toEqual([true, true, undefined]);
      // These small writes must finish even if the visible page leaves.
      queuedResponses.push(
        recordedResponse(),
        recordedResponse(),
        recordedResponse(),
      );
      const beforePageExitWrites = sentKeepalive.length;
      await callApi<CreateApiEndpointAny>(
        logoutDefinition.POST,
        recordingLogger([]),
        user,
        "en-US",
        {},
        undefined,
      );
      await callApi<CreateApiEndpointAny>(
        cancelDefinition.POST,
        recordingLogger([]),
        user,
        "en-US",
        { threadId: "00000000-0000-4000-8000-000000000004" },
        undefined,
      );
      await callApi<CreateApiEndpointAny>(
        favoriteDeleteBatchDefinition.POST,
        recordingLogger([]),
        {
          isPublic: false,
          id: "00000000-0000-4000-8000-000000000005",
          leadId: user.leadId,
          roles: [],
        },
        "en-US",
        { ids: ["favorite"] },
        undefined,
      );
      expect(sentKeepalive.slice(beforePageExitWrites)).toEqual([
        true,
        true,
        true,
      ]);
      // A chat message reaches the server when the page closes behind it. An
      // incognito chat ends with its page.
      const beforeSends = sentKeepalive.length;
      const send = streamDefinition.POST.examples.requests.default;
      for (const rootFolderId of [
        DefaultFolderId.PRIVATE,
        DefaultFolderId.INCOGNITO,
      ]) {
        queuedResponses.push(recordedResponse());
        await callApi<CreateApiEndpointAny>(
          streamDefinition.POST,
          recordingLogger([]),
          user,
          "en-US",
          { ...send, rootFolderId },
          undefined,
        );
      }
      expect(sentKeepalive.slice(beforeSends)).toEqual([true, undefined]);
      expect(
        sentHeaders
          .slice(before, beforePageExitWrites)
          .map((headers) => headers[PAGE_BUILD_HEADER_NAME]),
      ).toEqual(Array<string>(3).fill("33xwzN6MC7WA7joTPPxPw"));
      expect(
        sentHeaders
          .slice(before, beforePageExitWrites)
          .map((headers) => headers[DOCUMENT_EDGE_REQUEST_HEADER]),
      ).toEqual(Array<string>(3).fill(documentEdgeRequestId));
      expect(
        sentHeaders
          .slice(before, beforePageExitWrites)
          .map((headers) => headers[DOCUMENT_LEAD_HEADER]),
      ).toEqual(Array<string>(3).fill("cookie-set"));

      const failures: LogRow[] = [];
      fetchFailures = 1;
      await callApi<CreateApiEndpointAny>(
        trackingDefinition.POST,
        recordingLogger(failures),
        user,
        "en-US",
        { engagementType: EngagementTypes.WEBSITE_VISIT },
        undefined,
      );
      const failure = failures.find(
        ({ message }) => message === "Endpoint transport failed: POST request",
      );
      expect(failure?.metadata).toContainEqual(
        expect.objectContaining({
          reportedPageBuildId: sentHeaders.at(-1)?.[PAGE_BUILD_HEADER_NAME],
          responseReceived: false,
        }),
      );
    } finally {
      platform.isBrowser = originalIsBrowser;
      currentPath.mockRestore();
      currentOrigin.mockRestore();
      build.mockRestore();
      navigation.mockRestore();
      documentLead.mockRestore();
      fetchFailures = 0;
      queuedResponses.length = 0;
    }
  });

  it("keeps all keepalive bodies in flight inside the browser's shared budget", async () => {
    const { callApi } = await import("./call-api");
    const originalIsBrowser = platform.isBrowser;
    platform.isBrowser = true;
    const currentPath = spyOn(location, "getCurrentPathname").mockReturnValue(
      "/en-US/story",
    );
    const currentOrigin = spyOn(location, "getCurrentOrigin").mockReturnValue(
      new URL(coreClientEnv.NEXT_PUBLIC_APP_URL).origin,
    );
    const removeFavorites = (): ReturnType<typeof callApi> =>
      callApi<CreateApiEndpointAny>(
        favoriteDeleteBatchDefinition.POST,
        recordingLogger([]),
        {
          isPublic: false,
          id: "00000000-0000-4000-8000-000000000005",
          leadId: "00000000-0000-4000-8000-000000000003",
          roles: [],
        },
        "en-US",
        { ids: ["f".repeat(12_000)] },
        undefined,
      );
    try {
      const before = sentKeepalive.length;
      queuedResponses.push(
        recordedResponse(),
        recordedResponse(),
        recordedResponse(),
      );
      // Past 64 KB together the browser refuses the second one outright.
      await Promise.all([removeFavorites(), removeFavorites()]);
      expect(sentKeepalive.slice(before)).toEqual([true, undefined]);
      await removeFavorites();
      expect(sentKeepalive.at(-1)).toBe(true);
    } finally {
      platform.isBrowser = originalIsBrowser;
      currentPath.mockRestore();
      currentOrigin.mockRestore();
      queuedResponses.length = 0;
    }
  });

  it("records the allowlisted metric on a failed funnel write", async () => {
    const { callApi } = await import("./call-api");
    const user = {
      isPublic: true,
      leadId: "00000000-0000-4000-8000-000000000003",
      roles: [],
    } satisfies JWTPublicPayloadType;
    for (const metric of ["clicked", "unexpected-input"]) {
      const rows: LogRow[] = [];
      fetchFailures = 1;
      try {
        await callApi<CreateApiEndpointAny>(
          funnelDefinition.POST,
          recordingLogger(rows),
          user,
          "en-US",
          { metric, stage: "limited", prompt: "signup" },
          undefined,
        );
        const failure = rows.find(
          ({ message }) =>
            message === "Endpoint transport failed: POST request",
        );
        expect(failure?.level).toBe("error");
        if (metric === "clicked") {
          expect(failure?.metadata).toContainEqual(
            expect.objectContaining({ funnelMetric: "clicked" }),
          );
        } else {
          expect(JSON.stringify(failure?.metadata)).not.toContain(metric);
        }
      } finally {
        fetchFailures = 0;
      }
    }
  });

  it("holds a lost write's report while its caller resends it", async () => {
    const { callApi } = await import("./call-api");
    const { armLostWriteHold, settleLostWrite } =
      await import("./lost-write-report");
    const { OperationalOutcome } =
      await import("../../logger/operational-outcomes");
    const user = {
      isPublic: true,
      leadId: "00000000-0000-4000-8000-000000000003",
      roles: [],
    } satisfies JWTPublicPayloadType;
    const lose = async (rows: LogRow[], signal: AbortSignal): Promise<void> => {
      fetchFailures = 1;
      try {
        await callApi<CreateApiEndpointAny>(
          funnelDefinition.POST,
          recordingLogger(rows),
          user,
          "en-US",
          { metric: "clicked", stage: "limited", prompt: "signup" },
          undefined,
          undefined,
          { signal },
        );
      } finally {
        fetchFailures = 0;
      }
    };
    const transportRow = (rows: LogRow[]): LogRow | undefined =>
      rows.find(
        ({ message }) =>
          message === "Endpoint transport failed: POST request" ||
          message === OperationalOutcome.HTTP_WRITE_RECOVERED_AFTER_LOSS,
      );

    const recovered: LogRow[] = [];
    const recoveredSignal = new AbortController().signal;
    armLostWriteHold(recoveredSignal);
    await lose(recovered, recoveredSignal);
    expect(transportRow(recovered)).toBeUndefined();
    settleLostWrite(recoveredSignal, {
      recovered: true,
      settledBy: "resend-succeeded",
    });
    expect(transportRow(recovered)?.level).toBe("info");

    const failed: LogRow[] = [];
    const failedSignal = new AbortController().signal;
    armLostWriteHold(failedSignal);
    await lose(failed, failedSignal);
    expect(transportRow(failed)).toBeUndefined();
    settleLostWrite(failedSignal, {
      recovered: false,
      settledBy: "resend-failed",
    });
    const failure = transportRow(failed);
    expect(failure?.level).toBe("error");
    expect(failure?.metadata).toContainEqual(
      expect.objectContaining({
        lostWriteAttempts: 1,
        lostWriteSettledBy: "resend-failed",
        lostWritePageUnloadedAfterStartMs: null,
      }),
    );

    // The caller gave the write back: it gets the evidence, no second row.
    const givenBack: LogRow[] = [];
    const givenBackSignal = new AbortController().signal;
    const reports: (LostWriteEvidence | null)[] = [];
    armLostWriteHold(givenBackSignal);
    await lose(givenBack, givenBackSignal);
    settleLostWrite(givenBackSignal, {
      recovered: false,
      settledBy: "given-back",
      report: (loss) => reports.push(loss),
    });
    expect(transportRow(givenBack)).toBeUndefined();
    expect(reports).toEqual([
      expect.objectContaining({
        lostWriteSettledBy: "given-back",
        failurePhase: "fetch",
        method: "POST",
        requestId: expect.any(String),
        error: expect.any(String),
      }),
    ]);
  });

  it("reports overlapping keepalive POST dispatches without the body", async () => {
    const { callApi } = await import("./call-api");
    const dom = await import("next-vibe/ui/lib/dom");
    const visibility = spyOn(dom, "getVisibilityState").mockReturnValue(
      "visible",
    );
    const origin = spyOn(location, "getCurrentOrigin").mockReturnValue(
      new URL(coreClientEnv.NEXT_PUBLIC_APP_URL).origin,
    );
    const path = spyOn(location, "getCurrentPathname").mockReturnValue(
      "/en-US/story",
    );
    const originalIsBrowser = platform.isBrowser;
    platform.isBrowser = true;
    const firstSent = Promise.withResolvers<void>();
    const secondSent = Promise.withResolvers<void>();
    const firstResponse = Promise.withResolvers<Response>();
    const secondResponse = Promise.withResolvers<Response>();
    const transport = spyOn(globalThis, "fetch")
      .mockImplementationOnce(
        Object.assign(
          () => {
            firstSent.resolve();
            return firstResponse.promise;
          },
          { preconnect: originalFetch.preconnect },
        ),
      )
      .mockImplementationOnce(
        Object.assign(
          () => {
            secondSent.resolve();
            return secondResponse.promise;
          },
          { preconnect: originalFetch.preconnect },
        ),
      );
    const user = {
      isPublic: true,
      leadId: "00000000-0000-4000-8000-000000000003",
      roles: [],
    } satisfies JWTPublicPayloadType;
    const source = "Résumé non-ASCII";
    const data = {
      engagementType: EngagementTypes.FORM_SUBMIT,
      metadata: { source },
    };
    const bodyBytes = new TextEncoder().encode(JSON.stringify(data)).byteLength;
    const send = (
      rows: LogRow[],
    ): ReturnType<typeof callApi<CreateApiEndpointAny>> =>
      callApi<CreateApiEndpointAny>(
        trackingDefinition.POST,
        recordingLogger(rows),
        user,
        "en-US",
        data,
        undefined,
      );
    const firstRows: LogRow[] = [];
    const secondRows: LogRow[] = [];
    try {
      const firstCall = send(firstRows);
      await firstSent.promise;
      const secondCall = send(secondRows);
      await secondSent.promise;

      firstResponse.reject(new TypeError("Failed to fetch"));
      expect((await firstCall).success).toBe(false);
      secondResponse.reject(new TypeError("Failed to fetch"));
      expect((await secondCall).success).toBe(false);
      expect(transport).toHaveBeenCalledTimes(2);
      for (const { rows, otherBytes } of [
        { rows: firstRows, otherBytes: 0 },
        { rows: secondRows, otherBytes: bodyBytes },
      ]) {
        const failure = rows.find(
          ({ message }) =>
            message === "Endpoint transport failed: POST request",
        );
        expect(failure?.metadata).toContainEqual(
          expect.objectContaining({
            fetchTimingCandidate: expect.objectContaining({
              dispatch: {
                overlappingSameResourceFetch: true,
                keepaliveBodyBytes: bodyBytes,
                otherPendingKeepaliveBodyBytes: otherBytes,
              },
            }),
          }),
        );
        expect(JSON.stringify(failure?.metadata)).not.toContain(source);
      }
    } finally {
      firstResponse.resolve(recordedResponse());
      secondResponse.resolve(recordedResponse());
      transport.mockRestore();
      origin.mockRestore();
      path.mockRestore();
      visibility.mockRestore();
      platform.isBrowser = originalIsBrowser;
    }
  });

  it.each([true, false])(
    "replays a POST only when the edge proves it was rejected before dispatch (%s)",
    async (rejectedBeforeDispatch) => {
      const { callApi } = await import("./call-api");
      const originalIsBrowser = platform.isBrowser;
      platform.isBrowser = true;
      const origin = spyOn(location, "getCurrentOrigin").mockReturnValue(
        new URL(coreClientEnv.NEXT_PUBLIC_APP_URL).origin,
      );
      const currentPath = spyOn(location, "getCurrentPathname").mockReturnValue(
        "/en-US/story",
      );
      const rows: LogRow[] = [];
      const before = sentHeaders.length;
      const edgeRequestId = "00000000-0000-4000-8000-000000000022";
      queuedResponses.push(
        Response.json(
          {
            success: false,
            message: "Service temporarily unavailable",
            errorType: {
              errorKey: "errorTypes.internal_error",
              errorCode: 503,
            },
          },
          {
            status: 503,
            headers: {
              "server-timing": `vibe-edge;desc="s2", vibe-edge-request;desc="${edgeRequestId}"`,
              ...(rejectedBeforeDispatch
                ? { "x-ha-request-outcome": "pre-dispatch" }
                : {}),
            },
          },
        ),
      );
      if (rejectedBeforeDispatch) {
        queuedResponses.push(
          Response.json({
            success: true,
            data: trackingDefinition.POST.examples.responses?.default,
          }),
        );
      }
      try {
        const result = await callApi<CreateApiEndpointAny>(
          trackingDefinition.POST,
          recordingLogger(rows),
          {
            isPublic: true,
            leadId: "00000000-0000-4000-8000-000000000002",
            roles: [],
          },
          "en-US",
          { engagementType: EngagementTypes.WEBSITE_VISIT },
          undefined,
        );
        expect(result.success).toBe(rejectedBeforeDispatch);
        const requestIds = sentHeaders
          .slice(before)
          .map((headers) => headers[REQUEST_ID_HEADER_NAME]);
        expect(requestIds).toHaveLength(rejectedBeforeDispatch ? 2 : 1);
        if (rejectedBeforeDispatch) {
          expect(requestIds[0]).toBe(requestIds[1]);
          expect(sentBodies[before]).toBe(sentBodies[before + 1]);
          expect(
            rows.filter(({ level }) => level === "error" || level === "warn"),
          ).toEqual([]);
          expect(rows).toContainEqual(
            expect.objectContaining({
              level: "info",
              message: "API request completed after edge admission retry",
            }),
          );
        } else {
          expect(rows.some(({ level }) => level === "error")).toBe(true);
        }
      } finally {
        platform.isBrowser = originalIsBrowser;
        origin.mockRestore();
        currentPath.mockRestore();
        queuedResponses.length = 0;
      }
    },
  );

  it("keeps the first admission response when the caller cancels backoff", async () => {
    const { callApi } = await import("./call-api");
    const originalIsBrowser = platform.isBrowser;
    platform.isBrowser = true;
    const origin = spyOn(location, "getCurrentOrigin").mockReturnValue(
      new URL(coreClientEnv.NEXT_PUBLIC_APP_URL).origin,
    );
    const path = spyOn(location, "getCurrentPathname").mockReturnValue(
      "/en-US/story",
    );
    const controller = new AbortController();
    const backoffStarted = Promise.withResolvers<void>();
    const listen = controller.signal.addEventListener.bind(controller.signal);
    const abortListener = spyOn(
      controller.signal,
      "addEventListener",
    ).mockImplementation(
      (
        type: string,
        listener: EventListenerOrEventListenerObject | null,
        options?: boolean | AddEventListenerOptions,
      ) => {
        if (listener !== null) {
          listen(type, listener, options);
        }
        if (type === "abort") {
          backoffStarted.resolve();
        }
      },
    );
    const before = sentHeaders.length;
    queuedResponses.push(
      Response.json(
        {
          success: false,
          message: "Service temporarily unavailable",
          errorType: { errorKey: "errorTypes.internal_error", errorCode: 503 },
        },
        {
          status: 503,
          headers: {
            "server-timing": 'vibe-edge;desc="s2"',
            "x-ha-request-outcome": "pre-dispatch",
          },
        },
      ),
    );
    try {
      const request = callApi<CreateApiEndpointAny>(
        trackingDefinition.POST,
        recordingLogger([]),
        { isPublic: true, leadId: crypto.randomUUID(), roles: [] },
        "en-US",
        { engagementType: EngagementTypes.WEBSITE_VISIT },
        undefined,
        undefined,
        { signal: controller.signal },
      );
      await backoffStarted.promise;
      controller.abort();
      expect(await request).toMatchObject({
        success: false,
        message: "Service temporarily unavailable",
      });
      expect(sentHeaders).toHaveLength(before + 1);
    } finally {
      controller.abort();
      abortListener.mockRestore();
      path.mockRestore();
      origin.mockRestore();
      platform.isBrowser = originalIsBrowser;
      queuedResponses.length = 0;
    }
  });

  it("resumes rejected browser error reports when the CSRF cookie becomes readable", async () => {
    const { callApi } = await import("./call-api");
    const token = spyOn(cookies, "getCookie").mockResolvedValue(null);
    const wasBrowser = platform.isBrowser;
    platform.isBrowser = true;
    const origin = spyOn(location, "getCurrentOrigin").mockReturnValue(
      new URL(coreClientEnv.NEXT_PUBLIC_APP_URL).origin,
    );
    const path = spyOn(location, "getCurrentPathname").mockReturnValue(
      "/en-GLOBAL/threads",
    );
    const log = recordingLogger([]);
    const user = { isPublic: true as const, leadId: "", roles: [] };
    const before = sentHeaders.length;
    const report = () =>
      callApi<CreateApiEndpointAny>(
        clientLogEndpoint,
        log,
        user,
        "en-GLOBAL",
        { level: "error", message: "fixture error report" },
        undefined,
        (id) => {
          if (sentHeaders.length === before) {
            queuedResponses.push(
              Response.json(
                {
                  success: false,
                  message: "CSRF validation failed",
                  errorType: {
                    errorKey: "errorTypes.forbidden",
                    errorCode: 403,
                  },
                },
                {
                  status: 403,
                  headers: {
                    [CSRF_REJECTED_HEADER_NAME]: "csrf_header_missing",
                    [REQUEST_ID_HEADER_NAME]: id,
                  },
                },
              ),
            );
          }
        },
      );
    try {
      expect(await report()).toMatchObject({ success: false });
      expect(await report()).toMatchObject({ success: false });
      expect(sentHeaders.length).toBe(before + 1);
      expect(sentHeaders[before]?.[CSRF_COOKIE_READABLE_HEADER_NAME]).toBe("0");
      expect(sentKeepalive[before]).toBe(true);
      token.mockResolvedValue("fixture-restored-token");
      queuedResponses.push(
        Response.json({ success: true, data: { ok: true } }),
      );
      expect(await report()).toMatchObject({ success: true });
      expect(sentHeaders.length).toBe(before + 2);
      expect(sentHeaders[before + 1]?.[CSRF_TOKEN_HEADER_NAME]).toBe(
        "fixture-restored-token",
      );
      expect(sentHeaders[before + 1]?.[CSRF_COOKIE_READABLE_HEADER_NAME]).toBe(
        "1",
      );
    } finally {
      token.mockRestore();
      origin.mockRestore();
      path.mockRestore();
      platform.isBrowser = wasBrowser;
    }
  });

  it.each([
    "recovered",
    "recovered-on-return",
    "wrong-request",
    "aborted",
    "still-unavailable",
    "read-still-unavailable",
  ])(
    "honors Retry-After for a correlated anonymous lookup refusal (%s)",
    async (outcome) => {
      const { callApi } = await import("./call-api");
      const dom = await import("next-vibe/ui/lib/dom");
      const originalIsBrowser = platform.isBrowser;
      platform.isBrowser = true;
      const origin = spyOn(location, "getCurrentOrigin").mockReturnValue(
        new URL(coreClientEnv.NEXT_PUBLIC_APP_URL).origin,
      );
      const currentPath = spyOn(location, "getCurrentPathname").mockReturnValue(
        "/en-US/story",
      );
      const visibility = spyOn(dom, "getVisibilityState").mockReturnValue(
        "visible",
      );
      const online = spyOn(media, "isOnline").mockReturnValue(true);
      const previousDocument = Object.getOwnPropertyDescriptor(
        globalThis,
        "document",
      );
      const documentEvents = new EventTarget();
      if (outcome === "recovered-on-return") {
        Object.defineProperty(globalThis, "document", {
          value: documentEvents,
          configurable: true,
        });
      }
      const reported = Promise.withResolvers<string>();
      const requests: Array<{ id: string | null; body: BodyInit | null }> = [];
      const preconnect = globalThis.fetch.preconnect;
      const transport = spyOn(globalThis, "fetch").mockImplementation(
        Object.assign(
          (
            _: string | URL | Request,
            options?: RequestInit,
          ): Promise<Response> => {
            const id = new Headers(options?.headers).get(
              REQUEST_ID_HEADER_NAME,
            );
            requests.push({ id, body: options?.body ?? null });
            if (requests.length > 1 && outcome.startsWith("recovered")) {
              return Promise.resolve(
                Response.json({
                  success: true,
                  data: trackingDefinition.POST.examples.responses?.default,
                }),
              );
            }
            return Promise.resolve(
              Response.json(
                {
                  success: false,
                  message: "Database error",
                  errorType: {
                    errorKey: "errorTypes.database_error",
                    errorCode: 503,
                  },
                },
                {
                  status: 503,
                  headers: {
                    "x-ha-lead-failure": "lookup:checkout",
                    "retry-after": "5",
                    "server-timing": `vibe-edge;desc="s2", ${leadFailureTimingHeader("lookup")}`,
                    [REQUEST_ID_HEADER_NAME]:
                      outcome === "wrong-request"
                        ? "different-request"
                        : (id ?? ""),
                  },
                },
              ),
            );
          },
          { preconnect },
        ),
      );
      const abort = new AbortController();
      const rows: LogRow[] = [];
      jest.useFakeTimers();
      try {
        const isRead = outcome === "read-still-unavailable";
        const request = callApi<CreateApiEndpointAny>(
          isRead ? creditsDefinition.GET : trackingDefinition.POST,
          recordingLogger(rows),
          {
            isPublic: true,
            leadId: "00000000-0000-4000-8000-000000000002",
            roles: [],
          },
          "en-US",
          isRead
            ? undefined
            : { engagementType: EngagementTypes.WEBSITE_VISIT },
          undefined,
          undefined,
          {
            onTransportFailureReported: reported.resolve,
            signal: abort.signal,
          },
        );
        expect(await reported.promise).toBe(requests[0]?.id ?? "");
        expect(requests).toHaveLength(1);
        if (outcome === "aborted") {
          abort.abort();
        } else if (outcome !== "wrong-request") {
          jest.advanceTimersByTime(4_999);
          await Promise.resolve();
          expect(requests).toHaveLength(1);
          if (outcome === "recovered-on-return") {
            visibility.mockReturnValue("hidden");
          }
          jest.advanceTimersByTime(1);
          if (outcome === "recovered-on-return") {
            await Promise.resolve();
            expect(requests).toHaveLength(1);
            visibility.mockReturnValue("visible");
            documentEvents.dispatchEvent(new Event("visibilitychange"));
          }
        }
        expect((await request).success).toBe(outcome.startsWith("recovered"));
        const retrySent =
          isRead ||
          outcome.startsWith("recovered") ||
          outcome === "still-unavailable";
        expect(requests).toHaveLength(retrySent ? 2 : 1);
        const firstError = rows.find(
          (row) =>
            row.message ===
            (isRead
              ? "Endpoint call failed: credits/GET"
              : "Endpoint call failed: leads/tracking/POST"),
        );
        expect(firstError?.level).toBe("error");
        const databasePhase = expect.objectContaining({
          leadDatabasePhase: "checkout",
        });
        if (outcome === "wrong-request") {
          expect(firstError?.metadata).not.toContainEqual(databasePhase);
        } else {
          expect(firstError?.metadata).toContainEqual(databasePhase);
        }
        if (retrySent) {
          expect(firstError?.metadata).toContainEqual(
            expect.objectContaining({
              endpointDispatched: false,
              retryAfterMs: 5_000,
            }),
          );
          expect(requests[1]?.id).not.toBe(requests[0]?.id);
          expect(requests[1]?.body).toBe(requests[0]?.body);
        }
      } finally {
        abort.abort();
        jest.useRealTimers();
        transport.mockRestore();
        origin.mockRestore();
        currentPath.mockRestore();
        visibility.mockRestore();
        online.mockRestore();
        if (outcome === "recovered-on-return") {
          if (previousDocument) {
            Object.defineProperty(globalThis, "document", previousDocument);
          } else {
            Reflect.deleteProperty(globalThis, "document");
          }
        }
        platform.isBrowser = originalIsBrowser;
      }
    },
  );

  it.each([
    {
      reason: "csrf_header_missing",
      initialToken: null,
      freshToken: null,
      cookieRecheck: "unreadable",
      sameOrigin: true,
    },
    {
      reason: "csrf_token_mismatch",
      initialToken: "fixture-initial-token",
      freshToken: "fixture-initial-token",
      cookieRecheck: "unchanged",
      sameOrigin: true,
    },
    {
      reason: "csrf_header_missing",
      initialToken: null,
      freshToken: "fixture-fresh-token",
      cookieRecheck: "changed",
      sameOrigin: true,
    },
    {
      reason: "csrf_header_missing",
      initialToken: null,
      freshToken: null,
      cookieRecheck: "unreadable",
      sameOrigin: false,
    },
  ])(
    "reports the visit CSRF refusal with cookie state $cookieRecheck and same origin $sameOrigin",
    async ({ reason, initialToken, freshToken, cookieRecheck, sameOrigin }) => {
      const { callApi } = await import("./call-api");
      const getCookie = spyOn(cookies, "getCookie")
        .mockResolvedValueOnce(initialToken)
        .mockResolvedValueOnce(freshToken);
      const originalIsBrowser = platform.isBrowser;
      platform.isBrowser = true;
      const currentOrigin = spyOn(location, "getCurrentOrigin").mockReturnValue(
        sameOrigin
          ? new URL(coreClientEnv.NEXT_PUBLIC_APP_URL).origin
          : "https://unrelated.example",
      );
      const currentPath = spyOn(location, "getCurrentPathname").mockReturnValue(
        "/en-GLOBAL",
      );
      const rows: LogRow[] = [];
      const edgeRequestId = "4b0c1d7e-8f1a-4c2b-9d3e-5f6a7b8c9d0e";
      const beforeFetch = sentHeaders.length;
      const retried = cookieRecheck === "changed";
      const refusal = (requestId: string): Response =>
        Response.json(
          {
            success: false,
            message: "CSRF validation failed",
            errorType: { errorKey: "errorTypes.forbidden", errorCode: 403 },
          },
          {
            status: 403,
            headers: {
              [CSRF_REJECTED_HEADER_NAME]: reason,
              [REQUEST_ID_HEADER_NAME]: requestId,
              "server-timing": `vibe-edge-request;desc="${edgeRequestId}"`,
            },
          },
        );
      try {
        const result = await callApi<CreateApiEndpointAny>(
          trackingDefinition.POST,
          recordingLogger(rows),
          {
            isPublic: true,
            leadId: "00000000-0000-4000-8000-000000000002",
            roles: [],
          },
          "en-GLOBAL",
          { engagementType: EngagementTypes.WEBSITE_VISIT },
          undefined,
          (id) => {
            queuedResponses.push(refusal(id));
            if (retried) {
              queuedResponses.push(refusal(id));
            }
          },
        );
        expect(result).toMatchObject({ success: false });
        const requests = sentHeaders.slice(beforeFetch);
        expect(requests).toHaveLength(retried ? 2 : 1);
        expect(requests[0]?.[CSRF_TOKEN_HEADER_NAME]).toBe(
          initialToken ?? undefined,
        );
        expect(requests[0]?.[CSRF_COOKIE_READABLE_HEADER_NAME]).toBe(
          sameOrigin ? (initialToken ? "1" : "0") : undefined,
        );
        if (retried) {
          expect(requests[1]?.[CSRF_RETRY_HEADER_NAME]).toBe("1");
          expect(requests[1]?.[CSRF_TOKEN_HEADER_NAME]).toBe(freshToken);
          expect(requests[1]?.[CSRF_COOKIE_READABLE_HEADER_NAME]).toBe("1");
        }
        const requestId = requests[0]?.[REQUEST_ID_HEADER_NAME];
        expect(rows).toContainEqual(
          expect.objectContaining({
            level: "warn",
            message: "Endpoint call rejected: leads/tracking/POST",
            metadata: expect.arrayContaining([
              expect.objectContaining({
                requestId,
                status: 403,
                csrfHeaderSent: retried || initialToken !== null,
                csrfRejectionReason: reason,
                csrfInitialResponseRequestId: requestId,
                csrfInitialHeaderSent: initialToken !== null,
                csrfInitialEdgeRequestId: edgeRequestId,
                csrfCookieRecheck: cookieRecheck,
              }),
            ]),
          }),
        );
        expect(JSON.stringify(rows)).not.toContain("fixture-initial-token");
        expect(JSON.stringify(rows)).not.toContain("fixture-fresh-token");
      } finally {
        platform.isBrowser = originalIsBrowser;
        currentOrigin.mockRestore();
        currentPath.mockRestore();
        getCookie.mockRestore();
        queuedResponses.length = 0;
      }
    },
  );

  it("distinguishes overlapping same-origin pre-request failures from sequential retries", async () => {
    const { describePreRequestFailure } = await import("./call-api");
    const first = { reportedAt: 9_000, noRequestStart: true };
    expect(describePreRequestFailure(true, 900, first)).toBe(
      "overlapping-no-request-start",
    );
    expect(describePreRequestFailure(true, 9_000, first)).toBe(
      "single-no-request-start",
    );
    expect(describePreRequestFailure(true, 900, undefined)).toBe(
      "single-no-request-start",
    );
    expect(
      describePreRequestFailure(true, 900, { ...first, noRequestStart: false }),
    ).toBe("single-no-request-start");
    expect(describePreRequestFailure(false, 900, first)).toBeUndefined();
  });

  it("reports a proxy error envelope without handing a malformed error to callers", async () => {
    const { callApi } = await import("./call-api");
    const rows: LogRow[] = [];
    malformedError = true;
    try {
      const result = await callApi<CreateApiEndpointAny>(
        creditsDefinition.GET,
        recordingLogger(rows),
        {
          isPublic: true,
          leadId: "00000000-0000-4000-8000-000000000002",
          roles: [],
        },
        "en-GLOBAL",
        undefined,
        undefined,
      );
      expect(result.success).toBe(false);
      expect(result.errorType?.errorKey).toBe("errorTypes.http_error");
      expect(
        rows.some(
          (row) =>
            row.level === "error" &&
            row.message.startsWith("Endpoint call failed"),
        ),
      ).toBe(true);
    } finally {
      malformedError = false;
    }
  });

  it.each([200, 403])(
    "records the shape of an unrecognized JSON %i without its values",
    async (status) => {
      const { callApi } = await import("./call-api");
      const rows: LogRow[] = [];
      queuedResponses.push(
        Response.json(
          {
            success: "fixture-private-value",
            message: "fixture-private-message",
            data: { privateField: "fixture-private-data" },
          },
          { status },
        ),
      );
      const result = await callApi<CreateApiEndpointAny>(
        webVitalsDefinition.POST,
        recordingLogger(rows),
        {
          isPublic: true,
          leadId: "00000000-0000-4000-8000-000000000003",
          roles: [],
        },
        "en-US",
        webVitalsDefinition.POST.examples.requests?.default,
        undefined,
      );
      expect(result.success).toBe(false);
      expect(rows).toContainEqual(
        expect.objectContaining({
          level: "error",
          message: "Endpoint call failed: analytics/web-vitals/POST",
          metadata: [
            expect.objectContaining({
              status,
              malformedResponseShape: {
                bodyKind: "object",
                bodyFieldCount: 3,
                successField: "non-boolean",
                hasData: true,
                hasError: false,
                hasErrorType: false,
                hasMessage: true,
                hasAppCors: false,
                hasHaUpstream: false,
                responseHeaderCount: 1,
                declaredLengthBytes: null,
                responseType: "default",
                responseUrl: "missing",
                timingPhase: "unavailable",
                timingStatus: null,
                timingSource: null,
                workerStartObserved: null,
              },
            }),
          ],
        }),
      );
      expect(JSON.stringify(rows)).not.toContain("fixture-private");
    },
  );

  it("resends a keyed write lost across each device sleep with the same key", async () => {
    // Prod a_YdKZQAtIFQSIjI 12-19 20:33: an iOS image generation was locked
    // 1.4 s in; its resend after the wake was locked again 1.5 s in. Both
    // losses surfaced on wake, already visible, and the second one was
    // reported while the first run had reached the server.
    const originalDocument = Object.getOwnPropertyDescriptor(
      globalThis,
      "document",
    );
    const originalWindow = Object.getOwnPropertyDescriptor(
      globalThis,
      "window",
    );
    Object.defineProperty(globalThis, "window", {
      configurable: true,
      value: new EventTarget(),
    });
    const events = new EventTarget();
    const doc = {
      visibilityState: "visible",
      addEventListener: events.addEventListener.bind(events),
      removeEventListener: events.removeEventListener.bind(events),
    };
    Object.defineProperty(globalThis, "document", {
      configurable: true,
      value: doc,
    });
    // The page's lifecycle record binds to this document, as at page load.
    const { pageLifecycle } = await import("../../logger/page-lifecycle");
    pageLifecycle();
    // The page is frozen a while into each attempt and resumes later.
    let now = 1_797_700_000_000;
    const clock = spyOn(Date, "now").mockImplementation(() => now);
    const lostOnWake = Object.assign(
      (): Promise<Response> => {
        now += 1_400;
        events.dispatchEvent(new Event("freeze"));
        now += 230_000;
        events.dispatchEvent(new Event("resume"));
        now += 5;
        return Promise.reject(new TypeError("Load failed"));
      },
      { preconnect: originalFetch.preconnect },
    );
    const keys: (string | undefined)[] = [];
    const transport = spyOn(globalThis, "fetch")
      .mockImplementationOnce(
        Object.assign(
          (_input: string | URL | Request, init?: RequestInit) => {
            keys.push(
              new Headers(init?.headers).get(IDEMPOTENCY_KEY_HEADER_NAME) ??
                undefined,
            );
            return lostOnWake();
          },
          { preconnect: originalFetch.preconnect },
        ),
      )
      .mockImplementationOnce(
        Object.assign(
          (_input: string | URL | Request, init?: RequestInit) => {
            keys.push(
              new Headers(init?.headers).get(IDEMPOTENCY_KEY_HEADER_NAME) ??
                undefined,
            );
            return lostOnWake();
          },
          { preconnect: originalFetch.preconnect },
        ),
      )
      .mockImplementationOnce(
        Object.assign(
          (_input: string | URL | Request, init?: RequestInit) => {
            keys.push(
              new Headers(init?.headers).get(IDEMPOTENCY_KEY_HEADER_NAME) ??
                undefined,
            );
            return Promise.resolve(
              Response.json({
                success: true,
                data: { recorded: true, notifyAt: null },
              }),
            );
          },
          { preconnect: originalFetch.preconnect },
        ),
      );
    try {
      const { callApi } = await import("./call-api");
      const rows: LogRow[] = [];
      const keyedFunnel: typeof funnelDefinition.POST = {
        ...funnelDefinition.POST,
        idempotencyKey: undefined,
      };
      const result = await callApi<CreateApiEndpointAny>(
        keyedFunnel,
        recordingLogger(rows),
        {
          isPublic: true,
          leadId: "00000000-0000-4000-8000-000000000003",
          roles: [],
        },
        "en-DE",
        {
          metric: "shown",
          stage: "prompt",
          prompt: "signup",
          clientEventId: "00000000-0000-4000-8000-000000000005",
        },
        undefined,
      );
      expect(result.success).toBe(true);
      expect(keys).toHaveLength(3);
      expect(typeof keys[0]).toBe("string");
      expect(new Set(keys).size).toBe(1);
      expect(rows.filter(({ level }) => level === "error")).toHaveLength(0);
    } finally {
      transport.mockRestore();
      clock.mockRestore();
      if (originalDocument) {
        Object.defineProperty(globalThis, "document", originalDocument);
      } else {
        Reflect.deleteProperty(globalThis, "document");
      }
      Object.defineProperty(
        globalThis,
        "window",
        originalWindow ?? { configurable: true, value: undefined },
      );
    }
  });

  it("skips the lead-bound onboarding write on a crawler document", async () => {
    const { trackOnboarding } =
      await import("../../agent/ai-stream/stream/widget/selector/selector-onboarding/track");
    const querySelector = mock(() => ({ content: "1" }));
    const locationRead = spyOn(location, "getCurrentUrl");
    const rows: LogRow[] = [];
    Object.defineProperty(globalThis, "document", {
      configurable: true,
      value: { querySelector },
    });
    try {
      trackOnboarding(recordingLogger(rows), "shown", { mode: "full" });
      expect(querySelector).toHaveBeenCalledWith(
        'meta[name="vibe-verified-crawler"][content="1"]',
      );
      expect(locationRead).not.toHaveBeenCalled();
      expect(rows).toEqual([]);
    } finally {
      Reflect.deleteProperty(globalThis, "document");
      locationRead.mockRestore();
    }
  });

  it("records the onboarding step on its one no-response transport error", async () => {
    const { trackOnboarding } =
      await import("../../agent/ai-stream/stream/widget/selector/selector-onboarding/track");
    const url = spyOn(location, "getCurrentUrl").mockReturnValue(
      "https://app.example/en-US",
    );
    const rows: LogRow[] = [];
    const logger = recordingLogger(rows);
    const report = Promise.withResolvers<void>();
    try {
      fetchFailures = 1;
      trackOnboarding(
        {
          ...logger,
          error: (message, ...metadata): void => {
            logger.error(message, ...metadata);
            if (message === "Endpoint transport failed: POST request") {
              report.resolve();
            }
          },
        },
        "dismissed",
        { mode: "full" },
      );
      await report.promise;
      await nextTurn();
      const failures = rows.filter(
        ({ level }) => level === "error" || level === "warn",
      );
      expect(failures).toEqual([
        expect.objectContaining({
          level: "error",
          message: "Endpoint transport failed: POST request",
          metadata: expect.arrayContaining([
            expect.objectContaining({
              trackingEngagementType: EngagementTypes.FORM_SUBMIT,
              requestId: sentHeaders.at(-1)?.[REQUEST_ID_HEADER_NAME],
              status: null,
            }),
            { onboardingEvent: "dismissed", onboardingMode: "full" },
          ]),
        }),
      ]);
      expect(sentHeaders.at(-1)?.[REQUEST_ID_HEADER_NAME]).toBeDefined();
      expect(JSON.stringify(failures)).not.toContain(
        "https://app.example/en-US",
      );
    } finally {
      fetchFailures = 0;
      url.mockRestore();
    }
  });

  it("keeps the onboarding warning when the endpoint responded with a refusal", async () => {
    const { trackOnboarding } =
      await import("../../agent/ai-stream/stream/widget/selector/selector-onboarding/track");
    const url = spyOn(location, "getCurrentUrl").mockReturnValue(
      "https://app.example/en-US",
    );
    const dom = await import("next-vibe/ui/lib/dom");
    const visibility = spyOn(dom, "getVisibilityState").mockReturnValue(
      "visible",
    );
    const rows: LogRow[] = [];
    const logger = recordingLogger(rows);
    const report = Promise.withResolvers<void>();
    try {
      refusalStatus = 409;
      trackOnboarding(
        {
          ...logger,
          warn: (message, ...metadata): void => {
            logger.warn(message, ...metadata);
            if (message === "Onboarding tracking write unconfirmed") {
              report.resolve();
            }
          },
        },
        "shown",
        { mode: "arrival" },
      );
      await report.promise;
      expect(rows.at(-1)?.metadata).toContainEqual(
        expect.objectContaining({
          requestId: sentHeaders.at(-1)?.[REQUEST_ID_HEADER_NAME],
          event: "shown",
          mode: "arrival",
          errorCode: 409,
        }),
      );
    } finally {
      refusalStatus = null;
      url.mockRestore();
      visibility.mockRestore();
    }
  });

  it("keeps unrecognized tracking event values out of transport logs", async () => {
    const { callApi } = await import("./call-api");
    const rows: LogRow[] = [];
    const customValue = "private-unrecognized-engagement-value";
    try {
      fetchFailures = 1;
      await callApi<CreateApiEndpointAny>(
        trackingDefinition.POST,
        recordingLogger(rows),
        {
          isPublic: true,
          leadId: "00000000-0000-4000-8000-000000000002",
          roles: [],
        },
        "en-GLOBAL",
        { engagementType: customValue },
        undefined,
      );
      const transport = rows.find(
        (row) => row.message === "Endpoint transport failed: POST request",
      );
      expect(transport).toBeDefined();
      expect(JSON.stringify(transport?.metadata)).not.toContain(customValue);
      expect(JSON.stringify(transport?.metadata)).not.toContain(
        "trackingEngagementType",
      );
    } finally {
      fetchFailures = 0;
    }
  });

  it.each([true, false])("reads a Tools record once more after its deadline (answered: %s)", async (answered) => {
    const { callApi } = await import("./call-api");
    const previousBrowser = platform.isBrowser;
    const originalDocument = Object.getOwnPropertyDescriptor(
      globalThis,
      "document",
    );
    const originalOnline = Object.getOwnPropertyDescriptor(navigator, "onLine");
    const events = new EventTarget();
    Object.defineProperty(globalThis, "document", {
      configurable: true,
      value: {
        visibilityState: "visible",
        addEventListener: events.addEventListener.bind(events),
        removeEventListener: events.removeEventListener.bind(events),
      },
    });
    Object.defineProperty(navigator, "onLine", {
      configurable: true,
      value: true,
    });
    const path = spyOn(location, "getCurrentPathname").mockReturnValue(
      "/en-US/tools/favorite",
    );
    const origin = spyOn(location, "getCurrentOrigin").mockReturnValue(
      new URL(coreClientEnv.NEXT_PUBLIC_APP_URL).origin,
    );
    const deadline = new AbortController();
    const timeout = spyOn(AbortSignal, "timeout").mockReturnValue(deadline.signal);
    const timeoutError = new DOMException("Record deadline", "TimeoutError");
    const rows: LogRow[] = [];
    platform.isBrowser = true;
    const expire = (): Promise<Response> => {
      deadline.abort(timeoutError);
      return Promise.reject(timeoutError);
    };
    queuedResponses.push(
      expire,
      answered
        ? Response.json({
            success: true,
            data: favoriteDefinition.GET.examples.responses?.default,
          })
        : expire,
    );
    const before = sentHeaders.length;
    try {
      const result = await callApi<CreateApiEndpointAny>(
        favoriteDefinition.GET,
        recordingLogger(rows),
        {
          isPublic: false,
          id: "00000000-0000-4000-8000-000000000001",
          leadId: "00000000-0000-4000-8000-000000000002",
          roles: [],
        },
        "en-US",
        undefined,
        { id: "test-favorite" },
      );
      expect(sentHeaders.length - before).toBe(2);
      expect(result.success).toBe(answered);
      expect(timeout).toHaveBeenCalledWith(15_000);
      if (answered) {
        expect(rows.filter(({ level }) => level === "error")).toHaveLength(0);
        expect(
          rows.some(
            ({ message }) => message === "Endpoint request completed on retry",
          ),
        ).toBe(true);
        return;
      }
      const failure = rows.find(
        ({ level, message }) =>
          level === "error" &&
          message === "Endpoint transport failed: vibe/agent/skills/favorites/[id]/GET",
      );
      expect(failure?.metadata).toContainEqual(
        expect.objectContaining({
          failurePhase: "fetch",
          recordDeadlineState: "expired",
          responseReceived: false,
        }),
      );
    } finally {
      platform.isBrowser = previousBrowser;
      queuedResponses.length = 0;
      Object.defineProperty(
        globalThis,
        "document",
        originalDocument ?? { configurable: true, value: undefined },
      );
      Object.defineProperty(
        navigator,
        "onLine",
        originalOnline ?? { configurable: true, value: undefined },
      );
      timeout.mockRestore();
      origin.mockRestore();
      path.mockRestore();
    }
  });

  it("client sends x-request-id and reports the failure with the same id", async () => {
    const { callApi } = await import("./call-api");
    const rows: LogRow[] = [];
    const result = await callApi(
      ledgerDefinition.GET,
      recordingLogger(rows),
      {
        isPublic: false,
        id: "00000000-0000-4000-8000-000000000001",
        leadId: "00000000-0000-4000-8000-000000000002",
        roles: [],
      },
      "en-GLOBAL",
      {
        page: 1,
        pageSize: 20,
        dateFrom: new Date("2026-01-01T00:00:00Z"),
        dateTo: new Date("2026-01-31T00:00:00Z"),
      },
      { accountId: "00000000-0000-4000-8000-0000000000aa" },
    );
    expect(result.success).toBe(false);

    const sent = sentHeaders.at(-1)?.[REQUEST_ID_HEADER_NAME];
    expect(typeof sent).toBe("string");
    expect(sentHeaders.at(-1)?.["Accept"]).toBe("application/json, */*;q=0.1");

    const failure = rows.find((r) =>
      r.message.startsWith("Endpoint call failed"),
    );
    expect(failure).toBeDefined();
    expect(failure ? requestIdsOf(failure) : []).toContain(sent ?? "");
  });

  it.each([409, 429])(
    "returns a %i refusal without re-reporting it",
    async (status) => {
      const { callApi } = await import("./call-api");
      const rows: LogRow[] = [];
      refusalStatus = status;
      try {
        const result = await callApi(
          ledgerDefinition.GET,
          recordingLogger(rows),
          {
            isPublic: false,
            id: "00000000-0000-4000-8000-000000000001",
            leadId: "00000000-0000-4000-8000-000000000002",
            roles: [],
          },
          "en-GLOBAL",
          {
            page: 1,
            pageSize: 20,
            dateFrom: new Date("2026-01-01T00:00:00Z"),
            dateTo: new Date("2026-01-31T00:00:00Z"),
          },
          { accountId: "00000000-0000-4000-8000-0000000000aa" },
        );
        expect(result.success).toBe(false);
        if (!result.success) {
          expect(result.errorType.errorCode).toBe(status);
        }
      } finally {
        refusalStatus = null;
      }
      expect(
        rows.filter((r) => r.level === "warn" || r.level === "error"),
      ).toHaveLength(0);
      expect(
        rows.some((r) => r.message === "callApi: refusal logged by the server"),
      ).toBe(true);
    },
  );

  it("each call gets its own id", async () => {
    const { callApi } = await import("./call-api");
    const user = {
      isPublic: false as const,
      id: "00000000-0000-4000-8000-000000000001",
      leadId: "00000000-0000-4000-8000-000000000002",
      roles: [],
    };
    await callApi(
      ledgerDefinition.GET,
      recordingLogger([]),
      user,
      "en-GLOBAL",
      {
        page: 1,
        pageSize: 20,
        dateFrom: new Date("2026-01-01T00:00:00Z"),
        dateTo: new Date("2026-01-31T00:00:00Z"),
      },
      { accountId: "00000000-0000-4000-8000-0000000000aa" },
    );
    await callApi(
      ledgerDefinition.GET,
      recordingLogger([]),
      user,
      "en-GLOBAL",
      {
        page: 1,
        pageSize: 20,
        dateFrom: new Date("2026-01-01T00:00:00Z"),
        dateTo: new Date("2026-01-31T00:00:00Z"),
      },
      { accountId: "00000000-0000-4000-8000-0000000000aa" },
    );
    const [a, b] = sentHeaders.slice(-2).map((h) => h[REQUEST_ID_HEADER_NAME]);
    expect(a).toBeDefined();
    expect(a).not.toBe(b);
  });

  it.each([
    [200, false, true, "Failed to fetch"],
    [200, true, undefined, "Failed to fetch"],
    [403, true, undefined, "Failed to fetch"],
    [
      200,
      false,
      true,
      "Content-Length header of network response exceeds response Body.",
    ],
    [
      200,
      true,
      undefined,
      "Content-Length header of network response exceeds response Body.",
    ],
  ] as const)(
    "marks a lost write body for caller recovery only when it is an unconfirmed success (%s, %s, %s, %s)",
    async (status, admitted, recoverable, message) => {
      const { callApi } = await import("./call-api");
      const before = sentHeaders.length;
      let confirmationCalls = 0;
      queuedResponses.push(
        new Response(
          new ReadableStream({
            start(controller): void {
              controller.error(new TypeError(message));
            },
          }),
          { status, headers: { "content-type": "application/json" } },
        ),
      );
      const result = await callApi<CreateApiEndpointAny>(
        funnelDefinition.POST,
        recordingLogger([]),
        {
          isPublic: true,
          leadId: "00000000-0000-4000-8000-000000000002",
          roles: [],
        },
        "en-GLOBAL",
        { metric: "shown", stage: "prompt", prompt: "signup" },
        undefined,
        undefined,
        {
          confirmLostWrite: async () => {
            confirmationCalls += 1;
            return admitted;
          },
        },
      );
      expect(sentHeaders.length - before).toBe(1);
      expect(confirmationCalls).toBe(status === 200 ? 1 : 0);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.noHttpResponse).toBeUndefined();
        expect(result.interruptedWriteResponse).toBe(recoverable);
      }
    },
  );

  it("tells the caller that our app accepted a write whose body got lost, only for our own answer to this request (prod -Q2SkMR195fxnvIY)", async () => {
    const { callApi } = await import("./call-api");
    for (const [ownAnswer, status, told] of [
      [true, 200, [true]],
      [false, 200, [false]],
      [true, 403, []],
    ] as const) {
      const accepted: boolean[] = [];
      queuedResponses.push(() => {
        const sentId = sentHeaders.at(-1)?.[REQUEST_ID_HEADER_NAME] ?? "";
        return Promise.resolve(
          new Response(
            new ReadableStream({
              start(controller): void {
                controller.error(new TypeError("Failed to fetch"));
              },
            }),
            {
              status,
              headers: {
                "content-type": "application/json",
                [REQUEST_ID_HEADER_NAME]: ownAnswer
                  ? sentId
                  : "00000000-0000-4000-8000-00000000000f",
              },
            },
          ),
        );
      });
      const result = await callApi<CreateApiEndpointAny>(
        funnelDefinition.POST,
        recordingLogger([]),
        {
          isPublic: true,
          leadId: "00000000-0000-4000-8000-000000000002",
          roles: [],
        },
        "en-GLOBAL",
        { metric: "shown", stage: "prompt", prompt: "signup" },
        undefined,
        undefined,
        {
          confirmLostWrite: (_requestId, isAccepted) => {
            accepted.push(isAccepted);
            return Promise.resolve(isAccepted);
          },
        },
      );
      expect(result.success).toBe(false);
      expect(accepted).toEqual([...told]);
    }
  });

  it("answers a credit refusal whose body Firefox cut as that refusal (prod QL2haFS-eCbbG_hg)", async () => {
    const { callApi } = await import("./call-api");
    queuedResponses.push(
      new Response(
        new ReadableStream({
          start(controller): void {
            controller.error(
              new TypeError(
                "Content-Length header of network response exceeds response Body.",
              ),
            );
          },
        }),
        { status: 402, headers: { "content-type": "application/json" } },
      ),
    );

    const result = await callApi<CreateApiEndpointAny>(
      funnelDefinition.POST,
      recordingLogger([]),
      {
        isPublic: true,
        leadId: "00000000-0000-4000-8000-000000000002",
        roles: [],
      },
      "en-GLOBAL",
      { metric: "shown", stage: "prompt", prompt: "signup" },
      undefined,
      undefined,
    );

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.errorType).toEqual(ErrorResponseTypes.PAYMENT_REQUIRED);
    }
  });

  it("reports and retries interrupted reads and unstructured HTTP failures once", async () => {
    const previousBrowser = platform.isBrowser;
    const currentPath = spyOn(location, "getCurrentPathname").mockReturnValue(
      "/en-GLOBAL/threads/incognito/new",
    );
    const currentOrigin = spyOn(location, "getCurrentOrigin").mockReturnValue(
      new URL(coreClientEnv.NEXT_PUBLIC_APP_URL).origin,
    );
    const documentDescriptor = Object.getOwnPropertyDescriptor(
      globalThis,
      "document",
    );
    const navigatorDescriptor = Object.getOwnPropertyDescriptor(
      navigator,
      "onLine",
    );
    const workerDescriptor = Object.getOwnPropertyDescriptor(
      navigator,
      "serviceWorker",
    );
    const controller = { state: "activated" };
    const worker: { controller: typeof controller | null } = {
      controller: null,
    };
    Object.defineProperty(navigator, "serviceWorker", {
      configurable: true,
      value: worker,
    });
    Object.defineProperty(globalThis, "document", {
      configurable: true,
      value: { visibilityState: "visible" },
    });
    Object.defineProperty(navigator, "onLine", {
      configurable: true,
      value: true,
    });
    const clock = spyOn(Date, "now").mockReturnValue(1_795_407_002_300);
    try {
      const { callApi } = await import("./call-api");
      const { setConcurrentDropRetryDelaysForTests } = await import("./request-retry");
      recordBrowserTransportFailure(
        "websocket",
        "browser-socket-request",
        Date.now() - 7_000,
      );
      recordBrowserEdgeResponse({
        at: Date.now() - 500,
        requestId: "other-api-request",
        edgeRequestId: "edge-request",
        node: "s1",
        status: 200,
      });
      const rows: LogRow[] = [];
      const before = sentHeaders.length;
      platform.isBrowser = true;
      queuedResponses.push(
        () => {
          worker.controller = controller;
          return Promise.reject(new TypeError("Failed to fetch"));
        },
        () => {
          worker.controller = null;
          return Promise.reject(new TypeError("Failed to fetch"));
        },
      );
      const result = await callApi<CreateApiEndpointAny>(
        creditsDefinition.GET,
        recordingLogger(rows),
        {
          isPublic: true,
          leadId: "00000000-0000-4000-8000-000000000002",
          roles: [],
        },
        "en-GLOBAL",
        undefined,
        undefined,
      );
      platform.isBrowser = previousBrowser;
      expect(result.success).toBe(false);
      const ids = sentHeaders
        .slice(before)
        .map((headers) => headers[REQUEST_ID_HEADER_NAME]);
      expect(ids).toHaveLength(2);
      expect(ids[0]).not.toBe(ids[1]);
      const failures = rows.filter(
        (row) => row.message === "Endpoint transport failed: GET request",
      );
      expect(failures).toHaveLength(2);
      expect(failures[0]?.metadata).toContainEqual(
        expect.objectContaining({
          // One class row across endpoints; the sample still names it
          endpoint: "credits/GET",
          requestTrigger: "steady",
          onlineEventDuringRequest: false,
          requestId: ids[0],
          retryRequestId: ids[1],
          retryOutcome: "failed",
          retryStatus: null,
          fetchTimingCandidate: expect.objectContaining({
            serviceWorkerAtDispatch: "uncontrolled",
            serviceWorkerAtFailure: "controlled",
          }),
          retryFetchTiming: expect.objectContaining({
            dispatch: { overlappingSameResourceFetch: false },
            serviceWorkerAtDispatch: "controlled",
            serviceWorkerAtFailure: "uncontrolled",
          }),
          retryFailureProgress: expect.objectContaining({
            phase: "fetch",
            callerAborted: false,
            fetchToHeadersMs: null,
          }),
          retryTransportAttempt: expect.objectContaining({
            phase: "fetch",
            status: null,
            visibility: "visible",
            online: true,
            timingPhase: "unavailable",
          }),
          browserTransportDetail: {
            otherConnection: {
              socketHeardAfterMs: null,
              socketOpenedAfterMs: null,
              edgeAnsweredAfterMs: null,
            },
            transport: "websocket",
            requestId: "browser-socket-request",
            offsetMs: -7_000,
            edgeResponse: {
              requestId: "other-api-request",
              edgeRequestId: "edge-request",
              node: "s1",
              status: 200,
              offsetMs: -500,
            },
          },
        }),
      );
      expect(failures[1]?.metadata).toContainEqual(
        expect.objectContaining({
          errorCode: null,
          responseReceived: false,
          failurePhase: "fetch",
          fetchToHeadersMs: null,
          headersToReportMs: null,
          networkFailureKind: "early-failure",
          requestStartedAtMs: 1_795_407_002_300,
          documentEdgeRequestId: null,
          previousTransportFailureRequestId: ids[0],
          retryOfRequestId: ids[0],
          requestId: ids[1],
        }),
      );

      const beforeInterruptedBody = sentHeaders.length;
      queuedResponses.push(
        new Response(
          new ReadableStream({
            start(controller): void {
              controller.error(new TypeError("Failed to fetch"));
            },
          }),
          {
            headers: {
              "content-type": "application/json",
              "content-length": "320",
              "content-encoding": "gzip",
              [REQUEST_ID_HEADER_NAME]: "4b0c1d7e-8f1a-4c2b-9d3e-5f6a7b8c9d0e",
            },
          },
        ),
        Response.json(
          {
            success: false,
            message: "Missing credits",
            errorType: { errorKey: "errorTypes.not_found", errorCode: 404 },
          },
          { status: 404 },
        ),
      );
      const bodyResult = await callApi<CreateApiEndpointAny>(
        creditsDefinition.GET,
        recordingLogger(rows),
        {
          isPublic: true,
          leadId: "00000000-0000-4000-8000-000000000002",
          roles: [],
        },
        "en-GLOBAL",
        undefined,
        undefined,
      );
      expect(bodyResult.success).toBe(false);
      expect(bodyResult.errorType?.errorKey).toBe("errorTypes.not_found");
      expect(sentHeaders.length - beforeInterruptedBody).toBe(2);
      expect(rows).toContainEqual(
        expect.objectContaining({
          level: "error",
          message: "Endpoint transport failed: GET request",
          metadata: expect.arrayContaining([
            expect.objectContaining({
              endpoint: "credits/GET",
              failurePhase: "response-body",
              status: 200,
              responseReceived: true,
              responseRequestId: "4b0c1d7e-8f1a-4c2b-9d3e-5f6a7b8c9d0e",
              bodyReadEvidence: {
                declaredLengthBytes: 320,
                hasContentEncoding: true,
                responseBodyPresent: true,
                responseBodyUsed: true,
                receivedBytes: null,
                appDeadline: null,
                pagehideDuringRead: false,
                visibilityAtReadFailure: "visible",
                timingCandidateCount: null,
                timingPhase: "unavailable",
                encodedBodySize: null,
                decodedBodySize: null,
              },
            }),
          ]),
        }),
      );

      const beforeNotification = sentHeaders.length;
      const truncated = new Response(
        new ReadableStream({
          start(controller): void {
            controller.error(
              new TypeError(
                "Content-Length header of network response exceeds response Body.",
              ),
            );
          },
        }),
        { headers: { "content-type": "application/json" } },
      );
      queuedResponses.push(
        truncated,
        Response.json({ success: true, data: { unreadCount: 2 } }),
      );
      const afterTruncation = await callApi<CreateApiEndpointAny>(
        notificationCountDefinition.GET,
        recordingLogger(rows),
        {
          isPublic: true,
          leadId: "00000000-0000-4000-8000-000000000002",
          roles: [],
        },
        "en-GLOBAL",
        undefined,
        undefined,
      );
      expect(afterTruncation).toEqual({
        success: true,
        data: { unreadCount: 2 },
      });
      expect(sentHeaders.length - beforeNotification).toBe(2);

      const beforeCutBody = sentHeaders.length;
      queuedResponses.push(
        new Response('{"success":true,"da', {
          headers: {
            "content-type": "application/json",
            "content-length": "117",
          },
        }),
        Response.json({ success: true, data: { unreadCount: 3 } }),
      );
      expect(
        await callApi<CreateApiEndpointAny>(
          notificationCountDefinition.GET,
          recordingLogger(rows),
          {
            isPublic: true,
            leadId: "00000000-0000-4000-8000-000000000002",
            roles: [],
          },
          "en-GLOBAL",
          undefined,
          undefined,
        ),
      ).toEqual({ success: true, data: { unreadCount: 3 } });
      expect(sentHeaders.length - beforeCutBody).toBe(2);

      const truncatedJson = (): Response =>
        new Response(
          new ReadableStream({
            start(controller): void {
              controller.error(new TypeError("Failed to fetch"));
            },
          }),
          { headers: { "content-type": "application/json" } },
        );
      queuedResponses.push(truncatedJson(), truncatedJson());
      setConcurrentDropRetryDelaysForTests([0]);
      try {
        const lostBody = await callApi<CreateApiEndpointAny>(
          notificationCountDefinition.GET,
          recordingLogger(rows),
          {
            isPublic: true,
            leadId: "00000000-0000-4000-8000-000000000002",
            roles: [],
          },
          "en-GLOBAL",
          undefined,
          undefined,
        );
        expect(lostBody).toMatchObject({
          success: false,
          interruptedReadResponse: true,
        });
        expect(
          lostBody.success ? undefined : lostBody.noHttpResponse,
        ).toBeUndefined();
      } finally {
        setConcurrentDropRetryDelaysForTests();
      }

      const beforeAbortedBody = sentHeaders.length;
      queuedResponses.push(
        new Response(
          new ReadableStream({
            start(controller): void {
              controller.error(new DOMException("Aborted", "AbortError"));
            },
          }),
          { status: 403, headers: { "content-type": "application/json" } },
        ),
        Response.json({ success: true, data: { unreadCount: 3 } }),
      );
      const count = await callApi<CreateApiEndpointAny>(
        notificationCountDefinition.GET,
        recordingLogger(rows),
        {
          isPublic: true,
          leadId: "00000000-0000-4000-8000-000000000002",
          roles: [],
        },
        "en-GLOBAL",
        undefined,
        undefined,
      );
      expect(count).toEqual({ success: true, data: { unreadCount: 3 } });
      expect(sentHeaders.length - beforeAbortedBody).toBe(2);
      expect(rows).toContainEqual(
        expect.objectContaining({
          level: "info",
          message: "Endpoint request completed on retry",
          metadata: expect.arrayContaining([
            expect.objectContaining({
              endpoint: "notifications/unread-count/GET",
              failurePhase: "response-body",
              status: 403,
              retryOutcome: "succeeded",
              retryStatus: 200,
            }),
          ]),
        }),
      );

      // A different GET receives a framework page instead of an endpoint
      // response. Retry that read once and return the real endpoint's result.
      const beforeLedger = sentHeaders.length;
      queuedResponses.push(
        new Response("<h1>Not Found</h1>", {
          status: 404,
          headers: { "content-type": "text/html" },
        }),
        Response.json(
          {
            success: false,
            message: "Missing account",
            errorType: { errorKey: "errorTypes.not_found", errorCode: 404 },
          },
          { status: 404 },
        ),
      );
      const ledgerResult = await callApi(
        ledgerDefinition.GET,
        recordingLogger(rows),
        {
          isPublic: false,
          id: "00000000-0000-4000-8000-000000000001",
          leadId: "00000000-0000-4000-8000-000000000002",
          roles: [],
        },
        "en-GLOBAL",
        {
          page: 1,
          pageSize: 20,
          dateFrom: new Date("2026-01-01T00:00:00Z"),
          dateTo: new Date("2026-01-31T00:00:00Z"),
        },
        { accountId: "00000000-0000-0000-0000-0000000000aa" },
      );
      expect(ledgerResult.success).toBe(false);
      expect(ledgerResult.errorType?.errorKey).toBe("errorTypes.not_found");
      expect(sentHeaders.length - beforeLedger).toBe(2);
      expect(
        rows.some((row) => row.message === "callApi: non-JSON response"),
      ).toBe(true);
    } finally {
      clock.mockRestore();
      fetchFailures = 0;
      queuedResponses.length = 0;
      Object.defineProperty(
        globalThis,
        "document",
        documentDescriptor ?? { configurable: true, value: undefined },
      );
      Object.defineProperty(
        navigator,
        "onLine",
        navigatorDescriptor ?? { configurable: true, value: undefined },
      );
      if (workerDescriptor) {
        Object.defineProperty(navigator, "serviceWorker", workerDescriptor);
      } else {
        Reflect.deleteProperty(navigator, "serviceWorker");
      }
      platform.isBrowser = previousBrowser;
      currentPath.mockRestore();
      currentOrigin.mockRestore();
    }
  });

  it("holds a lost signup status poll until the next poll reads it (prod eDqyNBxqhB46DNNZ)", async () => {
    const documentDescriptor = Object.getOwnPropertyDescriptor(
      globalThis,
      "document",
    );
    Object.defineProperty(globalThis, "document", {
      configurable: true,
      value: {
        visibilityState: "visible",
        addEventListener: (): void => {},
        removeEventListener: (): void => {},
      },
    });
    globalThis.__vibeLostReadReports = undefined;
    try {
      const { executeMutation } = await import("./mutation-executor");
      const { OperationalOutcome } =
        await import("../../logger/operational-outcomes");
      const rows: LogRow[] = [];
      const poll = (): ReturnType<
        typeof executeMutation<typeof signupDefinition.PATCH>
      > =>
        executeMutation({
          endpoint: signupDefinition.PATCH,
          logger: recordingLogger(rows),
          user: {
            isPublic: true,
            leadId: "00000000-0000-4000-8000-000000000002",
            roles: [],
          },
          locale: "en-GLOBAL",
          requestData: {
            pendingId: "00000000-0000-4000-8000-000000000001",
            includeConfirmedStatus: true,
          },
          pathParams: undefined,
          options: {
            retryIdempotentTransport: true,
            refetchesOnReconnect: true,
          },
        });

      // The poll and its own resend both lost before any response.
      fetchFailures = 2;
      const lost = await poll();
      expect(lost.success).toBe(false);
      expect(
        rows.filter(
          (row) => row.message === "Endpoint transport failed: PATCH request",
        ),
      ).toHaveLength(0);

      queuedResponses.push(
        Response.json({
          success: true,
          data: {
            address: "fixture@example.test",
            message: "Check your email.",
          },
        }),
      );
      expect((await poll()).success).toBe(true);
      expect(rows.filter((row) => row.level === "error")).toHaveLength(0);
      expect(rows).toContainEqual(
        expect.objectContaining({
          level: "info",
          message: OperationalOutcome.HTTP_READ_RECOVERED_AFTER_LOSS,
        }),
      );
    } finally {
      fetchFailures = 0;
      queuedResponses.length = 0;
      globalThis.__vibeLostReadReports = undefined;
      if (documentDescriptor) {
        Object.defineProperty(globalThis, "document", documentDescriptor);
      } else {
        Reflect.deleteProperty(globalThis, "document");
      }
    }
  });

  it("retries only opted-in signup status reads and logs the interrupted request", async () => {
    const documentDescriptor = Object.getOwnPropertyDescriptor(
      globalThis,
      "document",
    );
    const navigatorDescriptor = Object.getOwnPropertyDescriptor(
      navigator,
      "onLine",
    );
    Object.defineProperty(globalThis, "document", {
      configurable: true,
      value: { visibilityState: "visible" },
    });
    Object.defineProperty(navigator, "onLine", {
      configurable: true,
      value: true,
    });
    try {
      const { executeMutation } = await import("./mutation-executor");
      const rows: LogRow[] = [];
      const pendingId = "00000000-0000-4000-8000-000000000001";
      const user: JWTPublicPayloadType = {
        isPublic: true,
        leadId: "00000000-0000-4000-8000-000000000002",
        roles: [],
      };
      const ids: string[] = [];
      const options = { retryIdempotentTransport: true };
      const run = (
        requestData: typeof signupDefinition.PATCH.types.RequestOutput,
        settings?: typeof options,
      ): ReturnType<typeof executeMutation<typeof signupDefinition.PATCH>> =>
        executeMutation({
          endpoint: signupDefinition.PATCH,
          logger: recordingLogger(rows),
          user,
          locale: "en-GLOBAL",
          requestData,
          pathParams: undefined,
          options: settings,
          onRequestId: (id) => {
            ids.push(id);
          },
        });

      fetchFailures = 1;
      const statusData = {
        address: "fixture@example.test",
        message: "Check your email.",
      };
      const retryEdgeRequestId = "4b0c1d7e-8f1a-4c2b-9d3e-5f6a7b8c9d0e";
      queuedResponses.push(
        Response.json(
          { success: true, data: statusData },
          {
            headers: {
              "server-timing": `vibe-edge;desc="s2", vibe-edge-request;desc="${retryEdgeRequestId}"`,
            },
          },
        ),
      );
      const beforeStatus = sentHeaders.length;
      const status = await run({ pendingId }, options);
      expect(status).toMatchObject({ success: true, data: statusData });
      expect(sentHeaders.length - beforeStatus).toBe(2);
      expect(ids).toHaveLength(2);
      expect(ids[0]).not.toBe(ids[1]);
      expect(rows).toContainEqual(
        expect.objectContaining({
          level: "info",
          message: "Endpoint request completed on retry",
          metadata: expect.arrayContaining([
            expect.objectContaining({
              requestId: ids[0],
              failurePhase: "fetch",
              retryRequestId: ids[1],
              retryOutcome: "succeeded",
              retryStatus: 200,
              retryEdgeTimingNode: "s2",
              retryEdgeRequestId,
            }),
          ]),
        }),
      );

      refusalStatus = 409;
      const beforeRefusal = sentHeaders.length;
      const refusal = await run({ pendingId }, options);
      expect(refusal.errorType?.errorKey).toBe("errorTypes.conflict");
      expect(sentHeaders.length - beforeRefusal).toBe(1);

      fetchFailures = 1;
      const beforeCode = sentHeaders.length;
      const code = await run({ pendingId, code: "123456" });
      expect(code.success).toBe(false);
      expect(sentHeaders.length - beforeCode).toBe(1);
    } finally {
      fetchFailures = 0;
      refusalStatus = null;
      queuedResponses.length = 0;
      Object.defineProperty(
        globalThis,
        "document",
        documentDescriptor ?? { configurable: true, value: undefined },
      );
      Object.defineProperty(
        navigator,
        "onLine",
        navigatorDescriptor ?? { configurable: true, value: undefined },
      );
    }
  });

  it("waits for a slow read retry to succeed instead of reporting a premature pending error, and reports pending on pagehide", async () => {
    const originalWindow = Object.getOwnPropertyDescriptor(
      globalThis,
      "window",
    );
    let page = new EventTarget();
    // Each probe is a page of its own: after a final pagehide no page starts
    // another request, and one started in the same millisecond counts as cut
    // by it.
    const openPage = (): void => {
      page = new EventTarget();
      Object.defineProperty(globalThis, "window", {
        configurable: true,
        value: page,
      });
      resetBrowserTransportEvidenceForTests();
    };
    openPage();
    const { callApi } = await import("./call-api");
    const { OperationalOutcome } =
      await import("../../logger/operational-outcomes");
    const dom = await import("next-vibe/ui/lib/dom");
    const media = await import("next-vibe/ui/lib/media");
    const visibility = spyOn(dom, "getVisibilityState").mockReturnValue(
      "visible",
    );
    const online = spyOn(media, "isOnline").mockReturnValue(true);
    let slowRetry: ReturnType<typeof holdNextFetch> | undefined;
    let pagehideRetry: ReturnType<typeof holdNextFetch> | undefined;
    const retryBodyStarted = Promise.withResolvers<void>();
    const releaseRetryBody = Promise.withResolvers<void>();
    const rows: LogRow[] = [];
    const logger = recordingLogger(rows);
    const message = "Endpoint transport failed: GET request";
    const finishSlowRetry = (): void => {
      slowRetry?.resolve(
        Response.json({
          success: true,
          data: creditsDefinition.GET.examples.responses?.default,
        }),
      );
    };
    const finishPagehideRetry = (): void => {
      pagehideRetry?.resolve(
        Response.json({
          success: true,
          data: creditsDefinition.GET.examples.responses?.default,
        }),
      );
    };
    try {
      // 1. Slow retry that eventually succeeds counts as HTTP_RETRY with zero errors
      fetchFailures = 1;
      slowRetry = holdNextFetch();
      const slowResult = callApi<CreateApiEndpointAny>(
        creditsDefinition.GET,
        logger,
        {
          isPublic: true,
          leadId: "00000000-0000-4000-8000-000000000002",
          roles: [],
        },
        "en-GLOBAL",
        undefined,
        undefined,
      );
      await slowRetry.started;
      page.dispatchEvent(
        Object.assign(new Event("pagehide"), { persisted: true }),
      );
      expect(rows.filter((row) => row.message === message)).toHaveLength(0);
      finishSlowRetry();
      expect((await slowResult).success).toBe(true);
      expect(rows.filter((row) => row.message === message)).toHaveLength(0);
      expect(rows).toContainEqual(
        expect.objectContaining({
          level: "info",
          message: "Endpoint request completed on retry",
          metadata: expect.arrayContaining([
            expect.objectContaining({
              retryOutcome: "succeeded",
              retryStatus: 200,
            }),
          ]),
        }),
      );

      // 2. Leaving while an active retry is pending retains the first
      // failure, even when pagehide followed it almost immediately.
      rows.length = 0;
      openPage();
      fetchFailures = 1;
      pagehideRetry = holdNextFetch();
      const interruptedResult = callApi<CreateApiEndpointAny>(
        creditsDefinition.GET,
        logger,
        {
          isPublic: true,
          leadId: "00000000-0000-4000-8000-000000000002",
          roles: [],
        },
        "en-GLOBAL",
        undefined,
        undefined,
      );
      await pagehideRetry.started;
      page.dispatchEvent(
        Object.assign(new Event("pagehide"), { persisted: false }),
      );
      const pendingReports = rows.filter((row) => row.message === message);
      expect(pendingReports).toHaveLength(1);
      expect(pendingReports[0]?.metadata).toContainEqual(
        expect.objectContaining({ retryOutcome: "pending", retryStatus: null }),
      );
      expect(pendingReports[0]?.metadata).not.toContainEqual(
        expect.objectContaining({
          retryFailureProgress: expect.anything(),
        }),
      );
      finishPagehideRetry();
      expect((await interruptedResult).success).toBe(true);
      expect(rows.filter((row) => row.message === message)).toHaveLength(1);

      // 3. Leaving later during the retry retains the same evidence.
      rows.length = 0;
      openPage();
      fetchFailures = 1;
      const slowPagehideRetry = holdNextFetch();
      const slowInterruptedResult = callApi<CreateApiEndpointAny>(
        creditsDefinition.GET,
        logger,
        {
          isPublic: true,
          leadId: "00000000-0000-4000-8000-000000000002",
          roles: [],
        },
        "en-GLOBAL",
        undefined,
        undefined,
      );
      await slowPagehideRetry.started;
      slowPagehideRetry.resolve(
        new Response(
          new ReadableStream<Uint8Array>(
            {
              async pull(controller) {
                retryBodyStarted.resolve();
                await releaseRetryBody.promise;
                controller.enqueue(
                  new TextEncoder().encode(
                    JSON.stringify({
                      success: true,
                      data: creditsDefinition.GET.examples.responses?.default,
                    }),
                  ),
                );
                controller.close();
              },
            },
            { highWaterMark: 0 },
          ),
          { headers: { "content-type": "application/json" } },
        ),
      );
      await retryBodyStarted.promise;
      const nowSpy = spyOn(Date, "now").mockReturnValue(Date.now() + 1_500);
      try {
        page.dispatchEvent(
          Object.assign(new Event("pagehide"), { persisted: false }),
        );
      } finally {
        nowSpy.mockRestore();
      }
      const slowReports = rows.filter((row) => row.message === message);
      expect(slowReports).toHaveLength(1);
      expect(slowReports[0]?.metadata).toContainEqual(
        expect.objectContaining({
          retryOutcome: "pending",
          retryStatus: 200,
          retryPendingProgress: expect.objectContaining({
            phase: "response-body",
            pagehidePersisted: false,
            visibility: "visible",
            online: true,
          }),
        }),
      );
      releaseRetryBody.resolve();
      expect((await slowInterruptedResult).success).toBe(true);
      expect(rows.filter((row) => row.message === message)).toHaveLength(1);

      // A repeated write is done once our edge answered it with a success,
      // even if the page leaves while the answer is still arriving (prod
      // eXKyDMbZgcowkIs_). Without the edge's receipt it stays open.
      const { executeMutation } = await import("./mutation-executor");
      for (const edgeAnswered of [true, false]) {
        rows.length = 0;
        openPage();
        fetchFailures = 1;
        const bodyStarted = Promise.withResolvers<void>();
        const releaseBody = Promise.withResolvers<void>();
        const heldWrite = holdNextFetch();
        const write = executeMutation({
          endpoint: signupDefinition.PATCH,
          logger,
          user: {
            isPublic: true,
            leadId: "00000000-0000-4000-8000-000000000002",
            roles: [],
          },
          locale: "en-GLOBAL",
          requestData: { pendingId: "00000000-0000-4000-8000-000000000001" },
          pathParams: undefined,
          options: { retryIdempotentTransport: true },
        });
        await heldWrite.started;
        heldWrite.resolve(
          new Response(
            new ReadableStream<Uint8Array>(
              {
                async pull(controller) {
                  bodyStarted.resolve();
                  await releaseBody.promise;
                  controller.enqueue(
                    new TextEncoder().encode(
                      JSON.stringify({
                        success: true,
                        data: {
                          address: "fixture@example.test",
                          message: "Check your email.",
                        },
                      }),
                    ),
                  );
                  controller.close();
                },
              },
              { highWaterMark: 0 },
            ),
            {
              headers: {
                "content-type": "application/json",
                ...(edgeAnswered && {
                  "server-timing":
                    'vibe-edge;desc="s2", vibe-edge-request;desc="4b0c1d7e-8f1a-4c2b-9d3e-5f6a7b8c9d0e"',
                }),
              },
            },
          ),
        );
        await bodyStarted.promise;
        page.dispatchEvent(
          Object.assign(new Event("pagehide"), { persisted: false }),
        );
        const lost = rows.filter((row) => row.level === "error");
        expect(lost).toHaveLength(edgeAnswered ? 0 : 1);
        expect(rows).toContainEqual(
          expect.objectContaining({
            metadata: expect.arrayContaining([
              expect.objectContaining({
                retryOutcome: edgeAnswered ? "succeeded" : "pending",
                retryStatus: 200,
              }),
            ]),
          }),
        );
        releaseBody.resolve();
        expect((await write).success).toBe(true);
      }

      // The first attempt was answered with a success and lost its body; the
      // page left during the resend (prod X98nVR--M51nV_fH: Stop). A resend
      // for a write nobody confirmed stays an error.
      for (const edgeAnswered of [true, false]) {
        rows.length = 0;
        openPage();
        fetchFailures = 0;
        queuedResponses.push(
          new Response(
            new ReadableStream<Uint8Array>({
              start(controller): void {
                controller.error(new TypeError("Failed to fetch"));
              },
            }),
            {
              headers: {
                "content-type": "application/json",
                ...(edgeAnswered && {
                  "server-timing":
                    'vibe-edge;desc="s1", vibe-edge-request;desc="c1d79745-9cc6-4a25-9da3-e64e027f4a48"',
                }),
              },
            },
          ),
        );
        const resend = holdNextFetch();
        const write = executeMutation({
          endpoint: signupDefinition.PATCH,
          logger,
          user: {
            isPublic: true,
            leadId: "00000000-0000-4000-8000-000000000002",
            roles: [],
          },
          locale: "en-GLOBAL",
          requestData: { pendingId: "00000000-0000-4000-8000-000000000001" },
          pathParams: undefined,
          options: { retryIdempotentTransport: true },
        });
        await resend.started;
        page.dispatchEvent(
          Object.assign(new Event("pagehide"), { persisted: false }),
        );
        expect(rows.filter((row) => row.level === "error")).toHaveLength(
          edgeAnswered ? 0 : 1,
        );
        expect(
          rows.filter(
            (row) =>
              row.message ===
              OperationalOutcome.HTTP_WRITE_ADMITTED_RESPONSE_LOST,
          ),
        ).toHaveLength(edgeAnswered ? 1 : 0);
        resend.resolve(
          Response.json({
            success: true,
            data: {
              address: "fixture@example.test",
              message: "Check your email.",
            },
          }),
        );
        expect((await write).success).toBe(true);
      }

      // 4. If Retry 1 also fails on pagehide after pagehide already reported
      // Attempt 1 with retryOutcome: "pending", do not emit a duplicate error
      // row for Retry 1 (prod 3o-uGXOeL5Iwts0q + _YWar9kTzQ1n649w).
      rows.length = 0;
      openPage();
      fetchFailures = 1;
      const failAfterPagehide = holdNextFetch();
      const duplicateCheckResult = callApi<CreateApiEndpointAny>(
        creditsDefinition.GET,
        logger,
        {
          isPublic: true,
          leadId: "00000000-0000-4000-8000-000000000002",
          roles: [],
        },
        "en-GLOBAL",
        undefined,
        undefined,
      );
      await failAfterPagehide.started;
      const nowSpy2 = spyOn(Date, "now").mockReturnValue(Date.now() + 1_500);
      try {
        page.dispatchEvent(
          Object.assign(new Event("pagehide"), { persisted: false }),
        );
      } finally {
        nowSpy2.mockRestore();
      }
      failAfterPagehide.reject(new TypeError("Failed to fetch"));
      expect((await duplicateCheckResult).success).toBe(false);
      expect(rows.filter((row) => row.message === message)).toHaveLength(1);

      // 5. Hiding before unload also cannot erase a read that failed while
      // the page was visible and whose retry never completed.
      rows.length = 0;
      openPage();
      fetchFailures = 1;
      const hiddenUnloadRetry = holdNextFetch();
      const hiddenUnloadResult = callApi<CreateApiEndpointAny>(
        creditsDefinition.GET,
        logger,
        {
          isPublic: true,
          leadId: "00000000-0000-4000-8000-000000000002",
          roles: [],
        },
        "en-GLOBAL",
        undefined,
        undefined,
      );
      await hiddenUnloadRetry.started;
      visibility.mockReturnValue("hidden");
      const nowSpy3 = spyOn(Date, "now").mockReturnValue(Date.now() + 20_000);
      try {
        page.dispatchEvent(
          Object.assign(new Event("pagehide"), { persisted: false }),
        );
      } finally {
        nowSpy3.mockRestore();
        visibility.mockReturnValue("visible");
      }
      hiddenUnloadRetry.reject(new TypeError("Failed to fetch"));
      expect((await hiddenUnloadResult).success).toBe(false);
      expect(rows.filter((row) => row.message === message)).toHaveLength(1);
    } finally {
      finishSlowRetry();
      finishPagehideRetry();
      releaseRetryBody.resolve();
      fetchFailures = 0;
      queuedResponses.length = 0;
      visibility.mockRestore();
      online.mockRestore();
      Object.defineProperty(
        globalThis,
        "window",
        originalWindow ?? { configurable: true, value: undefined },
      );
    }
  });

  // Each case runs on its own clock offset, so one case's unload is never
  // after the next case's request start (lastPagehide is module state).
  it.each([
    [12_000, 0],
    [1_876, 20_000],
  ])(
    "retains a body abort when pagehide leaves a retry pending %i ms later",
    async (unloadAfterMs, clockOffsetMs) => {
      const originalWindow = Object.getOwnPropertyDescriptor(
        globalThis,
        "window",
      );
      const originalDocument = Object.getOwnPropertyDescriptor(
        globalThis,
        "document",
      );
      const page = new EventTarget();
      Object.defineProperty(globalThis, "window", {
        configurable: true,
        value: page,
      });
      Object.defineProperty(globalThis, "document", {
        configurable: true,
        value: {
          visibilityState: "visible",
          addEventListener(): void {},
          removeEventListener(): void {},
        },
      });
      const { callApi } = await import("./call-api");
      const dom = await import("next-vibe/ui/lib/dom");
      const media = await import("next-vibe/ui/lib/media");
      const visibility = spyOn(dom, "getVisibilityState").mockReturnValue(
        "visible",
      );
      const online = spyOn(media, "isOnline").mockReturnValue(true);
      const rows: LogRow[] = [];
      const before = sentHeaders.length;
      // Firefox cancels the document's loads when the visitor navigates:
      // the body read fails with an AbortError while our signal is unset.
      queuedResponses.push(
        new Response(
          new ReadableStream({
            start(controller): void {
              controller.error(
                new DOMException("The operation was aborted. ", "AbortError"),
              );
            },
          }),
          { headers: { "content-type": "application/json" } },
        ),
      );
      const retry = holdNextFetch();
      const realNow = Date.now.bind(Date);
      const clock = spyOn(Date, "now").mockImplementation(
        () => realNow() + clockOffsetMs,
      );
      try {
        const pending = callApi<CreateApiEndpointAny>(
          creditsDefinition.GET,
          recordingLogger(rows),
          {
            isPublic: true,
            leadId: "00000000-0000-4000-8000-000000000002",
            roles: [],
          },
          "en-GLOBAL",
          undefined,
          undefined,
        );
        await retry.started;
        expect(sentHeaders.length - before).toBe(2);
        clock.mockImplementation(
          () => realNow() + clockOffsetMs + unloadAfterMs,
        );
        page.dispatchEvent(
          Object.assign(new Event("pagehide"), { persisted: false }),
        );
        clock.mockImplementation(() => realNow() + clockOffsetMs);
        const errors = rows.filter(
          (row) =>
            row.level !== "info" &&
            row.level !== "debug" &&
            row.message.startsWith("Endpoint call"),
        );
        expect(errors).toHaveLength(1);
        expect(errors[0]?.metadata).toContainEqual(
          expect.objectContaining({
            failurePhase: "response-body",
            retryOutcome: "pending",
          }),
        );
        retry.resolve(
          Response.json({
            success: true,
            data: creditsDefinition.GET.examples.responses?.default,
          }),
        );
        expect((await pending).success).toBe(true);
      } finally {
        clock.mockRestore();
        queuedResponses.length = 0;
        visibility.mockRestore();
        online.mockRestore();
        Object.defineProperty(
          globalThis,
          "window",
          originalWindow ?? { configurable: true, value: undefined },
        );
        if (originalDocument) {
          Object.defineProperty(globalThis, "document", originalDocument);
        } else {
          Reflect.deleteProperty(globalThis, "document");
        }
      }
    },
  );

  it.each([true, false])(
    "preserves the original hidden failure when recovery succeeds=%s",
    async (recovers) => {
      const originalDocument = Object.getOwnPropertyDescriptor(
        globalThis,
        "document",
      );
      const originalOnline = Object.getOwnPropertyDescriptor(
        navigator,
        "onLine",
      );
      const waiting = Promise.withResolvers<void>();
      const events = new EventTarget();
      const doc = {
        visibilityState: "hidden",
        addEventListener(type: string, fn: EventListener): void {
          events.addEventListener(type, fn);
          waiting.resolve();
        },
        removeEventListener: events.removeEventListener.bind(events),
      };
      Object.defineProperty(globalThis, "document", {
        configurable: true,
        value: doc,
      });
      Object.defineProperty(navigator, "onLine", {
        configurable: true,
        value: true,
      });
      const started = 1_795_454_400_000;
      const suspended = 12 * 60 * 60 * 1000;
      const clock = spyOn(Date, "now").mockReturnValue(started);
      try {
        const { callApi } = await import("./call-api");
        const rows: LogRow[] = [];
        const before = sentHeaders.length;
        // Hidden recovery gives the first visible post-wake request its own
        // visible transport retry budget, so permanent failure takes 3 failures
        // (1 hidden + 1 post-wake stale socket + 1 visible retry).
        fetchFailures = recovers ? 1 : 3;
        if (recovers) {
          queuedResponses.push(
            Response.json({
              success: true,
              data: creditsDefinition.GET.examples.responses?.default,
            }),
          );
        }
        const pending = callApi<CreateApiEndpointAny>(
          creditsDefinition.GET,
          recordingLogger(rows),
          {
            isPublic: true,
            leadId: "00000000-0000-4000-8000-000000000002",
            roles: [],
          },
          "en-GLOBAL",
          undefined,
          undefined,
        );
        await waiting.promise;
        clock.mockReturnValue(started + suspended);
        doc.visibilityState = "visible";
        events.dispatchEvent(new Event("visibilitychange"));
        expect((await pending).success).toBe(recovers);
        const ids = sentHeaders
          .slice(before)
          .map((headers) => headers[REQUEST_ID_HEADER_NAME]);
        expect(ids).toHaveLength(recovers ? 2 : 3);
        const failures = rows.filter(
          (row) => row.message === "Endpoint transport failed: GET request",
        );
        expect(failures).toHaveLength(recovers ? 0 : 2);
        const finalId = ids.at(-1);
        const firstReport = recovers
          ? rows.find(
              (row) => row.message === "Endpoint request completed on retry",
            )
          : failures[0];
        expect(firstReport?.metadata).toContainEqual(
          expect.objectContaining({
            requestId: ids[0],
            retryRequestId: finalId,
            retryOutcome: recovers ? "succeeded" : "failed",
            hiddenTabRecoveryRequestId: finalId,
            hiddenTabRecovered: recovers,
            waitedForVisibleMs: suspended,
            visibilityAtFailure: "hidden",
            networkFailureKind: "page-hidden",
            durationMs: 0,
          }),
        );
        if (!recovers) {
          expect(failures[1]?.metadata).toContainEqual(
            expect.objectContaining({
              retryOfRequestId: ids[0],
              visibilityAtFailure: "visible",
              previousTransportFailureRequestId: undefined,
            }),
          );
        }
      } finally {
        clock.mockRestore();
        fetchFailures = 0;
        queuedResponses.length = 0;
        Object.defineProperty(
          globalThis,
          "document",
          originalDocument ?? { configurable: true, value: undefined },
        );
        Object.defineProperty(
          navigator,
          "onLine",
          originalOnline ?? { configurable: true, value: undefined },
        );
      }
    },
  );

  it("keeps waiting for visibility when a brief mobile glance hides the tab again before the retry completes", async () => {
    const originalDocument = Object.getOwnPropertyDescriptor(
      globalThis,
      "document",
    );
    const originalOnline = Object.getOwnPropertyDescriptor(navigator, "onLine");
    const waitResolvers = [
      Promise.withResolvers<void>(),
      Promise.withResolvers<void>(),
    ];
    let waitIndex = 0;
    const events = new EventTarget();
    const doc = {
      visibilityState: "hidden",
      addEventListener(type: string, fn: EventListener): void {
        events.addEventListener(type, fn);
        if (type === "visibilitychange") {
          waitResolvers[waitIndex]?.resolve();
          waitIndex += 1;
        }
      },
      removeEventListener: events.removeEventListener.bind(events),
    };
    Object.defineProperty(globalThis, "document", {
      configurable: true,
      value: doc,
    });
    Object.defineProperty(navigator, "onLine", {
      configurable: true,
      value: true,
    });
    const started = 1_795_454_400_000;
    const firstSuspend = 10 * 60 * 1000;
    const secondSuspend = 5 * 60 * 1000;
    const clock = spyOn(Date, "now").mockReturnValue(started);
    try {
      const { callApi } = await import("./call-api");
      const rows: LogRow[] = [];
      const before = sentHeaders.length;
      // Attempt 1 fails while hidden; Attempt 2 starts on a brief glance and
      // fails while hidden again; Attempt 3 succeeds on the next visible return.
      fetchFailures = 2;
      queuedResponses.push(
        Response.json({
          success: true,
          data: creditsDefinition.GET.examples.responses?.default,
        }),
      );
      const pending = callApi<CreateApiEndpointAny>(
        creditsDefinition.GET,
        recordingLogger(rows),
        {
          isPublic: true,
          leadId: "00000000-0000-4000-8000-000000000002",
          roles: [],
        },
        "en-GLOBAL",
        undefined,
        undefined,
      );
      await waitResolvers[0].promise;
      // First brief glance: wake to visible, then immediately background again
      // so the retry fails while hidden.
      clock.mockReturnValue(started + firstSuspend);
      doc.visibilityState = "visible";
      events.dispatchEvent(new Event("visibilitychange"));
      doc.visibilityState = "hidden";
      await waitResolvers[1].promise;
      // Second return: stays visible and succeeds.
      clock.mockReturnValue(started + firstSuspend + secondSuspend);
      doc.visibilityState = "visible";
      events.dispatchEvent(new Event("visibilitychange"));
      expect((await pending).success).toBe(true);
      const ids = sentHeaders
        .slice(before)
        .map((headers) => headers[REQUEST_ID_HEADER_NAME]);
      expect(ids).toHaveLength(3);
      expect(
        rows.filter(
          (row) => row.message === "Endpoint transport failed: GET request",
        ),
      ).toHaveLength(0);
      const recovered = rows.find(
        (row) => row.message === "Endpoint request completed on retry",
      );
      expect(recovered?.metadata).toContainEqual(
        expect.objectContaining({
          requestId: ids[0],
          retryRequestId: ids[2],
          retryOutcome: "succeeded",
          hiddenTabRecovered: true,
          waitedForVisibleMs: firstSuspend + secondSuspend,
        }),
      );
    } finally {
      clock.mockRestore();
      fetchFailures = 0;
      queuedResponses.length = 0;
      Object.defineProperty(
        globalThis,
        "document",
        originalDocument ?? { configurable: true, value: undefined },
      );
      Object.defineProperty(
        navigator,
        "onLine",
        originalOnline ?? { configurable: true, value: undefined },
      );
    }
  });

  it("gives a hidden read woken into a stale socket one visible retry and recovers", async () => {
    const originalDocument = Object.getOwnPropertyDescriptor(
      globalThis,
      "document",
    );
    const originalOnline = Object.getOwnPropertyDescriptor(navigator, "onLine");
    const waiting = Promise.withResolvers<void>();
    const events = new EventTarget();
    const doc = {
      visibilityState: "hidden",
      addEventListener(type: string, fn: EventListener): void {
        events.addEventListener(type, fn);
        waiting.resolve();
      },
      removeEventListener: events.removeEventListener.bind(events),
    };
    Object.defineProperty(globalThis, "document", {
      configurable: true,
      value: doc,
    });
    Object.defineProperty(navigator, "onLine", {
      configurable: true,
      value: true,
    });
    const started = 1_795_454_400_000;
    const suspended = 20 * 60 * 1000;
    const clock = spyOn(Date, "now").mockReturnValue(started);
    try {
      const { callApi } = await import("./call-api");
      const rows: LogRow[] = [];
      const before = sentHeaders.length;
      // Attempt 1 fails while hidden, Attempt 2 fails on a stale post-wake
      // socket while visible, Attempt 3 succeeds.
      fetchFailures = 2;
      queuedResponses.push(
        Response.json({
          success: true,
          data: creditsDefinition.GET.examples.responses?.default,
        }),
      );
      const pending = callApi<CreateApiEndpointAny>(
        creditsDefinition.GET,
        recordingLogger(rows),
        {
          isPublic: true,
          leadId: "00000000-0000-4000-8000-000000000002",
          roles: [],
        },
        "en-GLOBAL",
        undefined,
        undefined,
      );
      await waiting.promise;
      clock.mockReturnValue(started + suspended);
      doc.visibilityState = "visible";
      events.dispatchEvent(new Event("visibilitychange"));
      expect((await pending).success).toBe(true);
      const ids = sentHeaders
        .slice(before)
        .map((headers) => headers[REQUEST_ID_HEADER_NAME]);
      expect(ids).toHaveLength(3);
      expect(
        rows.filter(
          (row) => row.message === "Endpoint transport failed: GET request",
        ),
      ).toHaveLength(0);
      expect(
        rows.find(
          (row) => row.message === "Endpoint request completed on retry",
        )?.metadata,
      ).toContainEqual(
        expect.objectContaining({
          requestId: ids[0],
          retryRequestId: ids[2],
          retryOutcome: "succeeded",
          hiddenTabRecovered: true,
          waitedForVisibleMs: suspended,
        }),
      );
      // The resend lost on the stale socket is named too, not only the last.
      expect(
        rows.find(
          (row) => row.message === "Endpoint request completed on retry",
        )?.metadata,
      ).toContainEqual(
        expect.objectContaining({
          replacedResends: [
            expect.objectContaining({ requestId: ids[1], phase: "fetch" }),
          ],
        }),
      );
    } finally {
      clock.mockRestore();
      fetchFailures = 0;
      queuedResponses.length = 0;
      Object.defineProperty(
        globalThis,
        "document",
        originalDocument ?? { configurable: true, value: undefined },
      );
      Object.defineProperty(
        navigator,
        "onLine",
        originalOnline ?? { configurable: true, value: undefined },
      );
    }
  });

  it.each([true, false])(
    "keeps a hidden read pending until its document can retry, or is discarded (%s)",
    async (discarded) => {
      const originalDocument = Object.getOwnPropertyDescriptor(
        globalThis,
        "document",
      );
      const originalWindow = Object.getOwnPropertyDescriptor(
        globalThis,
        "window",
      );
      const originalOnline = Object.getOwnPropertyDescriptor(
        navigator,
        "onLine",
      );
      const waiting = Promise.withResolvers<void>();
      const events = new EventTarget();
      const page = new EventTarget();
      const doc = {
        visibilityState: "hidden",
        addEventListener(type: string, fn: EventListener): void {
          events.addEventListener(type, fn);
          waiting.resolve();
        },
        removeEventListener: events.removeEventListener.bind(events),
      };
      Object.defineProperty(globalThis, "document", {
        configurable: true,
        value: doc,
      });
      Object.defineProperty(globalThis, "window", {
        configurable: true,
        value: page,
      });
      Object.defineProperty(navigator, "onLine", {
        configurable: true,
        value: false,
      });
      try {
        const { callApi } = await import("./call-api");
        const timeout = spyOn(globalThis, "setTimeout");
        const rows: LogRow[] = [];
        const before = sentHeaders.length;
        fetchFailures = 1;
        queuedResponses.push(
          Response.json({
            success: true,
            data: creditsDefinition.GET.examples.responses?.default,
          }),
        );
        try {
          const pending = callApi<CreateApiEndpointAny>(
            creditsDefinition.GET,
            recordingLogger(rows),
            {
              isPublic: true,
              leadId: "00000000-0000-4000-8000-000000000002",
              roles: [],
            },
            "en-GLOBAL",
            undefined,
            undefined,
          );
          await waiting.promise;
          expect(timeout.mock.calls.map(([, delay]) => delay)).not.toContain(
            10 * 60 * 1000,
          );
          page.dispatchEvent(
            Object.assign(new Event("pagehide"), { persisted: true }),
          );
          doc.visibilityState = "visible";
          events.dispatchEvent(new Event("visibilitychange"));
          await Promise.resolve();
          expect(sentHeaders.length - before).toBe(1);
          if (discarded) {
            page.dispatchEvent(
              Object.assign(new Event("pagehide"), { persisted: false }),
            );
          } else {
            Object.defineProperty(navigator, "onLine", {
              configurable: true,
              value: true,
            });
            page.dispatchEvent(new Event("online"));
          }
          expect((await pending).success).toBe(!discarded);
          expect(sentHeaders.length - before).toBe(discarded ? 1 : 2);
          expect(
            rows.filter(
              (row) => row.message === "Endpoint transport failed: GET request",
            ),
          ).toHaveLength(discarded ? 1 : 0);
          expect(
            rows.filter(
              (row) => row.message === "Endpoint request completed on retry",
            ),
          ).toHaveLength(discarded ? 0 : 1);
        } finally {
          timeout.mockRestore();
        }
      } finally {
        fetchFailures = 0;
        queuedResponses.length = 0;
        Object.defineProperty(
          globalThis,
          "document",
          originalDocument ?? { configurable: true, value: undefined },
        );
        Object.defineProperty(
          globalThis,
          "window",
          originalWindow ?? { configurable: true, value: undefined },
        );
        Object.defineProperty(
          navigator,
          "onLine",
          originalOnline ?? { configurable: true, value: undefined },
        );
      }
    },
  );

  it("resends a read-only write lost while the page was hidden once it is visible", async () => {
    const originalDocument = Object.getOwnPropertyDescriptor(
      globalThis,
      "document",
    );
    const originalOnline = Object.getOwnPropertyDescriptor(navigator, "onLine");
    const waiting = Promise.withResolvers<void>();
    const events = new EventTarget();
    // Prod 2026-11-30: the signup status poll started visible and the page
    // hid 309 ms later (person switched to their mail app).
    const doc = {
      visibilityState: "hidden",
      addEventListener(type: string, fn: EventListener): void {
        events.addEventListener(type, fn);
        waiting.resolve();
      },
      removeEventListener: events.removeEventListener.bind(events),
    };
    Object.defineProperty(globalThis, "document", {
      configurable: true,
      value: doc,
    });
    Object.defineProperty(navigator, "onLine", {
      configurable: true,
      value: true,
    });
    try {
      const { callApi } = await import("./call-api");
      const rows: LogRow[] = [];
      const before = sentHeaders.length;
      fetchFailures = 1;
      queuedResponses.push(
        Response.json({
          success: true,
          data: {
            address: "fixture@example.test",
            message: "Check your email.",
          },
        }),
      );
      const pending = callApi<CreateApiEndpointAny>(
        signupDefinition.PATCH,
        recordingLogger(rows),
        {
          isPublic: true,
          leadId: "00000000-0000-4000-8000-000000000002",
          roles: [],
        },
        "en-GLOBAL",
        { pendingId: "00000000-0000-4000-8000-000000000005" },
        undefined,
        undefined,
        { retryIdempotentTransport: true },
      );
      await waiting.promise;
      doc.visibilityState = "visible";
      events.dispatchEvent(new Event("visibilitychange"));
      expect((await pending).success).toBe(true);
      const ids = sentHeaders
        .slice(before)
        .map((headers) => headers[REQUEST_ID_HEADER_NAME]);
      expect(ids).toHaveLength(2);
      const failures = rows.filter((row) =>
        row.message.startsWith("Endpoint transport failed"),
      );
      expect(failures).toHaveLength(0);
      const recovery = rows.find(
        (row) => row.message === "Endpoint request completed on retry",
      );
      expect(recovery?.level).toBe("info");
      expect(recovery?.metadata).toContainEqual(
        expect.objectContaining({
          endpoint: "user/public/signup/PATCH",
          requestId: ids[0],
          retryRequestId: ids[1],
          retryOutcome: "succeeded",
          hiddenTabRecovered: true,
          hiddenTabRecoveryRequestId: ids[1],
          networkFailureKind: "page-hidden",
        }),
      );
    } finally {
      fetchFailures = 0;
      queuedResponses.length = 0;
      Object.defineProperty(
        globalThis,
        "document",
        originalDocument ?? { configurable: true, value: undefined },
      );
      Object.defineProperty(
        navigator,
        "onLine",
        originalOnline ?? { configurable: true, value: undefined },
      );
    }
  });

  it("resends a tool approval Android cut while the page went hidden once it is visible", async () => {
    // Load before the fake document exists (module setup reads `window`).
    const { callApi } = await import("./call-api");
    const { default: streamDefinitions } =
      await import("../../agent/ai-stream/stream/definition");
    const originalDocument = Object.getOwnPropertyDescriptor(
      globalThis,
      "document",
    );
    const originalOnline = Object.getOwnPropertyDescriptor(navigator, "onLine");
    const events = new EventTarget();
    let waiting = Promise.withResolvers<void>();
    // Prod 2026-12-08: Confirm tapped on a visible page, the page went hidden
    // and Android Chrome failed the stream POST 8.3 s in ("Failed to fetch").
    const doc = {
      visibilityState: "visible",
      addEventListener(type: string, fn: EventListener): void {
        events.addEventListener(type, fn);
        if (type === "visibilitychange") {
          waiting.resolve();
        }
      },
      removeEventListener: events.removeEventListener.bind(events),
    };
    Object.defineProperty(globalThis, "document", {
      configurable: true,
      value: doc,
    });
    Object.defineProperty(navigator, "onLine", {
      configurable: true,
      value: true,
    });
    try {
      const approval = {
        ...streamDefinitions.POST.requestSchema.parse(
          streamDefinitions.POST.examples.requests?.default,
        ),
        content: "",
        userMessageId: null,
        toolConfirmations: [
          {
            messageId: "00000000-0000-4000-8000-0000000000a1",
            confirmed: true,
          },
        ],
      };
      const user = {
        isPublic: false as const,
        id: "00000000-0000-4000-8000-000000000003",
        leadId: "00000000-0000-4000-8000-000000000002",
        roles: [],
      };
      const cutWhileHidden = (): Promise<Response> => {
        const cut = Promise.withResolvers<Response>();
        queuedResponses.push(cut.promise);
        return Promise.resolve().then(() => {
          doc.visibilityState = "hidden";
          cut.reject(new TypeError("Failed to fetch"));
          return cut.promise;
        });
      };
      const send = async (
        retryIdempotentTransport: boolean,
      ): Promise<{ success: boolean; requests: number }> => {
        doc.visibilityState = "visible";
        waiting = Promise.withResolvers<void>();
        const before = sentHeaders.length;
        void cutWhileHidden().catch(() => undefined);
        queuedResponses.push(
          Response.json({
            success: true,
            data: {
              success: true,
              messageId: "00000000-0000-4000-8000-0000000000b1",
              responseThreadId: approval.threadId,
            },
          }),
        );
        const pending = callApi<CreateApiEndpointAny>(
          streamDefinitions.POST,
          recordingLogger([]),
          user,
          "en-GLOBAL",
          approval,
          undefined,
          undefined,
          { retryIdempotentTransport },
        );
        if (retryIdempotentTransport) {
          await waiting.promise;
          doc.visibilityState = "visible";
          events.dispatchEvent(new Event("visibilitychange"));
        }
        const result = await pending;
        queuedResponses.length = 0;
        return {
          success: result.success,
          requests: sentHeaders.length - before,
        };
      };
      // Without the flag the approval is simply lost (what Flow saw).
      expect(await send(false)).toEqual({ success: false, requests: 1 });
      // Marked resendable: it waits for the page and goes out again.
      expect(await send(true)).toEqual({ success: true, requests: 2 });
    } finally {
      queuedResponses.length = 0;
      Object.defineProperty(
        globalThis,
        "document",
        originalDocument ?? { configurable: true, value: undefined },
      );
      Object.defineProperty(
        navigator,
        "onLine",
        originalOnline ?? { configurable: true, value: undefined },
      );
    }
  });

  it("counts online idempotent read aborts during pagehide teardown without suppressing writes or prolonged hidden drops", async () => {
    const { OperationalOutcome, isClientOperationalOutcome } =
      await import("../../logger/operational-outcomes");

    expect(
      isClientOperationalOutcome(
        OperationalOutcome.HTTP_READ_ABORTED_ON_PAGEHIDE,
      ),
    ).toBe(true);
    // The teardown window itself is tested in logger/page-lifecycle.test.ts.

    const originalDocument = Object.getOwnPropertyDescriptor(
      globalThis,
      "document",
    );
    const originalWindow = Object.getOwnPropertyDescriptor(
      globalThis,
      "window",
    );
    const originalOnline = Object.getOwnPropertyDescriptor(navigator, "onLine");
    const docEvents = new EventTarget();
    const pageEvents = new EventTarget();
    let waiting = Promise.withResolvers<void>();
    const doc = {
      visibilityState: "hidden",
      addEventListener: (type: string, listener: EventListener): void => {
        docEvents.addEventListener(type, listener);
        if (type === "visibilitychange") {
          waiting.resolve();
        }
      },
      removeEventListener: (type: string, listener: EventListener): void => {
        docEvents.removeEventListener(type, listener);
      },
    };
    const page = {
      addEventListener: (type: string, listener: EventListener): void => {
        pageEvents.addEventListener(type, listener);
      },
      removeEventListener: (type: string, listener: EventListener): void => {
        pageEvents.removeEventListener(type, listener);
      },
      dispatchEvent: (event: Event): boolean => pageEvents.dispatchEvent(event),
    };
    Object.defineProperty(globalThis, "document", {
      configurable: true,
      value: doc,
    });
    Object.defineProperty(globalThis, "window", {
      configurable: true,
      value: page,
    });
    Object.defineProperty(navigator, "onLine", {
      configurable: true,
      value: true,
    });
    let now = Date.now();
    const clock = spyOn(Date, "now").mockImplementation(() => now);
    try {
      const { callApi } = await import("./call-api");

      // 1. Online GET aborted right before pagehide (3o-uGXOeL5Iwts0q)
      const getRows: LogRow[] = [];
      fetchFailures = 1;
      const pendingGet = callApi<CreateApiEndpointAny>(
        creditsDefinition.GET,
        recordingLogger(getRows),
        {
          isPublic: true,
          leadId: "00000000-0000-4000-8000-000000000002",
          roles: [],
        },
        "en-GLOBAL",
        undefined,
        undefined,
      );
      await waiting.promise;
      page.dispatchEvent(
        Object.assign(new Event("pagehide"), { persisted: false }),
      );
      expect((await pendingGet).success).toBe(false);
      expect(
        getRows.filter((row) =>
          row.message.startsWith("Endpoint transport failed"),
        ),
      ).toHaveLength(0);
      expect(
        getRows.filter(
          (row) =>
            row.level === "info" &&
            row.message === OperationalOutcome.HTTP_READ_ABORTED_ON_PAGEHIDE,
        ),
      ).toHaveLength(1);

      // 2. Online signup-confirm read-only PATCH poll aborted on pagehide (RLuIkiTysK3RUqY7)
      // Start after the unload above (lifecycle timestamps are in ms).
      now += 5;
      waiting = Promise.withResolvers<void>();
      const patchRows: LogRow[] = [];
      fetchFailures = 1;
      const pendingPatch = callApi<CreateApiEndpointAny>(
        signupDefinition.PATCH,
        recordingLogger(patchRows),
        {
          isPublic: true,
          leadId: "00000000-0000-4000-8000-000000000002",
          roles: [],
        },
        "en-GLOBAL",
        { token: "fixture-token" },
        undefined,
        undefined,
        { retryIdempotentTransport: true },
      );
      await waiting.promise;
      page.dispatchEvent(
        Object.assign(new Event("pagehide"), { persisted: false }),
      );
      expect((await pendingPatch).success).toBe(false);
      expect(
        patchRows.filter((row) =>
          row.message.startsWith("Endpoint transport failed"),
        ),
      ).toHaveLength(0);
      expect(
        patchRows.filter(
          (row) =>
            row.level === "info" &&
            row.message === OperationalOutcome.HTTP_READ_ABORTED_ON_PAGEHIDE,
        ),
      ).toHaveLength(1);

      // 3. Visible read retry interrupted when the tab hides waits once and recovers to HTTP_RETRY (YhzBprLC0KsBJl8u)
      // A fresh document starts after the unloads above (the page lifecycle
      // records them with millisecond timestamps).
      now += 5;
      resetBrowserTransportEvidenceForTests();
      waiting = Promise.withResolvers<void>();
      doc.visibilityState = "visible";
      const retryRows: LogRow[] = [];
      const before = sentHeaders.length;
      fetchFailures = 1;
      const secondAttempt = holdNextFetch();
      queuedResponses.push(
        Response.json({
          success: true,
          data: creditsDefinition.GET.examples.responses?.default,
        }),
      );
      const pendingRetryRecovery = callApi<CreateApiEndpointAny>(
        creditsDefinition.GET,
        recordingLogger(retryRows),
        {
          isPublic: true,
          leadId: "00000000-0000-4000-8000-000000000002",
          roles: [],
        },
        "en-GLOBAL",
        undefined,
        undefined,
      );
      await secondAttempt.started;
      doc.visibilityState = "hidden";
      secondAttempt.reject(new TypeError("Failed to fetch"));
      await waiting.promise;
      doc.visibilityState = "visible";
      docEvents.dispatchEvent(new Event("visibilitychange"));
      expect((await pendingRetryRecovery).success).toBe(true);
      expect(sentHeaders.length - before).toBe(3);
      expect(
        retryRows.filter((row) =>
          row.message.startsWith("Endpoint transport failed"),
        ),
      ).toHaveLength(0);
      expect(
        retryRows.filter(
          (row) =>
            row.level === "info" &&
            row.message === OperationalOutcome.HTTP_RETRY,
        ),
      ).toHaveLength(1);
    } finally {
      clock.mockRestore();
      fetchFailures = 0;
      queuedResponses.length = 0;
      Object.defineProperty(
        globalThis,
        "document",
        originalDocument ?? { configurable: true, value: undefined },
      );
      Object.defineProperty(
        globalThis,
        "window",
        originalWindow ?? { configurable: true, value: undefined },
      );
      Object.defineProperty(
        navigator,
        "onLine",
        originalOnline ?? { configurable: true, value: undefined },
      );
    }
  });

  it("counts verified third-party HTML-200 captive-portal intercepts and returns localized guidance while keeping edge HTML responses at error", async () => {
    const { isThirdPartyHtmlPortalResponse } =
      await import("./call-api-report-policy");
    const { OperationalOutcome, isClientOperationalOutcome } =
      await import("../../logger/operational-outcomes");
    const { callApi } = await import("./call-api");

    const portalBase: Parameters<typeof isThirdPartyHtmlPortalResponse>[0] = {
      status: 200,
      server: null,
      contentType: "text/html",
      responseType: "basic",
      hasVibeCors: false,
      haUpstreamObserved: false,
      edgeRequestId: null,
      edgeTimingNode: null,
      proxyTimingStage: null,
      responseRequestId: null,
      via: null,
      poweredBy: null,
      servedBy: null,
    };
    expect(
      isClientOperationalOutcome(OperationalOutcome.NETWORK_PORTAL_INTERCEPTED),
    ).toBe(true);
    expect(isThirdPartyHtmlPortalResponse(portalBase)).toBe(true);
    expect(
      isThirdPartyHtmlPortalResponse({ ...portalBase, via: "1.1 Caddy" }),
    ).toBe(false);
    expect(
      isThirdPartyHtmlPortalResponse({
        ...portalBase,
        edgeTimingNode: "s1",
      }),
    ).toBe(false);
    expect(
      isThirdPartyHtmlPortalResponse({ ...portalBase, hasVibeCors: true }),
    ).toBe(false);
    expect(
      isThirdPartyHtmlPortalResponse({ ...portalBase, poweredBy: "Next.js" }),
    ).toBe(false);
    expect(isThirdPartyHtmlPortalResponse({ ...portalBase, status: 502 })).toBe(
      false,
    );
    expect(
      isThirdPartyHtmlPortalResponse({
        ...portalBase,
        contentType: "text/plain",
      }),
    ).toBe(false);

    // Full callApi round-trip for captive-portal lighttpd HTML-200 (ja7BM0n7-PWgkDgT)
    const portalRows: LogRow[] = [];
    const portalResponse = new Response(
      "<html><script>location='http://portal.local/'</script></html>",
      {
        status: 200,
        headers: {
          "content-type": "text/html",
          server: "lighttpd/1.4.19",
        },
      },
    );
    Object.defineProperty(portalResponse, "type", { value: "basic" });
    queuedResponses.push(portalResponse);
    const portalResult = await callApi<CreateApiEndpointAny>(
      creditsDefinition.GET,
      recordingLogger(portalRows),
      {
        isPublic: true,
        leadId: "00000000-0000-4000-8000-000000000002",
        roles: [],
      },
      "de-DE",
      undefined,
      undefined,
    );
    expect(portalResult.success).toBe(false);
    if (!portalResult.success) {
      expect(portalResult.expected).toBe(true);
      expect(portalResult.message).toContain("WLAN");
      expect(portalResult.message).not.toContain("status 200");
    }
    expect(portalRows.filter((row) => row.level === "error")).toHaveLength(0);
    expect(
      portalRows.filter(
        (row) =>
          row.level === "info" &&
          row.message === OperationalOutcome.NETWORK_PORTAL_INTERCEPTED,
      ),
    ).toHaveLength(1);

    // An HTML-200 carrying our edge `via: 1.1 Caddy` header remains an error
    const edgeRows: LogRow[] = [];
    const edgeHtmlResponse = new Response("<html><body>edge</body></html>", {
      status: 200,
      headers: {
        "content-type": "text/html",
        via: "1.1 Caddy",
      },
    });
    Object.defineProperty(edgeHtmlResponse, "type", { value: "basic" });
    queuedResponses.push(edgeHtmlResponse);
    const edgeResult = await callApi<CreateApiEndpointAny>(
      creditsDefinition.GET,
      recordingLogger(edgeRows),
      {
        isPublic: true,
        leadId: "00000000-0000-4000-8000-000000000002",
        roles: [],
      },
      "en-GLOBAL",
      undefined,
      undefined,
    );
    expect(edgeResult.success).toBe(false);
    if (!edgeResult.success) {
      expect(edgeResult.expected).toBeUndefined();
    }
    expect(
      edgeRows.filter(
        (row) =>
          row.level === "error" && row.message === "callApi: non-JSON response",
      ),
    ).toHaveLength(1);
  });

  it("recovers a GET that never dispatched and whose first retry lost its JSON body", async () => {
    const documentDescriptor = Object.getOwnPropertyDescriptor(
      globalThis,
      "document",
    );
    const pageEvents = new EventTarget();
    const windowDescriptor = Object.getOwnPropertyDescriptor(
      globalThis,
      "window",
    );
    Object.defineProperty(globalThis, "window", {
      configurable: true,
      value: {
        location: new URL(coreClientEnv.NEXT_PUBLIC_APP_URL),
        addEventListener: pageEvents.addEventListener.bind(pageEvents),
        removeEventListener: pageEvents.removeEventListener.bind(pageEvents),
      },
    });
    Object.defineProperty(globalThis, "document", {
      configurable: true,
      value: {
        visibilityState: "visible",
        addEventListener: pageEvents.addEventListener.bind(pageEvents),
        removeEventListener: pageEvents.removeEventListener.bind(pageEvents),
      },
    });
    const { callApi } = await import("./call-api");
    const { setConcurrentDropRetryDelaysForTests } = await import("./request-retry");
    const before = sentHeaders.length;
    const noTiming = resourceDiagnostics.resourceTiming(null);
    const timing = spyOn(
      resourceDiagnostics,
      "resourceTiming",
    ).mockImplementation(() => {
      if (sentHeaders.length === before + 1) {
        return {
          ...noTiming,
          responseStatus: 0,
          resourceTimingPhase: "no-request-start",
        };
      }
      if (sentHeaders.length === before + 2) {
        return {
          ...noTiming,
          responseStatus: 200,
          fetchTimingCorrelation: "edge-request-id",
          encodedBodySize: 8,
          resourceTimingPhase: "response",
        };
      }
      return noTiming;
    });
    setConcurrentDropRetryDelaysForTests([10, 15]);
    try {
      fetchFailures = 1;
      queuedResponses.push(
        new Response('{"succes', {
          headers: {
            "content-length": "226",
            "content-type": "application/json",
          },
        }),
        Response.json({
          success: true,
          data: creditsDefinition.GET.examples.responses?.default,
        }),
      );
      const start = performance.now();
      const result = await callApi<CreateApiEndpointAny>(
        creditsDefinition.GET,
        recordingLogger([]),
        {
          isPublic: true,
          leadId: "00000000-0000-4000-8000-000000000002",
          roles: [],
        },
        "en-GLOBAL",
        undefined,
        undefined,
      );
      expect(result.success).toBe(true);
      expect(sentHeaders.length - before).toBe(3);
      expect(performance.now() - start).toBeGreaterThanOrEqual(20);
    } finally {
      timing.mockRestore();
      setConcurrentDropRetryDelaysForTests();
      fetchFailures = 0;
      queuedResponses.length = 0;
      if (documentDescriptor) {
        Object.defineProperty(globalThis, "document", documentDescriptor);
      } else {
        Reflect.deleteProperty(globalThis, "document");
      }
      if (windowDescriptor) {
        Object.defineProperty(globalThis, "window", windowDescriptor);
      } else {
        Reflect.deleteProperty(globalThis, "window");
      }
    }
  });

  it("backs off and grants a second retry for idempotent GET reads during a concurrent WebSocket transport drop", async () => {
    let backoff: ReturnType<typeof observeRetryBackoff> | undefined;
    const documentDescriptor = Object.getOwnPropertyDescriptor(
      globalThis,
      "document",
    );
    const windowDescriptor = Object.getOwnPropertyDescriptor(
      globalThis,
      "window",
    );
    const navigatorDescriptor = Object.getOwnPropertyDescriptor(
      navigator,
      "onLine",
    );
    const pageEvents = new EventTarget();
    Object.defineProperty(globalThis, "document", {
      configurable: true,
      value: {
        visibilityState: "visible",
        addEventListener: pageEvents.addEventListener.bind(pageEvents),
        removeEventListener: pageEvents.removeEventListener.bind(pageEvents),
      },
    });
    Object.defineProperty(globalThis, "window", {
      configurable: true,
      value: {
        location: {
          origin: "http://localhost",
          href: "http://localhost/en-GLOBAL/threads/private/abc",
          pathname: "/en-GLOBAL/threads/private/abc",
        },
        addEventListener: pageEvents.addEventListener.bind(pageEvents),
        removeEventListener: pageEvents.removeEventListener.bind(pageEvents),
        dispatchEvent: pageEvents.dispatchEvent.bind(pageEvents),
      },
    });
    Object.defineProperty(navigator, "onLine", {
      configurable: true,
      value: true,
    });
    const { callApi } = await import("./call-api");
    const { setConcurrentDropRetryDelaysForTests } = await import("./request-retry");
    const { OperationalOutcome } =
      await import("../../logger/operational-outcomes");
    setConcurrentDropRetryDelaysForTests([15, 25]);
    try {
      // 1. Concurrent WS drop (-232 ms, _YWar9kTzQ1n649w): retry 1 also drops,
      // retry 2 succeeds after backoff -> single HTTP_RETRY, zero errors.
      const recoveredRows: LogRow[] = [];
      const beforeRecovered = sentHeaders.length;
      recordBrowserTransportFailure(
        "websocket",
        "ws-concurrent-drop-1",
        Date.now() - 232,
      );
      fetchFailures = 2;
      queuedResponses.push(
        Response.json({
          success: true,
          data: creditsDefinition.GET.examples.responses?.default,
        }),
      );
      const startedAt = Date.now();
      const recoveredResult = await callApi<CreateApiEndpointAny>(
        creditsDefinition.GET,
        recordingLogger(recoveredRows),
        {
          isPublic: true,
          leadId: "00000000-0000-4000-8000-000000000002",
          roles: [],
        },
        "en-GLOBAL",
        undefined,
        undefined,
      );
      expect(Date.now() - startedAt).toBeGreaterThanOrEqual(30);
      expect(recoveredResult.success).toBe(true);
      expect(sentHeaders.length - beforeRecovered).toBe(3);
      expect(recoveredRows.filter((row) => row.level === "error")).toHaveLength(
        0,
      );
      expect(
        recoveredRows.filter(
          (row) =>
            row.level === "info" &&
            row.message === OperationalOutcome.HTTP_RETRY,
        ),
      ).toHaveLength(1);

      // 2. Sustained outage: all 3 attempts fail -> still reports error.
      const outageRows: LogRow[] = [];
      const beforeOutage = sentHeaders.length;
      recordBrowserTransportFailure(
        "websocket",
        "ws-concurrent-drop-2",
        Date.now() - 100,
      );
      fetchFailures = 3;
      const outageResult = await callApi<CreateApiEndpointAny>(
        creditsDefinition.GET,
        recordingLogger(outageRows),
        {
          isPublic: true,
          leadId: "00000000-0000-4000-8000-000000000002",
          roles: [],
        },
        "en-GLOBAL",
        undefined,
        undefined,
      );
      expect(outageResult.success).toBe(false);
      expect(sentHeaders.length - beforeOutage).toBe(3);
      expect(
        outageRows.filter(
          (row) =>
            row.level === "error" &&
            row.message === "Endpoint transport failed: GET request",
        ).length,
      ).toBeGreaterThanOrEqual(1);

      // 3. A caller cancellation or pagehide ends an in-progress backoff.
      setConcurrentDropRetryDelaysForTests([5_000, 5_000]);
      jest.useFakeTimers();
      backoff = observeRetryBackoff(5_000);
      const cancellation = new AbortController();
      const cancelledRows: LogRow[] = [];
      const beforeCancellation = sentHeaders.length;
      recordBrowserTransportFailure(
        "websocket",
        "ws-cancelled-backoff",
        Date.now(),
      );
      fetchFailures = 1;
      const cancelledRequest = callApi<CreateApiEndpointAny>(
        creditsDefinition.GET,
        recordingLogger(cancelledRows),
        {
          isPublic: true,
          leadId: "00000000-0000-4000-8000-000000000002",
          roles: [],
        },
        "en-GLOBAL",
        undefined,
        undefined,
        undefined,
        { signal: cancellation.signal },
      );
      await backoff.armed;
      backoff.restore();
      backoff = undefined;
      cancellation.abort();
      expect((await cancelledRequest).success).toBe(false);
      expect(sentHeaders.length - beforeCancellation).toBe(1);
      expect(cancelledRows).toContainEqual(
        expect.objectContaining({
          level: "error",
          message: "Endpoint transport failed: GET request",
        }),
      );

      const unloadRows: LogRow[] = [];
      const beforeUnload = sentHeaders.length;
      // The drops of the earlier steps are nearer and would be matched first.
      resetBrowserTransportEvidenceForTests();
      recordBrowserTransportFailure(
        "websocket",
        "ws-concurrent-drop-3",
        // Outside the page lifecycle's teardown window: its own failure.
        Date.now() - 1_500,
      );
      fetchFailures = 1;
      backoff = observeRetryBackoff(5_000);
      const unloadPromise = callApi<CreateApiEndpointAny>(
        creditsDefinition.GET,
        recordingLogger(unloadRows),
        {
          isPublic: true,
          leadId: "00000000-0000-4000-8000-000000000002",
          roles: [],
        },
        "en-GLOBAL",
        undefined,
        undefined,
      );
      await backoff.armed;
      backoff.restore();
      backoff = undefined;
      pageEvents.dispatchEvent(
        Object.assign(new Event("pagehide"), { persisted: false }),
      );
      const unloadResult = await unloadPromise;
      expect(unloadResult.success).toBe(false);
      expect(sentHeaders.length - beforeUnload).toBe(1);
      expect(unloadRows.filter((row) => row.level === "error")).toHaveLength(1);

      // 3b. A later unload during backoff also retains the original error.
      // Start after 3a's pagehide millisecond: a request that starts in the
      // same millisecond counts that unload as its own (`at >= startedAt`),
      // which made this step fail about half the time.
      jest.advanceTimersByTime(5);
      const lateUnloadRows: LogRow[] = [];
      recordBrowserTransportFailure(
        "websocket",
        "ws-concurrent-drop-3b",
        Date.now() - 50,
      );
      fetchFailures = 1;
      backoff = observeRetryBackoff(5_000);
      const lateUnloadPromise = callApi<CreateApiEndpointAny>(
        creditsDefinition.GET,
        recordingLogger(lateUnloadRows),
        {
          isPublic: true,
          leadId: "00000000-0000-4000-8000-000000000002",
          roles: [],
        },
        "en-GLOBAL",
        undefined,
        undefined,
      );
      await backoff.armed;
      backoff.restore();
      backoff = undefined;
      const lateNow = spyOn(Date, "now").mockReturnValue(Date.now() + 1_500);
      try {
        pageEvents.dispatchEvent(
          Object.assign(new Event("pagehide"), { persisted: false }),
        );
      } finally {
        lateNow.mockRestore();
      }
      expect((await lateUnloadPromise).success).toBe(false);
      expect(
        lateUnloadRows.filter(
          (row) =>
            row.level === "error" &&
            row.message === "Endpoint transport failed: GET request",
        ),
      ).toHaveLength(1);
      // 4. Sibling HTTP transport drop within 2 s (prod uaFJD3Dx_KpOGALA:
      // shared H2 connection reset without a WebSocket drop): backs off across
      // two retries and recovers to HTTP_RETRY with zero errors. A new
      // document: the one above unloaded (its lifecycle keeps that pagehide).
      jest.useRealTimers();
      Object.defineProperty(globalThis, "window", {
        configurable: true,
        value: { ...window },
      });
      resetBrowserTransportEvidenceForTests();
      setConcurrentDropRetryDelaysForTests([15, 25]);
      const siblingRows: LogRow[] = [];
      const beforeSibling = sentHeaders.length;
      recordBrowserTransportFailure(
        "http",
        "sibling-http-h2-drop-1",
        Date.now() - 80,
      );
      fetchFailures = 2;
      queuedResponses.push(
        Response.json({
          success: true,
          data: creditsDefinition.GET.examples.responses?.default,
        }),
      );
      const siblingStartedAt = Date.now();
      const siblingResult = await callApi<CreateApiEndpointAny>(
        creditsDefinition.GET,
        recordingLogger(siblingRows),
        {
          isPublic: true,
          leadId: "00000000-0000-4000-8000-000000000002",
          roles: [],
        },
        "en-GLOBAL",
        undefined,
        undefined,
      );
      expect(Date.now() - siblingStartedAt).toBeGreaterThanOrEqual(30);
      expect(siblingResult.success).toBe(true);
      expect(sentHeaders.length - beforeSibling).toBe(3);
      expect(siblingRows.filter((row) => row.level === "error")).toHaveLength(
        0,
      );
      expect(
        siblingRows.filter(
          (row) =>
            row.level === "info" &&
            row.message === OperationalOutcome.HTTP_RETRY,
        ),
      ).toHaveLength(1);
    } finally {
      backoff?.restore();
      jest.useRealTimers();
      setConcurrentDropRetryDelaysForTests();
      if (documentDescriptor) {
        Object.defineProperty(globalThis, "document", documentDescriptor);
      } else {
        Reflect.deleteProperty(globalThis, "document");
      }
      if (windowDescriptor) {
        Object.defineProperty(globalThis, "window", windowDescriptor);
      } else {
        Reflect.deleteProperty(globalThis, "window");
      }
      if (navigatorDescriptor) {
        Object.defineProperty(navigator, "onLine", navigatorDescriptor);
      }
    }
  });

  it.each([
    "hidden telemetry",
    "visible read",
    "hidden interrupted body",
  ] as const)(
    "waits for visibility and connectivity to retry a %s",
    async (scenario) => {
      const originalIsBrowser = platform.isBrowser;
      platform.isBrowser = true;
      const documentDescriptor = Object.getOwnPropertyDescriptor(
        globalThis,
        "document",
      );
      const windowDescriptor = Object.getOwnPropertyDescriptor(
        globalThis,
        "window",
      );
      const navigatorDescriptor = Object.getOwnPropertyDescriptor(
        navigator,
        "onLine",
      );
      const docEvents = new EventTarget();
      const pageEvents = new EventTarget();
      const waiting = Promise.withResolvers<void>();
      let visibilityState: DocumentVisibilityState =
        scenario === "visible read" ? "visible" : "hidden";
      let online = false;
      Object.defineProperty(globalThis, "document", {
        configurable: true,
        value: {
          get visibilityState(): DocumentVisibilityState {
            return visibilityState;
          },
          addEventListener: (type: string, listener: EventListener): void => {
            docEvents.addEventListener(type, listener);
            if (type === "visibilitychange") {
              waiting.resolve();
            }
          },
          removeEventListener: docEvents.removeEventListener.bind(docEvents),
        },
      });
      Object.defineProperty(globalThis, "window", {
        configurable: true,
        value: {
          location: {
            href: "https://unbottled.ai/en-GLOBAL/subscription/overview",
            origin: "https://unbottled.ai",
            pathname: "/en-GLOBAL/subscription/overview",
          },
          addEventListener: pageEvents.addEventListener.bind(pageEvents),
          removeEventListener: pageEvents.removeEventListener.bind(pageEvents),
        },
      });
      Object.defineProperty(navigator, "onLine", {
        configurable: true,
        get: () => online,
      });

      try {
        const { callApi } = await import("./call-api");
        const rows: LogRow[] = [];
        const before = sentHeaders.length;
        const telemetry = scenario === "hidden telemetry";
        if (scenario === "hidden interrupted body") {
          queuedResponses.push(
            new Response(
              new ReadableStream({
                start(controller) {
                  controller.error(
                    new DOMException(
                      "The operation was aborted.",
                      "AbortError",
                    ),
                  );
                },
              }),
              { headers: { "content-type": "application/json" } },
            ),
          );
        } else {
          fetchFailures = 1;
        }
        queuedResponses.push(
          telemetry
            ? recordedResponse()
            : Response.json({
                success: true,
                data: creditsDefinition.GET.examples.responses?.default,
              }),
        );

        const pending = callApi<CreateApiEndpointAny>(
          telemetry ? webVitalsDefinition.POST : creditsDefinition.GET,
          recordingLogger(rows),
          {
            isPublic: true,
            leadId: "00000000-0000-4000-8000-000000000002",
            roles: [],
          },
          "en-GLOBAL",
          telemetry
            ? webVitalsDefinition.POST.examples.requests?.default
            : undefined,
          undefined,
        );

        await waiting.promise;
        // Page returns visible while the device is still offline: must keep waiting.
        visibilityState = "visible";
        docEvents.dispatchEvent(new Event("visibilitychange"));
        await nextTurn();
        expect(sentHeaders.length - before).toBe(1);
        expect(
          rows.filter((row) =>
            row.message.startsWith("Endpoint transport failed"),
          ),
        ).toHaveLength(0);

        // Device comes back online ~840 ms later: retry fires and recovers cleanly.
        online = true;
        pageEvents.dispatchEvent(new Event("online"));
        expect((await pending).success).toBe(true);
        expect(sentHeaders.length - before).toBe(2);
        expect(
          rows.filter((row) =>
            row.message.startsWith("Endpoint transport failed"),
          ),
        ).toHaveLength(0);
        expect(rows).toContainEqual(
          expect.objectContaining({
            level: "info",
            message: "Endpoint request completed on retry",
          }),
        );
      } finally {
        platform.isBrowser = originalIsBrowser;
        fetchFailures = 0;
        queuedResponses.length = 0;
        if (documentDescriptor) {
          Object.defineProperty(globalThis, "document", documentDescriptor);
        } else {
          Reflect.deleteProperty(globalThis, "document");
        }
        if (windowDescriptor) {
          Object.defineProperty(globalThis, "window", windowDescriptor);
        } else {
          Reflect.deleteProperty(globalThis, "window");
        }
        if (navigatorDescriptor) {
          Object.defineProperty(navigator, "onLine", navigatorDescriptor);
        }
      }
    },
  );

  it("counts a web vitals batch lost before any response as requeued, not a transport error (prod alnFnL96Uy0GKg56)", async () => {
    const { callApi } = await import("./call-api");
    const { OperationalOutcome } =
      await import("../../logger/operational-outcomes");
    const rows: LogRow[] = [];
    fetchFailures = 2;
    try {
      const result = await callApi<CreateApiEndpointAny>(
        webVitalsDefinition.POST,
        recordingLogger(rows),
        {
          isPublic: true,
          leadId: "00000000-0000-4000-8000-000000000002",
          roles: [],
        },
        "en-GLOBAL",
        webVitalsDefinition.POST.examples.requests?.default,
        undefined,
      );
      expect(result.success).toBe(false);
      // The reporter re-queues the batch on exactly this flag.
      expect(result.success ? undefined : result.noHttpResponse).toBe(true);
      expect(rows.filter((row) => row.level === "error")).toHaveLength(0);
      expect(rows).toContainEqual(
        expect.objectContaining({
          level: "info",
          message: OperationalOutcome.WEB_VITALS_REQUEUED,
        }),
      );
    } finally {
      fetchFailures = 0;
    }
  });

  it.each([
    [404, false, false, "refused"],
    [404, false, true, "refused"],
    [404, true, false, "refused"],
    [503, false, false, "refused"],
    [503, false, true, "refused"],
    [503, true, false, "refused"],
    [503, false, false, null],
    [503, false, true, null],
    [503, true, false, null],
  ])("resends a refused web vitals %i only without an edge receipt (edge receipt: %s) and drops the error once our edge answered the resend (%s, body: %s)", async (status, edgeReceipt, resendReachedEdge, body) => {
    const { callApi } = await import("./call-api");
    const { OperationalOutcome } =
      await import("next-vibe/logger/operational-outcomes");
    const dom = await import("next-vibe/ui/lib/dom");
    const visibility = spyOn(dom, "getVisibilityState").mockReturnValue(
      "visible",
    );
    const online = spyOn(media, "isOnline").mockReturnValue(true);
    const currentPath = spyOn(location, "getCurrentPathname").mockReturnValue(
      "/fr-FR/story",
    );
    const origin = new URL(coreClientEnv.NEXT_PUBLIC_APP_URL).origin;
    const currentOrigin = spyOn(location, "getCurrentOrigin").mockReturnValue(
      origin,
    );
    const originalIsBrowser = platform.isBrowser;
    platform.isBrowser = true;
    const rows: LogRow[] = [];
    const before = sentHeaders.length;
    const response = new Response(body, {
      status,
      headers: {
        ...(body !== null && { "content-type": "text/plain" }),
        ...(edgeReceipt && { "server-timing": 'vibe-edge;desc="s2"' }),
      },
    });
    Object.defineProperties(response, {
      type: { value: "basic" },
      url: { value: `${origin}/api/fr-FR/analytics/web-vitals` },
    });
    const resend = recordedResponse();
    if (resendReachedEdge) {
      resend.headers.set("server-timing", 'vibe-edge;desc="s2"');
    }
    queuedResponses.push(response, resend);

    try {
      const result = await callApi<CreateApiEndpointAny>(
        webVitalsDefinition.POST,
        recordingLogger(rows),
        {
          isPublic: true,
          leadId: "00000000-0000-4000-8000-000000000002",
          roles: [],
        },
        "fr-FR",
        webVitalsDefinition.POST.examples.requests?.default,
        undefined,
      );
      expect(result.success).toBe(!edgeReceipt);
      expect(sentHeaders.length - before).toBe(edgeReceipt ? 1 : 2);
      if (!edgeReceipt) {
        expect(sentBodies[before]).toBe(sentBodies[before + 1]);
      }
      const errors = rows.filter((row) => row.level === "error");
      if (resendReachedEdge) {
        expect(errors).toHaveLength(0);
        expect(
          rows.filter((row) => row.message === OperationalOutcome.HTTP_RETRY),
        ).toHaveLength(1);
        return;
      }
      expect(errors).toHaveLength(1);
      expect(errors[0]).toMatchObject({
        message: "callApi: non-JSON response",
        metadata: expect.arrayContaining([
          expect.objectContaining({
            status,
            responseUrl: "requested-path",
            ...(edgeReceipt
              ? { edgeTimingNode: "s2" }
              : { retryOutcome: "succeeded" }),
          }),
        ]),
      });
    } finally {
      visibility.mockRestore();
      online.mockRestore();
      currentPath.mockRestore();
      currentOrigin.mockRestore();
      platform.isBrowser = originalIsBrowser;
      queuedResponses.length = 0;
    }
  });

  it.each([true, false])("resends an unattributed empty web vitals receipt while hidden and keeps the failed receipt (retry succeeds: %s)", async (recovered) => {
    const { callApi } = await import("./call-api");
    const dom = await import("next-vibe/ui/lib/dom");
    const visibility = spyOn(dom, "getVisibilityState").mockReturnValue(
      "hidden",
    );
    const online = spyOn(media, "isOnline").mockReturnValue(true);
    const currentPath = spyOn(location, "getCurrentPathname").mockReturnValue(
      "/id-ID/threads/incognito/new",
    );
    const currentOrigin = spyOn(location, "getCurrentOrigin").mockReturnValue(
      new URL(coreClientEnv.NEXT_PUBLIC_APP_URL).origin,
    );
    const originalIsBrowser = platform.isBrowser;
    platform.isBrowser = true;
    const rows: LogRow[] = [];
    const before = sentHeaders.length;
    const emptyReceipt = (): Response =>
      Response.json({}, { headers: { "content-length": "2" } });
    queuedResponses.push(
      emptyReceipt(),
      recovered
        ? Response.json({
            success: true,
            data: webVitalsDefinition.POST.examples.responses?.default,
          })
        : emptyReceipt(),
    );
    try {
      const result = await callApi<CreateApiEndpointAny>(
        webVitalsDefinition.POST,
        recordingLogger(rows),
        {
          isPublic: true,
          leadId: "00000000-0000-4000-8000-000000000002",
          roles: [],
        },
        "id-ID",
        webVitalsDefinition.POST.examples.requests?.default,
        undefined,
      );
      expect(result.success).toBe(recovered);
      expect(sentHeaders.length - before).toBe(2);
      expect(sentBodies[before]).toBe(sentBodies[before + 1]);
      expect(sentKeepalive.slice(before)).toEqual([true, true]);
      const errors = rows.filter((row) => row.level === "error");
      expect(errors).toHaveLength(1);
      expect(errors[0]).toEqual(
        expect.objectContaining({
          message: "Endpoint call failed: analytics/web-vitals/POST",
          metadata: expect.arrayContaining([
            expect.objectContaining({
              retryOutcome: recovered ? "succeeded" : "failed",
              ...(!recovered && {
                retryFailureProgress: expect.objectContaining({
                  malformedResponseShape: expect.objectContaining({
                    bodyFieldCount: 0,
                    declaredLengthBytes: 2,
                    hasAppCors: false,
                    hasHaUpstream: false,
                  }),
                }),
              }),
            }),
          ]),
        }),
      );
    } finally {
      visibility.mockRestore();
      online.mockRestore();
      currentPath.mockRestore();
      currentOrigin.mockRestore();
      platform.isBrowser = originalIsBrowser;
      queuedResponses.length = 0;
    }
  });

  it("counts a web vitals POST whose 200 came from our app as stored when only the body read broke (prod nkHEF5WkgqoPUN__)", async () => {
    const { callApi } = await import("./call-api");
    const { OperationalOutcome } =
      await import("../../logger/operational-outcomes");
    const rows: LogRow[] = [];
    try {
      const result = await callApi<CreateApiEndpointAny>(
        webVitalsDefinition.POST,
        recordingLogger(rows),
        {
          isPublic: true,
          leadId: "00000000-0000-4000-8000-000000000002",
          roles: [],
        },
        "en-GLOBAL",
        webVitalsDefinition.POST.examples.requests?.default,
        undefined,
        (id) => {
          // iOS hands over the headers, then the body read fails.
          const body = new ReadableStream<Uint8Array>({
            start(controller): void {
              controller.error(new TypeError("Load failed"));
            },
          });
          queuedResponses.push(
            new Response(body, {
              status: 200,
              headers: {
                "content-type": "application/json",
                [REQUEST_ID_HEADER_NAME]: id,
              },
            }),
          );
        },
      );
      expect(result.success).toBe(false);
      expect(rows.filter((row) => row.level === "error")).toHaveLength(0);
      expect(rows).toContainEqual(
        expect.objectContaining({
          level: "info",
          message: OperationalOutcome.HTTP_WRITE_ADMITTED_RESPONSE_LOST,
        }),
      );
    } finally {
      queuedResponses.length = 0;
    }
  });

  it("counts a keepalive web vitals 200 with echoed requestId and declared length when WebKit throws SyntaxError on truncated JSON (prod LX8qW_ATghWJ4lTK)", async () => {
    const { callApi } = await import("./call-api");
    const { OperationalOutcome } =
      await import("../../logger/operational-outcomes");
    const { shouldRetryPreRequestFormMutation } =
      await import("./use-api-mutation-form");
    const imageGenDef = (
      await import("../../agent/media/image-generation/definition")
    ).default;

    // Credit-bearing form mutations must not auto-retry on Chromium's
    // `no-request-start` timing (prod kFmo4rJKgq-5Ab6F + CVtGwyRWoYs89gaw).
    expect(shouldRetryPreRequestFormMutation(imageGenDef.POST)).toBe(false);
    expect(shouldRetryPreRequestFormMutation({ credits: 2 })).toBe(false);
    expect(shouldRetryPreRequestFormMutation({ credits: 0 })).toBe(true);
    expect(shouldRetryPreRequestFormMutation(signupDefinition.POST)).toBe(true);

    const originalIsBrowser = platform.isBrowser;
    const documentDescriptor = Object.getOwnPropertyDescriptor(
      globalThis,
      "document",
    );
    const windowDescriptor = Object.getOwnPropertyDescriptor(
      globalThis,
      "window",
    );
    const fakeDocument = new EventTarget();
    Object.defineProperty(fakeDocument, "visibilityState", {
      value: "visible",
      configurable: true,
    });
    const fakeWindow = Object.assign(new EventTarget(), {
      location: {
        origin: "https://example.com",
        pathname: "/en-GLOBAL/threads/incognito/new",
        href: "https://example.com/en-GLOBAL/threads/incognito/new",
      },
    });
    platform.isBrowser = true;
    Object.defineProperty(globalThis, "document", {
      value: fakeDocument,
      configurable: true,
    });
    Object.defineProperty(globalThis, "window", {
      value: fakeWindow,
      configurable: true,
    });
    const makeTruncatedJsonResponse = (
      headers: Record<string, string>,
    ): Response => {
      return new Response("", { status: 200, headers });
    };
    try {
      const admittedRows: LogRow[] = [];
      const admitted = await callApi<CreateApiEndpointAny>(
        webVitalsDefinition.POST,
        recordingLogger(admittedRows),
        {
          isPublic: true,
          leadId: "00000000-0000-4000-8000-000000000002",
          roles: [],
        },
        "en-GLOBAL",
        webVitalsDefinition.POST.examples.requests?.default,
        undefined,
        (id) => {
          queuedResponses.push(
            makeTruncatedJsonResponse({
              "content-type": "application/json",
              "content-length": "38",
              [REQUEST_ID_HEADER_NAME]: id,
            }),
          );
        },
      );
      expect(admitted.success).toBe(false);
      expect(admittedRows.filter((row) => row.level === "error")).toHaveLength(
        0,
      );
      expect(admittedRows).toContainEqual(
        expect.objectContaining({
          level: "info",
          message: OperationalOutcome.HTTP_WRITE_ADMITTED_RESPONSE_LOST,
        }),
      );

      // Without a declared positive Content-Length, keep logging as an error.
      const zeroLenRows: LogRow[] = [];
      await callApi<CreateApiEndpointAny>(
        webVitalsDefinition.POST,
        recordingLogger(zeroLenRows),
        {
          isPublic: true,
          leadId: "00000000-0000-4000-8000-000000000002",
          roles: [],
        },
        "en-GLOBAL",
        webVitalsDefinition.POST.examples.requests?.default,
        undefined,
        (id) => {
          queuedResponses.push(
            makeTruncatedJsonResponse({
              "content-type": "application/json",
              "content-length": "0",
              [REQUEST_ID_HEADER_NAME]: id,
            }),
          );
        },
      );
      expect(zeroLenRows).toContainEqual(
        expect.objectContaining({
          level: "error",
          message: "Endpoint call failed: analytics/web-vitals/POST",
        }),
      );

      // Without an echoed matching requestId, keep logging as an error.
      const unattributedRows: LogRow[] = [];
      await callApi<CreateApiEndpointAny>(
        webVitalsDefinition.POST,
        recordingLogger(unattributedRows),
        {
          isPublic: true,
          leadId: "00000000-0000-4000-8000-000000000002",
          roles: [],
        },
        "en-GLOBAL",
        webVitalsDefinition.POST.examples.requests?.default,
        undefined,
        () => {
          queuedResponses.push(
            makeTruncatedJsonResponse({
              "content-type": "application/json",
              "content-length": "38",
            }),
          );
        },
      );
      expect(unattributedRows).toContainEqual(
        expect.objectContaining({
          level: "error",
          message: "Endpoint call failed: analytics/web-vitals/POST",
        }),
      );
    } finally {
      queuedResponses.length = 0;
      platform.isBrowser = originalIsBrowser;
      if (documentDescriptor) {
        Object.defineProperty(globalThis, "document", documentDescriptor);
      } else {
        Reflect.deleteProperty(globalThis, "document");
      }
      if (windowDescriptor) {
        Object.defineProperty(globalThis, "window", windowDescriptor);
      } else {
        Reflect.deleteProperty(globalThis, "window");
      }
    }
  });

  it.each([
    ["external_service_error", true, 0],
    ["external_service_error", false, 1],
    ["internal_error", true, 1],
  ])("leaves an upstream failure to the server only when it answered this request (%s, echoed %s)", async (key, echoed, errorRows) => {
    const { callApi } = await import("./call-api");
    const rows: LogRow[] = [];
    const reportedIds: string[] = [];
    let issuedId = "";
    try {
      await callApi<CreateApiEndpointAny>(
        aiStreamDefinition.POST,
        recordingLogger(rows),
        {
          isPublic: true,
          leadId: "00000000-0000-4000-8000-000000000002",
          roles: [],
        },
        "en-GLOBAL",
        {},
        undefined,
        (id) => {
          issuedId = id;
          queuedResponses.push(
            Response.json(
              {
                success: false,
                message: "The provider reports this model as down.",
                errorType: { errorKey: `errorTypes.${key}`, errorCode: 500 },
              },
              {
                status: 500,
                headers: echoed ? { [REQUEST_ID_HEADER_NAME]: id } : {},
              },
            ),
          );
        },
        { onTransportFailureReported: (id) => reportedIds.push(id) },
      );
      expect(rows.filter((row) => row.level === "error")).toHaveLength(
        errorRows,
      );
      // Either way the failure has its one row, so the chat adds none.
      expect(reportedIds).toEqual([issuedId]);
    } finally {
      queuedResponses.length = 0;
    }
  });

  it("notifies onTransportFailureReported when callApi logs a canonical 5xx Endpoint call failed error (prod FSXtwp72UB1zSOoB)", async () => {
    const { callApi } = await import("./call-api");
    const rows: LogRow[] = [];
    const reportedIds: string[] = [];
    let issuedId: string | undefined;
    queuedResponses.push(
      Response.json(
        {
          success: false,
          message: "Service temporarily unavailable",
          errorType: {
            errorKey: "errorTypes.internal_error",
            errorCode: 503,
          },
        },
        { status: 503 },
      ),
    );
    try {
      const result = await callApi<CreateApiEndpointAny>(
        webVitalsDefinition.POST,
        recordingLogger(rows),
        {
          isPublic: true,
          leadId: "00000000-0000-4000-8000-000000000002",
          roles: [],
        },
        "en-GLOBAL",
        {
          path: "/en-GLOBAL/threads/private/new",
          device: "enums.device.desktop",
          metrics: [],
        },
        undefined,
        (id) => {
          issuedId = id;
        },
        {
          onTransportFailureReported: (id) => {
            reportedIds.push(id);
          },
        },
      );
      expect(result.success).toBe(false);
      expect(issuedId).toBeDefined();
      expect(reportedIds).toEqual(issuedId ? [issuedId] : []);
      expect(rows).toContainEqual(
        expect.objectContaining({
          level: "error",
          message: "Endpoint call failed: analytics/web-vitals/POST",
        }),
      );
    } finally {
      queuedResponses.length = 0;
    }
  });

  it("counts a write whose lost response the caller proves stored, and reports it otherwise (prod a_YdKZQAtIFQSIjI)", async () => {
    const { callApi } = await import("./call-api");
    const { OperationalOutcome } =
      await import("../../logger/operational-outcomes");
    const user = {
      isPublic: true as const,
      leadId: "00000000-0000-4000-8000-000000000002",
      roles: [],
    };
    const send = async (
      confirmLostWrite: (requestId: string) => Promise<boolean>,
    ): Promise<{
      rows: LogRow[];
      asked: string[];
      issued: string[];
      reported: string[];
      success: boolean;
      lostResponseAdmitted: true | undefined;
    }> => {
      const rows: LogRow[] = [];
      const asked: string[] = [];
      const issued: string[] = [];
      const reported: string[] = [];
      const result = await callApi<CreateApiEndpointAny>(
        signupDefinition.PATCH,
        recordingLogger(rows),
        user,
        "en-US",
        { pendingId: "00000000-0000-4000-8000-000000000004" },
        undefined,
        (id) => {
          issued.push(id);
        },
        {
          onTransportFailureReported: (id) => {
            reported.push(id);
          },
          confirmLostWrite: (id) => {
            asked.push(id);
            return confirmLostWrite(id);
          },
        },
      );
      return {
        rows,
        asked,
        issued,
        reported,
        success: result.success,
        lostResponseAdmitted: result.success
          ? undefined
          : result.lostResponseAdmitted,
      };
    };
    const previousDocument = Object.getOwnPropertyDescriptor(
      globalThis,
      "document",
    );
    const page = { visibilityState: "visible" };
    Object.defineProperty(globalThis, "document", {
      configurable: true,
      value: page,
    });
    try {
      // The browser lost the response and the server holds the write.
      fetchFailures = 1;
      const stored = await send(() => {
        page.visibilityState = "hidden";
        return Promise.resolve(true);
      });
      expect(stored.success).toBe(false);
      // The form shows where the result lands instead of an error.
      expect(stored.lostResponseAdmitted).toBe(true);
      expect(stored.asked).toEqual(stored.issued);
      expect(stored.issued).toHaveLength(1);
      expect(stored.reported).toEqual([]);
      expect(
        stored.rows.filter((r) => r.level === "error" || r.level === "warn"),
      ).toEqual([]);
      expect(stored.rows).toContainEqual(
        expect.objectContaining({
          level: "info",
          message: OperationalOutcome.HTTP_WRITE_ADMITTED_RESPONSE_LOST,
          metadata: expect.arrayContaining([
            expect.objectContaining({
              requestId: stored.issued[0],
              responseReceived: false,
              visibilityAtFailure: "visible",
              lostWriteConfirmation: {
                outcome: "confirmed",
                durationMs: expect.any(Number),
              },
            }),
          ]),
        }),
      );

      // No proof (write not found, or the proof read failed): still an error.
      for (const { confirm, outcome } of [
        {
          confirm: (): Promise<boolean> => Promise.resolve(false),
          outcome: "unconfirmed",
        },
        {
          confirm: (): Promise<boolean> =>
            Promise.reject(new Error("proof read failed")),
          outcome: "check-rejected",
        },
      ]) {
        fetchFailures = 1;
        const lost = await send(confirm);
        expect(lost.lostResponseAdmitted).toBeUndefined();
        expect(lost.asked).toHaveLength(1);
        expect(lost.reported).toEqual(lost.issued);
        expect(lost.rows).toContainEqual(
          expect.objectContaining({
            level: "error",
            message: "Endpoint transport failed: PATCH request",
            metadata: expect.arrayContaining([
              expect.objectContaining({
                transportAttempt: expect.objectContaining({
                  phase: "fetch",
                  visibility: "hidden",
                }),
                lostWriteConfirmation: {
                  outcome,
                  durationMs: expect.any(Number),
                },
              }),
            ]),
          }),
        );
        expect(
          lost.rows.some(
            (r) =>
              r.message ===
              OperationalOutcome.HTTP_WRITE_ADMITTED_RESPONSE_LOST,
          ),
        ).toBe(false);
      }

      // A server answer is never a lost response: the caller is not asked.
      const answered = await send(() => Promise.resolve(true));
      expect(answered.asked).toEqual([]);
      expect(answered.rows).toContainEqual(
        expect.objectContaining({
          level: "error",
          message: "Endpoint call failed: user/public/signup/PATCH",
        }),
      );
    } finally {
      if (previousDocument) {
        Object.defineProperty(globalThis, "document", previousDocument);
      } else {
        Reflect.deleteProperty(globalThis, "document");
      }
      fetchFailures = 0;
      queuedResponses.length = 0;
    }
  });

  it("logs caller-aborted requests at debug without retrying or emitting warnings (prod u1S3UPXklgqEioeR / 7mQjHuOLKyynwx73)", async () => {
    const { callApi } = await import("./call-api");
    const rows: LogRow[] = [];
    const reportedIds: string[] = [];
    const controller = new AbortController();
    const originalFetch = globalThis.fetch;
    let fetchCalls = 0;
    const fetchStarted = Promise.withResolvers<void>();
    globalThis.fetch = Object.assign(
      (
        _input: string | URL | Request,
        init?: RequestInit,
      ): Promise<Response> => {
        fetchCalls++;
        return new Promise<Response>((_resolve, reject) => {
          const onAbort = (): void => {
            reject(new DOMException("Aborted by user cancel", "AbortError"));
          };
          if (init?.signal?.aborted) {
            onAbort();
            return;
          }
          init?.signal?.addEventListener("abort", onAbort, { once: true });
          fetchStarted.resolve();
        });
      },
      { preconnect: originalFetch.preconnect },
    );

    try {
      const pending = callApi<CreateApiEndpointAny>(
        webVitalsDefinition.POST,
        recordingLogger(rows),
        {
          isPublic: true,
          leadId: "00000000-0000-4000-8000-000000000002",
          roles: [],
        },
        "en-GLOBAL",
        {
          path: "/en-GLOBAL/threads/private/new",
          device: "enums.device.desktop",
          metrics: [],
        },
        undefined,
        undefined,
        {
          signal: controller.signal,
          onTransportFailureReported: (id) => {
            reportedIds.push(id);
          },
        },
      );
      await fetchStarted.promise;
      const abortReason = new DOMException(
        "signal is aborted without reason",
        "AbortError",
      );
      controller.abort(abortReason);
      const result = await pending;
      expect(result.success).toBe(false);
      expect(fetchCalls).toBe(1);
      expect(reportedIds).toHaveLength(0);
      expect(browserRequestAbortEvidence(abortReason)).toEqual([
        {
          endpoint: "analytics/web-vitals/POST",
          requestId: expect.any(String),
          phase: "fetch",
          responseStatus: null,
        },
      ]);
      expect(
        browserRequestAbortEvidence(
          new DOMException("Aborted by user cancel", "AbortError"),
        ),
      ).toBeUndefined();
      expect(
        rows.filter((row) => row.level === "error" || row.level === "warn"),
      ).toHaveLength(0);
      expect(rows).toContainEqual(
        expect.objectContaining({
          level: "debug",
          message: "callApi: request aborted by caller",
        }),
      );
    } finally {
      globalThis.fetch = originalFetch;
    }
  });

  it("records a cancelled retry separately from the original transport failure", async () => {
    const { callApi } = await import("./call-api");
    const dom = await import("next-vibe/ui/lib/dom");
    const visibility = spyOn(dom, "getVisibilityState").mockReturnValue(
      "visible",
    );
    const online = spyOn(media, "isOnline").mockReturnValue(true);
    const fetch = globalThis.fetch;
    const controller = new AbortController();
    const retryStarted = Promise.withResolvers<void>();
    const rows: LogRow[] = [];
    let attempts = 0;
    globalThis.fetch = Object.assign(
      (
        _input: string | URL | Request,
        init?: RequestInit,
      ): Promise<Response> => {
        attempts += 1;
        if (attempts === 1) {
          return Promise.reject(new TypeError("Failed to fetch"));
        }
        return new Promise((_resolve, reject) => {
          init?.signal?.addEventListener(
            "abort",
            () => reject(new DOMException("Aborted", "AbortError")),
            { once: true },
          );
          retryStarted.resolve();
        });
      },
      { preconnect: fetch.preconnect },
    );
    try {
      const request = callApi<CreateApiEndpointAny>(
        creditsDefinition.GET,
        recordingLogger(rows),
        { isPublic: true, leadId: crypto.randomUUID(), roles: [] },
        "en-GLOBAL",
        undefined,
        undefined,
        undefined,
        { signal: controller.signal },
      );
      await retryStarted.promise;
      controller.abort();
      expect((await request).success).toBe(false);
      expect(attempts).toBe(2);
      expect(
        rows.filter(
          (row) => row.message === "Endpoint transport failed: GET request",
        ),
      ).toEqual([
        expect.objectContaining({
          level: "error",
          metadata: expect.arrayContaining([
            expect.objectContaining({
              retryOutcome: "caller-aborted",
              retryFailureProgress: expect.objectContaining({
                callerAborted: true,
              }),
            }),
          ]),
        }),
      ]);
    } finally {
      globalThis.fetch = fetch;
      visibility.mockRestore();
      online.mockRestore();
    }
  });

  it("reports a completed transport failure when the caller cancels the visibility wait", async () => {
    const { callApi } = await import("./call-api");
    const dom = await import("next-vibe/ui/lib/dom");
    const visibility = spyOn(dom, "getVisibilityState").mockReturnValue(
      "hidden",
    );
    const originalDocument = Object.getOwnPropertyDescriptor(
      globalThis,
      "document",
    );
    const documentEvents = new EventTarget();
    const waitStarted = Promise.withResolvers<void>();
    const controller = new AbortController();
    const rows: LogRow[] = [];
    Object.defineProperty(globalThis, "document", {
      configurable: true,
      value: {
        visibilityState: "hidden",
        addEventListener(type: string, listener: EventListener): void {
          documentEvents.addEventListener(type, listener);
          if (type === "visibilitychange") {
            waitStarted.resolve();
          }
        },
        removeEventListener:
          documentEvents.removeEventListener.bind(documentEvents),
      },
    });
    try {
      fetchFailures = 1;
      const request = callApi<CreateApiEndpointAny>(
        creditsDefinition.GET,
        recordingLogger(rows),
        { isPublic: true, leadId: crypto.randomUUID(), roles: [] },
        "en-GLOBAL",
        undefined,
        undefined,
        undefined,
        { signal: controller.signal },
      );
      await waitStarted.promise;
      controller.abort();
      expect((await request).success).toBe(false);
      expect(rows).toContainEqual(
        expect.objectContaining({
          level: "error",
          message: "Endpoint transport failed: GET request",
        }),
      );
      expect(rows).toContainEqual(
        expect.objectContaining({
          level: "debug",
          message: "callApi: recovery wait aborted by caller",
        }),
      );
    } finally {
      fetchFailures = 0;
      visibility.mockRestore();
      if (originalDocument) {
        Object.defineProperty(globalThis, "document", originalDocument);
      } else {
        Reflect.deleteProperty(globalThis, "document");
      }
    }
  });

  it("keeps waiting past 10 minutes for a hidden keepalive telemetry POST and recovers on visibility return (prod eXKyDMbZgcowkIs_)", async () => {
    const originalIsBrowser = platform.isBrowser;
    platform.isBrowser = true;
    const documentDescriptor = Object.getOwnPropertyDescriptor(
      globalThis,
      "document",
    );
    const windowDescriptor = Object.getOwnPropertyDescriptor(
      globalThis,
      "window",
    );
    const navigatorDescriptor = Object.getOwnPropertyDescriptor(
      navigator,
      "onLine",
    );
    const docEvents = new EventTarget();
    const pageEvents = new EventTarget();
    const waiting = Promise.withResolvers<void>();
    let visibilityState: DocumentVisibilityState = "hidden";
    Object.defineProperty(globalThis, "document", {
      configurable: true,
      value: {
        get visibilityState(): DocumentVisibilityState {
          return visibilityState;
        },
        addEventListener: (type: string, listener: EventListener): void => {
          docEvents.addEventListener(type, listener);
          if (type === "visibilitychange") {
            waiting.resolve();
          }
        },
        removeEventListener: docEvents.removeEventListener.bind(docEvents),
      },
    });
    Object.defineProperty(globalThis, "window", {
      configurable: true,
      value: {
        location: {
          href: "https://unbottled.ai/en-GLOBAL/threads/incognito/new",
          origin: "https://unbottled.ai",
          pathname: "/en-GLOBAL/threads/incognito/new",
        },
        addEventListener: pageEvents.addEventListener.bind(pageEvents),
        removeEventListener: pageEvents.removeEventListener.bind(pageEvents),
      },
    });
    Object.defineProperty(navigator, "onLine", {
      configurable: true,
      get: () => true,
    });
    jest.useFakeTimers();

    try {
      const { callApi } = await import("./call-api");
      const rows: LogRow[] = [];
      const before = sentHeaders.length;
      fetchFailures = 1;
      queuedResponses.push(recordedResponse());

      const pending = callApi<CreateApiEndpointAny>(
        webVitalsDefinition.POST,
        recordingLogger(rows),
        {
          isPublic: true,
          leadId: "00000000-0000-4000-8000-000000000002",
          roles: [],
        },
        "en-GLOBAL",
        webVitalsDefinition.POST.examples.requests?.default,
        undefined,
      );

      await waiting.promise;
      // Past the old 10-minute HIDDEN_FAILURE_WAIT_MS timer while still hidden:
      // must stay parked instead of timing out into an error.
      jest.advanceTimersByTime(15 * 60 * 1000);
      await Promise.resolve();
      expect(sentHeaders.length - before).toBe(1);
      expect(
        rows.filter((row) =>
          row.message.startsWith("Endpoint transport failed"),
        ),
      ).toHaveLength(0);

      visibilityState = "visible";
      docEvents.dispatchEvent(new Event("visibilitychange"));
      expect((await pending).success).toBe(true);
      expect(sentHeaders.length - before).toBe(2);
      expect(
        rows.filter((row) =>
          row.message.startsWith("Endpoint transport failed"),
        ),
      ).toHaveLength(0);
      expect(rows).toContainEqual(
        expect.objectContaining({
          level: "info",
          message: "Endpoint request completed on retry",
        }),
      );
    } finally {
      jest.useRealTimers();
      platform.isBrowser = originalIsBrowser;
      fetchFailures = 0;
      queuedResponses.length = 0;
      if (documentDescriptor) {
        Object.defineProperty(globalThis, "document", documentDescriptor);
      } else {
        Reflect.deleteProperty(globalThis, "document");
      }
      if (windowDescriptor) {
        Object.defineProperty(globalThis, "window", windowDescriptor);
      } else {
        Reflect.deleteProperty(globalThis, "window");
      }
      if (navigatorDescriptor) {
        Object.defineProperty(navigator, "onLine", navigatorDescriptor);
      }
    }
  });

  it("counts hidden keepalive telemetry dropped before non-persisted pagehide without returning visible", async () => {
    const { OperationalOutcome } =
      await import("../../logger/operational-outcomes");
    const originalIsBrowser = platform.isBrowser;
    platform.isBrowser = true;
    const documentDescriptor = Object.getOwnPropertyDescriptor(
      globalThis,
      "document",
    );
    const windowDescriptor = Object.getOwnPropertyDescriptor(
      globalThis,
      "window",
    );
    const navigatorDescriptor = Object.getOwnPropertyDescriptor(
      navigator,
      "onLine",
    );
    const docEvents = new EventTarget();
    const pageEvents = new EventTarget();
    const waiting = Promise.withResolvers<void>();
    Object.defineProperty(globalThis, "document", {
      configurable: true,
      value: {
        get visibilityState(): DocumentVisibilityState {
          return "hidden";
        },
        addEventListener: (type: string, listener: EventListener): void => {
          docEvents.addEventListener(type, listener);
          if (type === "visibilitychange") {
            waiting.resolve();
          }
        },
        removeEventListener: docEvents.removeEventListener.bind(docEvents),
      },
    });
    Object.defineProperty(globalThis, "window", {
      configurable: true,
      value: {
        location: {
          href: "https://unbottled.ai/en-GLOBAL/threads/incognito/new",
          origin: "https://unbottled.ai",
          pathname: "/en-GLOBAL/threads/incognito/new",
        },
        addEventListener: pageEvents.addEventListener.bind(pageEvents),
        removeEventListener: pageEvents.removeEventListener.bind(pageEvents),
      },
    });
    Object.defineProperty(navigator, "onLine", {
      configurable: true,
      get: () => true,
    });

    try {
      const { callApi } = await import("./call-api");
      const rows: LogRow[] = [];
      const reportedIds: string[] = [];
      fetchFailures = 1;

      const pending = callApi<CreateApiEndpointAny>(
        webVitalsDefinition.POST,
        recordingLogger(rows),
        {
          isPublic: true,
          leadId: "00000000-0000-4000-8000-000000000002",
          roles: [],
        },
        "en-GLOBAL",
        webVitalsDefinition.POST.examples.requests?.default,
        undefined,
        undefined,
        {
          onTransportFailureReported: (id) => {
            reportedIds.push(id);
          },
        },
      );

      await waiting.promise;
      pageEvents.dispatchEvent(
        Object.assign(new Event("pagehide"), { persisted: false }),
      );
      expect((await pending).success).toBe(false);
      expect(reportedIds).toHaveLength(1);
      expect(
        rows.filter((row) =>
          row.message.startsWith("Endpoint transport failed"),
        ),
      ).toHaveLength(0);
      expect(rows).toContainEqual(
        expect.objectContaining({
          level: "info",
          message: OperationalOutcome.HTTP_TELEMETRY_DROPPED_ON_HIDDEN_UNLOAD,
        }),
      );
    } finally {
      platform.isBrowser = originalIsBrowser;
      fetchFailures = 0;
      queuedResponses.length = 0;
      if (documentDescriptor) {
        Object.defineProperty(globalThis, "document", documentDescriptor);
      } else {
        Reflect.deleteProperty(globalThis, "document");
      }
      if (windowDescriptor) {
        Object.defineProperty(globalThis, "window", windowDescriptor);
      } else {
        Reflect.deleteProperty(globalThis, "window");
      }
      if (navigatorDescriptor) {
        Object.defineProperty(navigator, "onLine", navigatorDescriptor);
      }
    }
  });

  it("retries a visible online analytics/web-vitals transport drop once and counts persistent drops as requeued (prod alnFnL96Uy0GKg56)", async () => {
    const originalIsBrowser = platform.isBrowser;
    platform.isBrowser = true;
    const documentDescriptor = Object.getOwnPropertyDescriptor(
      globalThis,
      "document",
    );
    const navigatorDescriptor = Object.getOwnPropertyDescriptor(
      navigator,
      "onLine",
    );
    const origin = spyOn(location, "getCurrentOrigin").mockReturnValue(
      new URL(coreClientEnv.NEXT_PUBLIC_APP_URL).origin,
    );
    const path = spyOn(location, "getCurrentPathname").mockReturnValue(
      "/en-DE/story/blog/payment-censorship",
    );
    Object.defineProperty(globalThis, "document", {
      configurable: true,
      value: {
        get visibilityState(): DocumentVisibilityState {
          return "visible";
        },
        addEventListener: () => undefined,
        removeEventListener: () => undefined,
      },
    });
    Object.defineProperty(navigator, "onLine", {
      configurable: true,
      get: () => true,
    });

    try {
      // Evict any recent websocket failures recorded by earlier tests in this
      // file so this test exercises the single immediate retry path.
      for (let i = 0; i < 8; i += 1) {
        recordBrowserTransportFailure("websocket", `stale-ws-vitals-${i}`, 0);
      }
      const { callApi } = await import("./call-api");
      const user = {
        isPublic: true,
        leadId: "00000000-0000-4000-8000-000000000002",
        roles: [],
      } satisfies JWTPublicPayloadType;

      // Transient drop recovers on the single retry -> OperationalOutcome.HTTP_RETRY
      const recoveredRows: LogRow[] = [];
      const beforeRecovered = sentHeaders.length;
      fetchFailures = 1;
      queuedResponses.push(recordedResponse());
      const recovered = await callApi<CreateApiEndpointAny>(
        webVitalsDefinition.POST,
        recordingLogger(recoveredRows),
        user,
        "en-DE",
        webVitalsDefinition.POST.examples.requests?.default,
        undefined,
      );
      expect(recovered.success).toBe(true);
      expect(sentHeaders.length - beforeRecovered).toBe(2);
      expect(
        recoveredRows.filter((row) =>
          row.message.startsWith("Endpoint transport failed"),
        ),
      ).toHaveLength(0);
      expect(recoveredRows).toContainEqual(
        expect.objectContaining({
          level: "info",
          message: "Endpoint request completed on retry",
        }),
      );

      // A persistent drop is counted as requeued after the single retry
      // fails: the reporter sends the batch again on its next flush.
      const failedRows: LogRow[] = [];
      const beforeFailed = sentHeaders.length;
      fetchFailures = 2;
      const failed = await callApi<CreateApiEndpointAny>(
        webVitalsDefinition.POST,
        recordingLogger(failedRows),
        user,
        "en-DE",
        webVitalsDefinition.POST.examples.requests?.default,
        undefined,
      );
      expect(failed.success).toBe(false);
      expect(failed.success ? undefined : failed.noHttpResponse).toBe(true);
      expect(sentHeaders.length - beforeFailed).toBe(2);
      expect(failedRows.filter((row) => row.level === "error")).toHaveLength(0);
      expect(failedRows).toContainEqual(
        expect.objectContaining({
          level: "info",
          message:
            "[analytics] Web vitals batch lost to the network, queued for the next send",
        }),
      );
    } finally {
      origin.mockRestore();
      path.mockRestore();
      platform.isBrowser = originalIsBrowser;
      fetchFailures = 0;
      queuedResponses.length = 0;
      if (documentDescriptor) {
        Object.defineProperty(globalThis, "document", documentDescriptor);
      } else {
        Reflect.deleteProperty(globalThis, "document");
      }
      if (navigatorDescriptor) {
        Object.defineProperty(navigator, "onLine", navigatorDescriptor);
      }
    }
  });

  it("retries tracking and keyed funnel POSTs with no observed request start", async () => {
    const originalIsBrowser = platform.isBrowser;
    platform.isBrowser = true;
    const documentDescriptor = Object.getOwnPropertyDescriptor(
      globalThis,
      "document",
    );
    const windowDescriptor = Object.getOwnPropertyDescriptor(
      globalThis,
      "window",
    );
    const navigatorDescriptor = Object.getOwnPropertyDescriptor(
      navigator,
      "onLine",
    );
    const prtDescriptor = Object.getOwnPropertyDescriptor(
      globalThis,
      "PerformanceResourceTiming",
    );
    const appOrigin = new URL(coreClientEnv.NEXT_PUBLIC_APP_URL).origin;
    const pageHref = `${appOrigin}/en-DE/story/blog/payment-censorship`;
    Object.defineProperty(globalThis, "window", {
      configurable: true,
      value: {
        location: {
          href: pageHref,
          origin: appOrigin,
          pathname: "/en-DE/story/blog/payment-censorship",
        },
        addEventListener: () => undefined,
        removeEventListener: () => undefined,
      },
    });


    let simulatedRequestStart = 0;
    const trackingUrl = `${coreClientEnv.NEXT_PUBLIC_APP_URL}/api/en-DE/leads/tracking`;
    const funnelUrl = `${coreClientEnv.NEXT_PUBLIC_APP_URL}/api/en-DE/credits/public-cap/funnel`;
    const getEntriesByName = spyOn(
      performance,
      "getEntriesByName",
    ).mockImplementation((name) =>
      name === trackingUrl || name === funnelUrl
        ? [
            new FakeResourceTiming(
              name,
              performance.now() + 1,
              simulatedRequestStart,
            ),
          ]
        : [],
    );

    Object.defineProperty(globalThis, "PerformanceResourceTiming", {
      configurable: true,
      value: FakeResourceTiming,
    });
    Object.defineProperty(globalThis, "document", {
      configurable: true,
      value: {
        get visibilityState(): DocumentVisibilityState {
          return "visible";
        },
        addEventListener: () => undefined,
        removeEventListener: () => undefined,
      },
    });
    Object.defineProperty(navigator, "onLine", {
      configurable: true,
      get: () => true,
    });

    try {
      for (let i = 0; i < 8; i += 1) {
        recordBrowserTransportFailure("websocket", `stale-ws-tracking-${i}`, 0);
      }
      const { callApi } = await import("./call-api");
      const { OperationalOutcome } =
        await import("../../logger/operational-outcomes");
      const user = {
        isPublic: true,
        leadId: "00000000-0000-4000-8000-000000000003",
        roles: [],
      } satisfies JWTPublicPayloadType;
      const body = {
        engagementType: EngagementTypes.FORM_SUBMIT,
        metadata: { source: "test" },
      };

      // requestStart === 0 (no-request-start): safe to retry once and recover.
      simulatedRequestStart = 0;
      const retryRows: LogRow[] = [];
      const beforeRetry = sentHeaders.length;
      fetchFailures = 1;
      queuedResponses.push(
        Response.json({
          success: true,
          data: trackingDefinition.POST.examples.responses?.default,
        }),
      );
      const retried = await callApi<CreateApiEndpointAny>(
        trackingDefinition.POST,
        recordingLogger(retryRows),
        user,
        "en-DE",
        body,
        undefined,
      );
      expect(retried.success).toBe(true);
      expect(sentHeaders.length - beforeRetry).toBe(2);
      expect(retryRows).toContainEqual(
        expect.objectContaining({
          level: "info",
          message: "Endpoint request completed on retry",
        }),
      );

      // requestStart > 0 (bytes may have reached server): must NOT retry.
      simulatedRequestStart = performance.now() + 5;
      const noRetryRows: LogRow[] = [];
      const beforeNoRetry = sentHeaders.length;
      fetchFailures = 1;
      queuedResponses.push(
        Response.json({
          success: true,
          data: trackingDefinition.POST.examples.responses?.default,
        }),
      );
      const notRetried = await callApi<CreateApiEndpointAny>(
        trackingDefinition.POST,
        recordingLogger(noRetryRows),
        user,
        "en-DE",
        body,
        undefined,
      );
      expect(notRetried.success).toBe(false);
      expect(sentHeaders.length - beforeNoRetry).toBe(1);
      expect(noRetryRows).toContainEqual(
        expect.objectContaining({
          level: "error",
          message: "Endpoint transport failed: POST request",
        }),
      );

      queuedResponses.length = 0;
      simulatedRequestStart = 0;
      const funnelRows: LogRow[] = [];
      const firstFunnelBody = sentBodies.length;
      fetchFailures = 1;
      queuedResponses.push(
        Response.json({
          success: true,
          data: { recorded: true, notifyAt: null },
        }),
      );
      const funnelBody = {
        metric: "shown",
        stage: "prompt",
        prompt: "signup",
        clientEventId: "00000000-0000-4000-8000-000000000004",
      };
      const funnel = await callApi<CreateApiEndpointAny>(
        funnelDefinition.POST,
        recordingLogger(funnelRows),
        user,
        "en-DE",
        funnelBody,
        undefined,
        undefined,
        { retryPreRequestTransport: { idempotent: false } },
      );
      expect(funnel.success).toBe(true);
      expect(sentBodies.slice(firstFunnelBody)).toEqual([
        JSON.stringify(funnelBody),
        JSON.stringify(funnelBody),
      ]);
      expect(
        funnelRows.filter(
          ({ message, level }) =>
            message === "Endpoint transport failed: POST request" &&
            level === "error",
        ),
      ).toHaveLength(0);
      const originalFailure = funnelRows.find(
        ({ message, level }) =>
          message === OperationalOutcome.HTTP_RETRY && level === "info",
      );
      expect(originalFailure?.metadata).toContainEqual(
        expect.objectContaining({
          funnelMetric: "shown",
          retryOutcome: "succeeded",
        }),
      );
      expect(JSON.stringify(originalFailure?.metadata)).not.toContain(
        funnelBody.clientEventId,
      );

      // WebKit keeps no Resource Timing entry for a failed fetch, so "never
      // sent" is unprovable there. A write declared not idempotent is not
      // resent and its row says why; one declared idempotent is resent (prod
      // a_YdKZQAtIFQSIjI: an iOS Stop POST lost and never resent).
      getEntriesByName.mockImplementation(() => []);
      queuedResponses.length = 0;
      const unprovableRows: LogRow[] = [];
      const beforeUnprovable = sentHeaders.length;
      fetchFailures = 1;
      const unprovable = await callApi<CreateApiEndpointAny>(
        funnelDefinition.POST,
        recordingLogger(unprovableRows),
        user,
        "en-DE",
        funnelBody,
        undefined,
        undefined,
        { retryPreRequestTransport: { idempotent: false } },
      );
      expect(unprovable.success).toBe(false);
      expect(sentHeaders.length - beforeUnprovable).toBe(1);
      expect(unprovableRows).toContainEqual(
        expect.objectContaining({
          level: "error",
          message: "Endpoint transport failed: POST request",
          metadata: expect.arrayContaining([
            expect.objectContaining({
              resendPolicy: "unsent-only",
              unsentProof: "unprovable",
            }),
          ]),
        }),
      );

      const idempotentRows: LogRow[] = [];
      const beforeIdempotent = sentHeaders.length;
      fetchFailures = 1;
      queuedResponses.push(
        Response.json({
          success: true,
          data: { recorded: true, notifyAt: null },
        }),
      );
      const idempotent = await callApi<CreateApiEndpointAny>(
        funnelDefinition.POST,
        recordingLogger(idempotentRows),
        user,
        "en-DE",
        funnelBody,
        undefined,
        undefined,
        { retryPreRequestTransport: { idempotent: true } },
      );
      expect(idempotent.success).toBe(true);
      expect(sentHeaders.length - beforeIdempotent).toBe(2);
      expect(
        idempotentRows.filter(
          ({ message, level }) =>
            message === "Endpoint transport failed: POST request" &&
            level === "error",
        ),
      ).toHaveLength(0);
      queuedResponses.length = 0;

      // An `idempotencyKey` endpoint needs no caller option: callApi sends
      // one key for the action on every attempt (each attempt keeps its own
      // request id), so the server answers the resend with the first run.
      const keyedRows: LogRow[] = [];
      const beforeKeyed = sentHeaders.length;
      fetchFailures = 1;
      queuedResponses.push(
        Response.json({
          success: true,
          data: { recorded: true, notifyAt: null },
        }),
      );
      const keyedFunnel: typeof funnelDefinition.POST = {
        ...funnelDefinition.POST,
        idempotencyKey: true,
      };
      const keyed = await callApi<CreateApiEndpointAny>(
        keyedFunnel,
        recordingLogger(keyedRows),
        user,
        "en-DE",
        funnelBody,
        undefined,
      );
      expect(keyed.success).toBe(true);
      const keyedAttempts = sentHeaders.slice(beforeKeyed);
      expect(keyedAttempts).toHaveLength(2);
      const keys = keyedAttempts.map(
        (headers) => headers[IDEMPOTENCY_KEY_HEADER_NAME],
      );
      expect(typeof keys[0]).toBe("string");
      expect(keys[1]).toBe(keys[0]);
      expect(keyedAttempts[1]?.[REQUEST_ID_HEADER_NAME]).not.toBe(
        keyedAttempts[0]?.[REQUEST_ID_HEADER_NAME],
      );
      expect(
        keyedRows.filter(
          ({ message, level }) =>
            message === "Endpoint transport failed: POST request" &&
            level === "error",
        ),
      ).toHaveLength(0);
      queuedResponses.length = 0;
      expect(sentHeaders.at(-1)?.[IDEMPOTENCY_KEY_HEADER_NAME]).toBe(keys[0]);

      // A `resendSafe` endpoint (a repeat changes nothing) is resent by every
      // caller without an option and without a key (prod a_YdKZQAtIFQSIjI:
      // the chat settings POST lost on iOS, reported and never resent).
      const safeRows: LogRow[] = [];
      const beforeSafe = sentHeaders.length;
      fetchFailures = 1;
      queuedResponses.push(
        Response.json({
          success: true,
          data: { recorded: true, notifyAt: null },
        }),
      );
      const safeFunnel: typeof funnelDefinition.POST = {
        ...funnelDefinition.POST,
        resendSafe: true,
      };
      const safe = await callApi<CreateApiEndpointAny>(
        safeFunnel,
        recordingLogger(safeRows),
        user,
        "en-DE",
        funnelBody,
        undefined,
      );
      expect(safe.success).toBe(true);
      const safeAttempts = sentHeaders.slice(beforeSafe);
      expect(safeAttempts).toHaveLength(2);
      expect(safeAttempts[0]?.[IDEMPOTENCY_KEY_HEADER_NAME]).toBeUndefined();
      expect(
        safeRows.filter(
          ({ message, level }) =>
            message === "Endpoint transport failed: POST request" &&
            level === "error",
        ),
      ).toHaveLength(0);
      queuedResponses.length = 0;

      // Every write without a flag is keyed by default. A claim the server
      // could not record comes back as a retryable refusal (idempotentRetry):
      // callApi resends it with the same key, so the action still runs once.
      const defaultRows: LogRow[] = [];
      const beforeDefault = sentHeaders.length;
      queuedResponses.push(
        Response.json(
          {
            success: false,
            message: "We could not save this right now.",
            errorType: ErrorResponseTypes.DATABASE_ERROR,
            idempotentRetry: true,
          },
          { status: ErrorResponseTypes.DATABASE_ERROR.errorCode },
        ),
        Response.json({
          success: true,
          data: { recorded: true, notifyAt: null },
        }),
      );
      const defaultFunnel: typeof funnelDefinition.POST = {
        ...funnelDefinition.POST,
        idempotencyKey: undefined,
      };
      const defaultKeyed = await callApi<CreateApiEndpointAny>(
        defaultFunnel,
        recordingLogger(defaultRows),
        user,
        "en-DE",
        funnelBody,
        undefined,
      );
      expect(defaultKeyed.success).toBe(true);
      const defaultAttempts = sentHeaders.slice(beforeDefault);
      expect(defaultAttempts).toHaveLength(2);
      const defaultKey = defaultAttempts[0]?.[IDEMPOTENCY_KEY_HEADER_NAME];
      expect(typeof defaultKey).toBe("string");
      expect(defaultAttempts[1]?.[IDEMPOTENCY_KEY_HEADER_NAME]).toBe(
        defaultKey,
      );
      expect(defaultRows.filter(({ level }) => level === "error")).toHaveLength(
        0,
      );
      queuedResponses.length = 0;

      // A keyed resend that is lost too names why it ended and the page
      // state then (prod pVeMEQnNCDuLoj3E: an iOS resend dropped 5 s in).
      const lostRows: LogRow[] = [];
      fetchFailures = 2;
      const lostTwice = await callApi<CreateApiEndpointAny>(
        defaultFunnel,
        recordingLogger(lostRows),
        user,
        "en-DE",
        funnelBody,
        undefined,
      );
      expect(lostTwice.success).toBe(false);
      expect(JSON.stringify(lostRows)).toMatch(
        /"retryFailureProgress":\{[^}]*"failureName":"TypeError"[^}]*"visibilityAtFailure":"visible"/,
      );
      fetchFailures = 0;
      queuedResponses.length = 0;

      // An endpoint with its own guard (`idempotencyKey: false`) sends no key.
      const beforeOwnGuard = sentHeaders.length;
      queuedResponses.push(
        Response.json({
          success: true,
          data: { recorded: true, notifyAt: null },
        }),
      );
      const ownGuard = await callApi<CreateApiEndpointAny>(
        funnelDefinition.POST,
        recordingLogger([]),
        user,
        "en-DE",
        funnelBody,
        undefined,
      );
      expect(ownGuard.success).toBe(true);
      expect(
        sentHeaders.at(beforeOwnGuard)?.[IDEMPOTENCY_KEY_HEADER_NAME],
      ).toBeUndefined();
      queuedResponses.length = 0;

      // The write confirmation waits long enough for Resource Timing to
      // publish. An unrelated later fetch for the same URL also publishes.
      const transferId = "00000000-0000-4000-8000-000000000018";
      const serverTiming = [
        {
          name: "vibe-edge-request",
          description: transferId,
          duration: 0,
          toJSON: () => ({}),
        },
      ];
      let failedStart: number | undefined;
      let visibleTiming: "none" | "later-only" | "both" = "none";
      getEntriesByName.mockImplementation((name) => {
        if (
          name !== funnelUrl ||
          failedStart === undefined ||
          visibleTiming === "none"
        ) {
          return [];
        }
        const later = new FakeResourceTiming(name, performance.now() + 1, 200);
        return visibleTiming === "both"
          ? [new FakeResourceTiming(name, failedStart, 0, serverTiming), later]
          : [later];
      });
      for (const timing of ["later-only", "both"] as const) {
        visibleTiming = "none";
        const rejectedWrite = spyOn(globalThis, "fetch").mockImplementationOnce(
          Object.assign(
            () => {
              failedStart = performance.now();
              return Promise.reject(new TypeError("Failed to fetch"));
            },
            { preconnect: globalThis.fetch.preconnect },
          ),
        );
        const lateRows: LogRow[] = [];
        try {
          const result = await callApi<CreateApiEndpointAny>(
            funnelDefinition.POST,
            recordingLogger(lateRows),
            user,
            "en-DE",
            funnelBody,
            undefined,
            undefined,
            {
              confirmLostWrite: () => {
                visibleTiming = timing;
                return Promise.resolve(false);
              },
            },
          );
          expect(result.success).toBe(false);
          const row = lateRows.find(
            ({ message }) =>
              message === "Endpoint transport failed: POST request",
          );
          expect(row?.metadata).toContainEqual(
            expect.objectContaining({
              edgeRequestId: timing === "both" ? transferId : null,
              transportAttempt: expect.objectContaining({
                timingPhase: "unavailable",
              }),
              lateFetchTiming:
                timing === "both"
                  ? expect.objectContaining({
                      resourceTimingCandidateCount: 1,
                      resourceTimingPhase: "no-request-start",
                    })
                  : undefined,
            }),
          );
        } finally {
          rejectedWrite.mockRestore();
        }
      }

      getEntriesByName.mockImplementation((name) =>
        name === trackingUrl
          ? [
              new FakeResourceTiming(
                name,
                performance.now() + 1,
                simulatedRequestStart,
              ),
            ]
          : [],
      );
      // Only one of the concurrent fetches published a timing entry. It
      // cannot prove that the other POST was never sent.
      const firstSent = Promise.withResolvers<void>();
      const secondSent = Promise.withResolvers<void>();
      const firstResponse = Promise.withResolvers<Response>();
      const secondResponse = Promise.withResolvers<Response>();
      const transport = spyOn(globalThis, "fetch")
        .mockImplementationOnce(
          Object.assign(
            () => {
              firstSent.resolve();
              return firstResponse.promise;
            },
            { preconnect: globalThis.fetch.preconnect },
          ),
        )
        .mockImplementationOnce(
          Object.assign(
            () => {
              secondSent.resolve();
              return secondResponse.promise;
            },
            { preconnect: globalThis.fetch.preconnect },
          ),
        );
      const overlapRows: LogRow[] = [];
      const sendTracking = (): ReturnType<
        typeof callApi<CreateApiEndpointAny>
      > =>
        callApi<CreateApiEndpointAny>(
          trackingDefinition.POST,
          recordingLogger(overlapRows),
          user,
          "en-DE",
          body,
          undefined,
        );
      try {
        const first = sendTracking();
        await firstSent.promise;
        const second = sendTracking();
        await secondSent.promise;
        firstResponse.reject(new TypeError("Failed to fetch"));
        expect((await first).success).toBe(false);
        secondResponse.reject(new TypeError("Failed to fetch"));
        expect((await second).success).toBe(false);
        expect(transport).toHaveBeenCalledTimes(2);
        const failures = overlapRows.filter(
          ({ message }) =>
            message === "Endpoint transport failed: POST request",
        );
        expect(failures).toHaveLength(2);
        for (const failure of failures) {
          expect(failure.metadata).toContainEqual(
            expect.objectContaining({
              fetchTimingCandidate: expect.objectContaining({
                resourceTimingCandidateCount: 1,
                resourceTimingPhase: "unavailable",
                fetchTimingCorrelation: "overlapping-fetches",
              }),
            }),
          );
        }
      } finally {
        firstResponse.resolve(recordedResponse());
        secondResponse.resolve(recordedResponse());
        transport.mockRestore();
      }
    } finally {
      getEntriesByName.mockRestore();
      platform.isBrowser = originalIsBrowser;
      fetchFailures = 0;
      queuedResponses.length = 0;
      if (prtDescriptor) {
        Object.defineProperty(
          globalThis,
          "PerformanceResourceTiming",
          prtDescriptor,
        );
      } else {
        Reflect.deleteProperty(globalThis, "PerformanceResourceTiming");
      }
      if (documentDescriptor) {
        Object.defineProperty(globalThis, "document", documentDescriptor);
      } else {
        Reflect.deleteProperty(globalThis, "document");
      }
      if (windowDescriptor) {
        Object.defineProperty(globalThis, "window", windowDescriptor);
      } else {
        Reflect.deleteProperty(globalThis, "window");
      }
      if (navigatorDescriptor) {
        Object.defineProperty(navigator, "onLine", navigatorDescriptor);
      }
    }
  }, 15_000);

  it("recovers only proven-unsent writes on visibility or network return", async () => {
    const { coreClientEnv } = await import("../../core/env-client");
    const { OperationalOutcome } =
      await import("../../logger/operational-outcomes");
    const { resetBrowserTransportEvidenceForTests } =
      await import("../../logger/browser-transport-evidence");
    const { callApi } = await import("./call-api");
    const signupDefinition = (
      await import("../../../user/public/signup/definition")
    ).default;
    const { default: streamDefinitions } =
      await import("../../agent/ai-stream/stream/definition");

    const originalIsBrowser = platform.isBrowser;
    const prtDescriptor = Object.getOwnPropertyDescriptor(
      globalThis,
      "PerformanceResourceTiming",
    );
    const documentDescriptor = Object.getOwnPropertyDescriptor(
      globalThis,
      "document",
    );
    const windowDescriptor = Object.getOwnPropertyDescriptor(
      globalThis,
      "window",
    );
    const navigatorDescriptor = Object.getOwnPropertyDescriptor(
      navigator,
      "onLine",
    );
    const workerDescriptor = Object.getOwnPropertyDescriptor(
      navigator,
      "serviceWorker",
    );
    platform.isBrowser = true;


    let simulatedRequestStart = 0;
    const appOrigin = new URL(coreClientEnv.NEXT_PUBLIC_APP_URL).origin;
    const signupUrl = `${coreClientEnv.NEXT_PUBLIC_APP_URL}/api/en-IN/user/public/signup`;
    const streamUrl = `${coreClientEnv.NEXT_PUBLIC_APP_URL}/api/en-IN/vibe/agent/ai-stream/stream`;
    const getEntriesByName = spyOn(
      performance,
      "getEntriesByName",
    ).mockImplementation((name) =>
      name === signupUrl || name === streamUrl
        ? [
            new FakeResourceTiming(
              name,
              performance.now() + 1,
              simulatedRequestStart,
            ),
          ]
        : [],
    );

    const docEvents = new EventTarget();
    const page = new EventTarget();
    let waiting = Promise.withResolvers<void>();
    let waitingForNetwork: PromiseWithResolvers<void> | undefined;
    let visibility: DocumentVisibilityState = "hidden";
    Object.defineProperty(globalThis, "PerformanceResourceTiming", {
      configurable: true,
      value: FakeResourceTiming,
    });
    Object.defineProperty(globalThis, "document", {
      configurable: true,
      value: {
        get visibilityState(): DocumentVisibilityState {
          return visibility;
        },
        addEventListener: (
          type: string,
          listener: EventListenerOrEventListenerObject,
        ): void => {
          docEvents.addEventListener(type, listener);
          if (type === "visibilitychange") {
            waiting.resolve();
          }
        },
        removeEventListener: (
          type: string,
          listener: EventListenerOrEventListenerObject,
        ): void => {
          docEvents.removeEventListener(type, listener);
        },
      },
    });
    Object.defineProperty(globalThis, "window", {
      configurable: true,
      value: {
        location: {
          href: `${appOrigin}/en-IN/user/signup#fixture-magic-token`,
          origin: appOrigin,
          pathname: "/en-IN/user/signup",
        },
        addEventListener: (
          type: string,
          listener: EventListenerOrEventListenerObject,
        ): void => {
          page.addEventListener(type, listener);
          if (type === "online") {
            waitingForNetwork?.resolve();
          }
        },
        removeEventListener: page.removeEventListener.bind(page),
      },
    });
    let browserIsOnline = true;
    Object.defineProperty(navigator, "onLine", {
      configurable: true,
      get: () => browserIsOnline,
    });

    try {
      resetBrowserTransportEvidenceForTests();
      const user = {
        isPublic: true,
        leadId: "00000000-0000-4000-8000-000000000004",
        roles: [],
      } satisfies JWTPublicPayloadType;

      // 1. Visible magic-link PATCH that backgrounds mid-flight and fails with
      // no-request-start (PCy9mx9bdG1UmgcK) waits for visible return, retries
      // once, succeeds, and counts HTTP_RETRY (no error row).
      simulatedRequestStart = 0;
      visibility = "visible";
      waiting = Promise.withResolvers<void>();
      const recoveredRows: LogRow[] = [];
      const beforeRecovered = sentHeaders.length;
      const firstHiddenAttempt = holdNextFetch();
      queuedResponses.push(
        Response.json({
          success: true,
          data: {
            address: "person@example.com",
            message: "Confirmed",
            redirectTo: "/en-IN/threads/private/new",
          },
        }),
      );
      const pendingConfirm = callApi<CreateApiEndpointAny>(
        signupDefinition.PATCH,
        recordingLogger(recoveredRows),
        user,
        "en-IN",
        { token: "fixture-magic-token" },
        undefined,
        undefined,
        { retryPreRequestTransport: { idempotent: false } },
      );
      await firstHiddenAttempt.started;
      visibility = "hidden";
      firstHiddenAttempt.reject(new TypeError("Failed to fetch"));
      await waiting.promise;
      visibility = "visible";
      docEvents.dispatchEvent(new Event("visibilitychange"));
      const recovered = await pendingConfirm;
      expect(recovered.success).toBe(true);
      expect(sentHeaders.length - beforeRecovered).toBe(2);
      expect(
        recoveredRows.filter((row) =>
          row.message.startsWith("Endpoint transport failed"),
        ),
      ).toHaveLength(0);
      expect(
        recoveredRows.filter(
          (row) =>
            row.level === "info" &&
            row.message === OperationalOutcome.HTTP_RETRY,
        ),
      ).toHaveLength(1);

      // 2. When requestStart > 0 (bytes may have reached the server), must NOT
      // wait or retry even when backgrounded mid-flight with retryPreRequestTransport: true.
      simulatedRequestStart = performance.now() + 5;
      visibility = "visible";
      const sentRows: LogRow[] = [];
      const beforeSent = sentHeaders.length;
      const sentAttempt = holdNextFetch();
      const pendingSent = callApi<CreateApiEndpointAny>(
        signupDefinition.PATCH,
        recordingLogger(sentRows),
        user,
        "en-IN",
        { token: "fixture-magic-token" },
        undefined,
        undefined,
        { retryPreRequestTransport: { idempotent: false } },
      );
      await sentAttempt.started;
      visibility = "hidden";
      sentAttempt.reject(new TypeError("Failed to fetch"));
      const notRetried = await pendingSent;
      expect(notRetried.success).toBe(false);
      expect(sentHeaders.length - beforeSent).toBe(1);
      expect(sentRows).toContainEqual(
        expect.objectContaining({
          level: "error",
          message: "Endpoint transport failed: PATCH request",
        }),
      );

      // 3. A visible signup POST that never left an offline browser (prod
      // H--Lb9H3: offline event during the request) waits for the network
      // and is sent again on `online`, counted as HTTP_RETRY.
      simulatedRequestStart = 0;
      visibility = "visible";
      browserIsOnline = true;
      const offlineRows: LogRow[] = [];
      const beforeOffline = sentHeaders.length;
      const offlineAttempt = holdNextFetch();
      waitingForNetwork = Promise.withResolvers<void>();
      queuedResponses.push(
        Response.json({
          success: true,
          data: signupDefinition.POST.examples.responses?.default,
        }),
      );
      const pendingOffline = callApi<CreateApiEndpointAny>(
        signupDefinition.POST,
        recordingLogger(offlineRows),
        user,
        "en-IN",
        signupDefinition.POST.examples.requests?.default,
        undefined,
        undefined,
        { retryPreRequestTransport: { idempotent: false } },
      );
      await offlineAttempt.started;
      browserIsOnline = false;
      offlineAttempt.reject(new TypeError("Failed to fetch"));
      await waitingForNetwork.promise;
      expect(sentHeaders.length - beforeOffline).toBe(1);
      browserIsOnline = true;
      page.dispatchEvent(new Event("online"));
      const resent = await pendingOffline;
      expect(sentHeaders.length - beforeOffline).toBe(2);
      expect(offlineRows.filter((row) => row.level === "error")).toHaveLength(
        0,
      );
      expect(
        offlineRows.filter(
          (row) =>
            row.level === "info" &&
            row.message === OperationalOutcome.HTTP_RETRY,
        ),
      ).toHaveLength(1);
      expect(resent.success).toBe(true);

      const uploadData = {
        ...streamDefinitions.POST.requestSchema.parse(
          streamDefinitions.POST.examples.requests?.default,
        ),
        audioInput: {
          file: new File(["fixture"], "test.webm", { type: "audio/webm" }),
        },
      };
      const uploadRows: LogRow[] = [];
      const signedInUser = {
        ...user,
        isPublic: false as const,
        id: "00000000-0000-4000-8000-000000000003",
      };
      const beginUpload = (): ReturnType<
        typeof callApi<CreateApiEndpointAny>
      > =>
        callApi<CreateApiEndpointAny>(
          streamDefinitions.POST,
          recordingLogger(uploadRows),
          signedInUser,
          "en-IN",
          uploadData,
          undefined,
        );
      const worker = { controller: { state: "activated" } };
      Object.defineProperty(navigator, "serviceWorker", {
        configurable: true,
        value: worker,
      });
      const beforeUpload = sentHeaders.length;
      simulatedRequestStart = 0;
      visibility = "hidden";
      fetchFailures = 1;
      expect((await beginUpload()).success).toBe(false);
      expect(sentHeaders.length - beforeUpload).toBe(1);
      expect(sentBodies[beforeUpload]).toBeInstanceOf(FormData);
      expect(uploadRows).toContainEqual(
        expect.objectContaining({
          level: "error",
          message: "Endpoint transport failed: POST request",
          metadata: expect.arrayContaining([
            expect.objectContaining({
              streamRequestDispatch: "unconfirmed",
              streamBrowserRequestStart: "unobserved",
              fetchTimingCandidate: expect.objectContaining({
                workerStartObserved: false,
                serviceWorkerAtDispatch: "controlled",
                serviceWorkerAtFailure: "controlled",
              }),
              streamMultipartBodyShape: expect.objectContaining({
                fileParts: 1,
                fileBytes: 7,
                largestFileBytes: 7,
                largestFileType: "audio/webm",
                textParts: expect.any(Number),
                textChars: expect.any(Number),
              }),
            }),
          ]),
        }),
      );

      const beforeStartedUpload = sentHeaders.length;
      simulatedRequestStart = performance.now() + 2;
      visibility = "hidden";
      fetchFailures = 1;
      expect((await beginUpload()).success).toBe(false);
      expect(sentHeaders.length - beforeStartedUpload).toBe(1);
      expect(uploadRows.at(-1)?.metadata).toContainEqual(
        expect.objectContaining({
          streamRequestDispatch: "unconfirmed",
          streamBrowserRequestStart: null,
        }),
      );

      const jsonRows: LogRow[] = [];
      visibility = "visible";
      simulatedRequestStart = 0;
      fetchFailures = 1;
      const beforeJson = sentHeaders.length;
      const result = await callApi<CreateApiEndpointAny>(
        streamDefinitions.POST,
        recordingLogger(jsonRows),
        signedInUser,
        "en-IN",
        {
          ...uploadData,
          content: "Send this",
          audioInput: { file: null },
          messageHistory: [
            {
              content: "Previous turn",
              metadata: { attachments: [{ data: "QUJD" }] },
            },
          ],
        },
        undefined,
      );
      expect(result.success).toBe(false);
      expect(sentHeaders.length - beforeJson).toBe(1);
      expect(jsonRows).toContainEqual(
        expect.objectContaining({
          level: "error",
          metadata: expect.arrayContaining([
            expect.objectContaining({
              streamRequestDispatch: "unconfirmed",
              operation: uploadData.operation,
              streamJsonBodyShape: {
                contentChars: 9,
                historyMessages: 1,
                historyContentChars: 13,
                historyInlineAttachmentChars: 4,
              },
            }),
          ]),
        }),
      );
      expect(JSON.stringify(jsonRows)).not.toContain("Previous turn");
    } finally {
      getEntriesByName.mockRestore();
      platform.isBrowser = originalIsBrowser;
      fetchFailures = 0;
      queuedResponses.length = 0;
      if (prtDescriptor) {
        Object.defineProperty(
          globalThis,
          "PerformanceResourceTiming",
          prtDescriptor,
        );
      } else {
        Reflect.deleteProperty(globalThis, "PerformanceResourceTiming");
      }
      if (documentDescriptor) {
        Object.defineProperty(globalThis, "document", documentDescriptor);
      } else {
        Reflect.deleteProperty(globalThis, "document");
      }
      if (windowDescriptor) {
        Object.defineProperty(globalThis, "window", windowDescriptor);
      } else {
        Reflect.deleteProperty(globalThis, "window");
      }
      if (navigatorDescriptor) {
        Object.defineProperty(navigator, "onLine", navigatorDescriptor);
      }
      if (workerDescriptor) {
        Object.defineProperty(navigator, "serviceWorker", workerDescriptor);
      } else {
        Reflect.deleteProperty(navigator, "serviceWorker");
      }
    }
  });

  it("notifies onTransportFailureReported when callApi logs a non-JSON response so chat error bubbles do not double-log (prod Q2TUyzO5T8gPRtIR)", async () => {
    const { callApi } = await import("./call-api");
    const rows: LogRow[] = [];
    const reportedIds: string[] = [];
    queuedResponses.push(
      new Response("<html><title>504 Gateway Timeout</title></html>", {
        status: 504,
        headers: { "content-type": "text/html" },
      }),
    );

    const result = await callApi<CreateApiEndpointAny>(
      creditsDefinition.GET,
      recordingLogger(rows),
      {
        isPublic: true,
        leadId: "00000000-0000-4000-8000-000000000002",
        roles: [],
      },
      "en-GLOBAL",
      undefined,
      undefined,
      undefined,
      {
        onTransportFailureReported: (id) => {
          reportedIds.push(id);
        },
      },
    );
    expect(result.success).toBe(false);
    expect(reportedIds).toHaveLength(1);
    expect(rows).toContainEqual(
      expect.objectContaining({
        level: "error",
        message: "callApi: non-JSON response",
      }),
    );
  });

  it.each([
    {
      // Opera's proxy: HTML 504 after 30 s, none of our edge or app headers.
      proxy: "an HTML 504 page (prod Lumuw-Wzw_Xn60KS)",
      status: 504,
      body: "<html><title>504 Gateway Timeout</title></html>",
      headers: new Headers({ "content-type": "text/html" }),
    },
    {
      proxy: "Envoy's plain-text 503 (prod HeFYNYd0MmFw19zB)",
      status: 503,
      body: "upstream connect error or disconnect/reset before headers. reset reason: connection timeout",
      headers: new Headers({ "content-type": "text/plain", server: "envoy" }),
    },
  ])("reads again what a foreign proxy answered with $proxy", async (proxy) => {
    const documentDescriptor = Object.getOwnPropertyDescriptor(
      globalThis,
      "document",
    );
    Object.defineProperty(globalThis, "document", {
      configurable: true,
      value: {
        visibilityState: "visible",
        addEventListener: (): void => {},
        removeEventListener: (): void => {},
      },
    });
    globalThis.__vibeLostReadReports = undefined;
    try {
      const { callApi } = await import("./call-api");
      const { OperationalOutcome } =
        await import("../../logger/operational-outcomes");
      const rows: LogRow[] = [];
      const user = {
        isPublic: true as const,
        leadId: "00000000-0000-4000-8000-000000000002",
        roles: [],
      };
      const proxyTimeout = (): Response => {
        const response = new Response(proxy.body, {
          status: proxy.status,
          headers: proxy.headers,
        });
        // A same-origin browser fetch answers with a basic response.
        Object.defineProperty(response, "type", { value: "basic" });
        return response;
      };
      queuedResponses.push(proxyTimeout(), proxyTimeout());
      const lost = await callApi<CreateApiEndpointAny>(
        helpDefinition.GET,
        recordingLogger(rows),
        user,
        "en-GLOBAL",
        {},
        undefined,
        undefined,
        { refetchesOnReconnect: true },
      );
      expect(lost.success).toBe(false);
      expect(lost.success === false && lost.noHttpResponse).toBe(true);
      expect(
        rows.filter((row) => row.message === "callApi: non-JSON response"),
      ).toHaveLength(0);

      queuedResponses.push(
        Response.json({
          success: true,
          data: helpDefinition.GET.examples.responses?.default,
        }),
      );
      const again = await callApi<CreateApiEndpointAny>(
        helpDefinition.GET,
        recordingLogger(rows),
        user,
        "en-GLOBAL",
        {},
        undefined,
        undefined,
        { refetchesOnReconnect: true },
      );
      expect(again.success).toBe(true);
      expect(
        rows.filter((row) => row.message === "callApi: non-JSON response"),
      ).toHaveLength(0);
      expect(rows).toContainEqual(
        expect.objectContaining({
          level: "info",
          message: OperationalOutcome.HTTP_READ_RECOVERED_AFTER_LOSS,
        }),
      );
    } finally {
      queuedResponses.length = 0;
      globalThis.__vibeLostReadReports = undefined;
      if (documentDescriptor) {
        Object.defineProperty(globalThis, "document", documentDescriptor);
      } else {
        Reflect.deleteProperty(globalThis, "document");
      }
    }
  });

  it("holds a 2xx read whose body the network cut until the next read settles (prod M6plewqfU0IMk4s5)", async () => {
    const documentDescriptor = Object.getOwnPropertyDescriptor(
      globalThis,
      "document",
    );
    Object.defineProperty(globalThis, "document", {
      configurable: true,
      value: {
        visibilityState: "visible",
        addEventListener: (): void => {},
        removeEventListener: (): void => {},
      },
    });
    globalThis.__vibeLostReadReports = undefined;
    try {
      const { callApi } = await import("./call-api");
      const { OperationalOutcome } =
        await import("../../logger/operational-outcomes");
      const rows: LogRow[] = [];
      const user = {
        isPublic: true as const,
        leadId: "00000000-0000-4000-8000-000000000002",
        roles: [],
      };
      const cutBody = (): Response =>
        new Response(
          new ReadableStream({
            start(controller): void {
              controller.error(new TypeError("Failed to fetch"));
            },
          }),
          { headers: { "content-type": "application/json" } },
        );
      queuedResponses.push(cutBody(), cutBody());
      const lost = await callApi<CreateApiEndpointAny>(
        helpDefinition.GET,
        recordingLogger(rows),
        user,
        "en-GLOBAL",
        {},
        undefined,
        undefined,
        { refetchesOnReconnect: true },
      );
      expect(lost.success).toBe(false);
      expect(lost.success === false && lost.interruptedReadResponse).toBe(true);
      expect(
        rows.filter(
          (row) => row.message === "Endpoint transport failed: GET request",
        ),
      ).toHaveLength(0);

      queuedResponses.push(
        Response.json({
          success: true,
          data: helpDefinition.GET.examples.responses?.default,
        }),
      );
      const again = await callApi<CreateApiEndpointAny>(
        helpDefinition.GET,
        recordingLogger(rows),
        user,
        "en-GLOBAL",
        {},
        undefined,
        undefined,
        { refetchesOnReconnect: true },
      );
      expect(again.success).toBe(true);
      expect(
        rows.filter(
          (row) => row.message === "Endpoint transport failed: GET request",
        ),
      ).toHaveLength(0);
      expect(rows).toContainEqual(
        expect.objectContaining({
          level: "info",
          message: OperationalOutcome.HTTP_READ_RECOVERED_AFTER_LOSS,
        }),
      );
    } finally {
      queuedResponses.length = 0;
      globalThis.__vibeLostReadReports = undefined;
      if (documentDescriptor) {
        Object.defineProperty(globalThis, "document", documentDescriptor);
      } else {
        Reflect.deleteProperty(globalThis, "document");
      }
    }
  });

  it.each([
    { scenario: "recovered", recovered: true, instanceId: undefined },
    { scenario: "default instance", recovered: false, instanceId: undefined },
    {
      scenario: "explicit instance",
      recovered: false,
      instanceId: "private-fixture-selector",
    },
  ])(
    "preserves the catalog GET 504 retry outcome ($scenario)",
    async ({ recovered, instanceId }) => {
      const documentDescriptor = Object.getOwnPropertyDescriptor(
        globalThis,
        "document",
      );
      const navigatorDescriptor = Object.getOwnPropertyDescriptor(
        navigator,
        "onLine",
      );
      Object.defineProperty(globalThis, "document", {
        configurable: true,
        value: { visibilityState: "visible" },
      });
      Object.defineProperty(navigator, "onLine", {
        configurable: true,
        get: () => true,
      });
      try {
        const { callApi } = await import("./call-api");
        const { OperationalOutcome } =
          await import("../../logger/operational-outcomes");
        const rows: LogRow[] = [];
        const beforeCalls = sentHeaders.length;
        const retryEdgeRequestId = "00000000-0000-4000-8000-000000000033";
        queuedResponses.push(
          new Response("<html><title>504 Gateway Timeout</title></html>", {
            status: 504,
            headers: { "content-type": "text/html" },
          }),
          recovered
            ? Response.json({
                success: true,
                data: helpDefinition.GET.examples.responses?.default,
              })
            : new Response("<html><title>504 Gateway Timeout</title></html>", {
                status: 504,
                headers: {
                  "content-type": "text/html",
                  "server-timing": `vibe-edge;desc="s2", vibe-edge-request;desc="${retryEdgeRequestId}"`,
                },
              }),
        );

        const result = await callApi<CreateApiEndpointAny>(
          helpDefinition.GET,
          recordingLogger(rows),
          {
            isPublic: true,
            leadId: "00000000-0000-4000-8000-000000000002",
            roles: [],
          },
          "en-GLOBAL",
          { instanceId },
          undefined,
        );
        expect(result.success).toBe(recovered);
        expect(sentHeaders.length - beforeCalls).toBe(2);
        const errors = rows.filter(
          (row) => row.message === "callApi: non-JSON response",
        );
        if (recovered) {
          expect(errors).toHaveLength(0);
          expect(rows).toContainEqual(
            expect.objectContaining({
              level: "info",
              message: OperationalOutcome.HTTP_RETRY,
              metadata: expect.arrayContaining([
                expect.objectContaining({
                  status: 504,
                  contentType: "text/html",
                  helpToolInstanceSelectorPresent: instanceId !== undefined,
                  requestId: sentHeaders[beforeCalls]?.[REQUEST_ID_HEADER_NAME],
                  retryRequestId:
                    sentHeaders[beforeCalls + 1]?.[REQUEST_ID_HEADER_NAME],
                  retryStatus: 200,
                  retryOutcome: "succeeded",
                }),
              ]),
            }),
          );
        } else {
          const requestId = sentHeaders[beforeCalls]?.[REQUEST_ID_HEADER_NAME];
          const retryRequestId =
            sentHeaders[beforeCalls + 1]?.[REQUEST_ID_HEADER_NAME];
          expect(requestId).toBeString();
          expect(retryRequestId).toBeString();
          expect(retryRequestId).not.toBe(requestId);
          expect(errors).toEqual([
            expect.objectContaining({
              level: "error",
              metadata: expect.arrayContaining([
                expect.objectContaining({
                  requestId,
                  helpToolInstanceSelectorPresent: instanceId !== undefined,
                  retryRequestId,
                  retryStatus: 504,
                  retryOutcome: "failed",
                  retryEdgeTimingNode: "s2",
                  retryEdgeRequestId,
                  retryFailureProgress: expect.objectContaining({
                    phase: "response-body",
                  }),
                }),
              ]),
            }),
            expect.objectContaining({
              level: "error",
              metadata: expect.arrayContaining([
                expect.objectContaining({
                  requestId: retryRequestId,
                  helpToolInstanceSelectorPresent: instanceId !== undefined,
                  retryOfRequestId: requestId,
                  edgeRequestId: retryEdgeRequestId,
                }),
              ]),
            }),
          ]);
          if (instanceId) {
            expect(JSON.stringify(errors)).not.toContain(instanceId);
          }
        }
      } finally {
        queuedResponses.length = 0;
        if (documentDescriptor) {
          Object.defineProperty(globalThis, "document", documentDescriptor);
        } else {
          Reflect.deleteProperty(globalThis, "document");
        }
        if (navigatorDescriptor) {
          Object.defineProperty(navigator, "onLine", navigatorDescriptor);
        }
      }
    },
  );

  // A lost status check ends with the page (prod L7KiCp9pDG_hpTsA). A write the
  // person asked for did not happen, so its loss stays an error (3e4e9qnqGcdAcT_q).
  it.each([
    ["counts a status check", { token: "fixture-token" }, 0],
    [
      "keeps the error of a user's write",
      { email: "someone@example.com", resend: true },
      1,
    ],
  ])("%s lost before sending as the page unloads", async (_, body, errors) => {
    const originalIsBrowser = platform.isBrowser;
    platform.isBrowser = true;
    const documentDescriptor = Object.getOwnPropertyDescriptor(
      globalThis,
      "document",
    );
    const windowDescriptor = Object.getOwnPropertyDescriptor(
      globalThis,
      "window",
    );
    const navigatorDescriptor = Object.getOwnPropertyDescriptor(
      navigator,
      "onLine",
    );
    const prtDescriptor = Object.getOwnPropertyDescriptor(
      globalThis,
      "PerformanceResourceTiming",
    );
    const pageEvents = new EventTarget();
    const docEvents = new EventTarget();
    const waiting = Promise.withResolvers<void>();
    Object.defineProperty(globalThis, "document", {
      configurable: true,
      value: {
        visibilityState: "hidden",
        addEventListener: (
          type: string,
          listener: EventListenerOrEventListenerObject,
        ): void => {
          docEvents.addEventListener(type, listener);
          if (type === "visibilitychange") {
            waiting.resolve();
          }
        },
        removeEventListener: docEvents.removeEventListener.bind(docEvents),
      },
    });
    Object.defineProperty(globalThis, "window", {
      configurable: true,
      value: {
        location: {
          origin: new URL(coreClientEnv.NEXT_PUBLIC_APP_URL).origin,
          pathname: "/en-GLOBAL/user/signup",
        },
        addEventListener: pageEvents.addEventListener.bind(pageEvents),
        removeEventListener: pageEvents.removeEventListener.bind(pageEvents),
      },
    });
    Object.defineProperty(navigator, "onLine", {
      configurable: true,
      get: () => true,
    });
    class FakeNoStartTiming implements PerformanceResourceTiming {
      readonly entryType = "resource";
      readonly connectEnd = 0;
      readonly connectStart = 0;
      readonly contentType = "";
      readonly decodedBodySize = 0;
      readonly deliveryType = "";
      readonly domainLookupEnd = 0;
      readonly domainLookupStart = 0;
      readonly duration = 5;
      readonly encodedBodySize = 0;
      readonly fetchStart: number;
      readonly finalResponseHeadersStart = 0;
      readonly firstInterimResponseStart = 0;
      readonly initiatorType = "fetch";
      readonly name: string;
      readonly nextHopProtocol = "";
      readonly redirectEnd = 0;
      readonly redirectStart = 0;
      readonly requestStart = 0;
      readonly responseEnd: number;
      readonly responseStart = 0;
      readonly responseStatus = 0;
      readonly secureConnectionStart = 0;
      readonly serverTiming: ReadonlyArray<PerformanceServerTiming> = [];
      readonly startTime: number;
      readonly transferSize = 0;
      readonly workerStart = 0;
      constructor(url: string, startTime: number) {
        this.name = url;
        this.startTime = startTime;
        this.fetchStart = startTime;
        this.responseEnd = startTime + 5;
      }
      toJSON(): string {
        return "";
      }
    }
    Object.defineProperty(globalThis, "PerformanceResourceTiming", {
      configurable: true,
      value: FakeNoStartTiming,
    });
    const signupUrl = `${coreClientEnv.NEXT_PUBLIC_APP_URL}/api/en-GLOBAL/user/public/signup`;
    const getEntriesByName = spyOn(
      performance,
      "getEntriesByName",
    ).mockImplementation((name) =>
      name === signupUrl
        ? [new FakeNoStartTiming(signupUrl, performance.now() + 1)]
        : [],
    );
    try {
      const { callApi } = await import("./call-api");
      const { OperationalOutcome } =
        await import("../../logger/operational-outcomes");
      const rows: LogRow[] = [];
      fetchFailures = 1;
      const pending = callApi<CreateApiEndpointAny>(
        signupDefinition.PATCH,
        recordingLogger(rows),
        {
          isPublic: true,
          leadId: "00000000-0000-4000-8000-000000000002",
          roles: [],
        },
        "en-GLOBAL",
        body,
        undefined,
        undefined,
        { retryPreRequestTransport: { idempotent: false } },
      );
      await waiting.promise;
      pageEvents.dispatchEvent(
        Object.assign(new Event("pagehide"), { persisted: false }),
      );
      expect((await pending).success).toBe(false);
      expect(
        rows.filter((row) =>
          row.message.startsWith("Endpoint transport failed"),
        ),
      ).toHaveLength(errors);
      expect(
        rows.filter(
          ({ message }) =>
            message === OperationalOutcome.HTTP_READ_ABORTED_ON_PAGEHIDE,
        ),
      ).toHaveLength(errors === 0 ? 1 : 0);
    } finally {
      getEntriesByName.mockRestore();
      platform.isBrowser = originalIsBrowser;
      fetchFailures = 0;
      queuedResponses.length = 0;
      if (prtDescriptor) {
        Object.defineProperty(
          globalThis,
          "PerformanceResourceTiming",
          prtDescriptor,
        );
      } else {
        Reflect.deleteProperty(globalThis, "PerformanceResourceTiming");
      }
      if (documentDescriptor) {
        Object.defineProperty(globalThis, "document", documentDescriptor);
      } else {
        Reflect.deleteProperty(globalThis, "document");
      }
      if (windowDescriptor) {
        Object.defineProperty(globalThis, "window", windowDescriptor);
      } else {
        Reflect.deleteProperty(globalThis, "window");
      }
      if (navigatorDescriptor) {
        Object.defineProperty(navigator, "onLine", navigatorDescriptor);
      }
    }
  });

  it("keeps a localized 402 error envelope when a newer server adds an unknown allowance scope (prod _zBSqYEqKLIkCKoS)", async () => {
    const { callApi } = await import("./call-api");
    const rows: LogRow[] = [];
    queuedResponses.push(
      new Response(
        JSON.stringify({
          success: false,
          message: "Daily limit reached",
          errorType: {
            errorKey: "errorTypes.payment_required",
            errorCode: 402,
          },
          allowance: {
            scope: "futureScopeNotInClientBundle",
            remaining: 0,
            resetsAt: "2026-12-15T00:00:00.000Z",
          },
        }),
        {
          status: 402,
          headers: { "content-type": "application/json" },
        },
      ),
    );
    try {
      const result = await callApi<CreateApiEndpointAny>(
        creditsDefinition.GET,
        recordingLogger(rows),
        {
          isPublic: true,
          leadId: "00000000-0000-4000-8000-000000000002",
          roles: [],
        },
        "en-GLOBAL",
        undefined,
        undefined,
      );
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(String(result.message)).toBe("Daily limit reached");
        expect(result.errorType.errorKey).toBe("errorTypes.payment_required");
        expect(result.errorType.errorCode).toBe(402);
      }
      expect(
        rows.some(
          (row) =>
            row.level === "error" &&
            row.message.startsWith("Endpoint call failed"),
        ),
      ).toBe(false);
    } finally {
      queuedResponses.length = 0;
    }
  });

  it("treats a clean 404 on a GET retry as transport recovery instead of reporting the first failure (prod GE0uyTcfWZPsgp-Z)", async () => {
    const { callApi } = await import("./call-api");
    const { OperationalOutcome } =
      await import("../../logger/operational-outcomes");
    const rows: LogRow[] = [];
    const originalIsBrowser = platform.isBrowser;
    const windowDescriptor = Object.getOwnPropertyDescriptor(
      globalThis,
      "window",
    );
    const documentDescriptor = Object.getOwnPropertyDescriptor(
      globalThis,
      "document",
    );
    platform.isBrowser = true;
    Object.defineProperty(globalThis, "window", {
      configurable: true,
      value: {
        location: {
          origin: "https://unbottled.ai",
          pathname: "/en-GLOBAL/threads/private/new",
          href: "https://unbottled.ai/en-GLOBAL/threads/private/new",
        },
        addEventListener: () => undefined,
        removeEventListener: () => undefined,
      },
    });
    Object.defineProperty(globalThis, "document", {
      configurable: true,
      value: {
        visibilityState: "visible",
        addEventListener: () => undefined,
        removeEventListener: () => undefined,
      },
    });
    fetchFailures = 1;
    queuedResponses.push(
      new Response(
        JSON.stringify({
          success: false,
          message: "Not found",
          errorType: { errorKey: "errorTypes.not_found", errorCode: 404 },
        }),
        {
          status: 404,
          headers: {
            "content-type": "application/json",
            "server-timing": 'vibe-edge;desc="s2"',
          },
        },
      ),
    );
    try {
      const result = await callApi<CreateApiEndpointAny>(
        creditsDefinition.GET,
        recordingLogger(rows),
        {
          isPublic: true,
          leadId: "00000000-0000-4000-8000-000000000003",
          roles: [],
        },
        "en-GLOBAL",
        undefined,
        undefined,
      );
      expect(result.success).toBe(false);
      expect(
        rows.some(
          (row) =>
            row.level === "error" &&
            row.message === "Endpoint transport failed: GET request",
        ),
      ).toBe(false);
      expect(rows).toContainEqual(
        expect.objectContaining({
          level: "info",
          message: OperationalOutcome.HTTP_RETRY,
          metadata: expect.arrayContaining([
            expect.objectContaining({
              retryStatus: 404,
              retryOutcome: "succeeded",
            }),
          ]),
        }),
      );
    } finally {
      platform.isBrowser = originalIsBrowser;
      if (windowDescriptor) {
        Object.defineProperty(globalThis, "window", windowDescriptor);
      } else {
        Reflect.deleteProperty(globalThis, "window");
      }
      if (documentDescriptor) {
        Object.defineProperty(globalThis, "document", documentDescriptor);
      } else {
        Reflect.deleteProperty(globalThis, "document");
      }
      fetchFailures = 0;
      queuedResponses.length = 0;
    }
  });

  it("backs off and retries an idempotent POST twice after a slow unanswered fetch with no ResourceTiming (iOS Safari Load failed)", async () => {
    const { callApi } = await import("./call-api");
    const { setConcurrentDropRetryDelaysForTests } = await import("./request-retry");
    const originalIsBrowser = platform.isBrowser;
    const windowDescriptor = Object.getOwnPropertyDescriptor(
      globalThis,
      "window",
    );
    const documentDescriptor = Object.getOwnPropertyDescriptor(
      globalThis,
      "document",
    );
    const pageEvents = new EventTarget();
    const rows: LogRow[] = [];
    platform.isBrowser = true;
    Object.defineProperty(globalThis, "window", {
      configurable: true,
      value: {
        location: {
          origin: "https://unbottled.ai",
          pathname: "/fr-FR/threads/incognito/new",
        },
        addEventListener: pageEvents.addEventListener.bind(pageEvents),
        removeEventListener: pageEvents.removeEventListener.bind(pageEvents),
      },
    });
    Object.defineProperty(globalThis, "document", {
      configurable: true,
      value: {
        visibilityState: "visible",
        addEventListener: pageEvents.addEventListener.bind(pageEvents),
        removeEventListener: pageEvents.removeEventListener.bind(pageEvents),
      },
    });

    const realDateNow = Date.now;
    const baseNow = 1_797_788_708_000;
    const before = sentHeaders.length;
    const wallStart = realDateNow();
    const clock = spyOn(Date, "now").mockImplementation(() => {
      // Simulate attempt 1 stalling 1,500 ms before Safari throws "Load failed"
      // with no PerformanceResourceTiming entry (resourceTimingPhase: "unavailable").
      if (sentHeaders.length > before) {
        return baseNow + 1_500 + (realDateNow() - wallStart);
      }
      return baseNow;
    });
    setConcurrentDropRetryDelaysForTests([15, 25]);
    fetchFailures = 2;
    queuedResponses.push(
      Response.json({
        success: true,
        data: signupDefinition.PATCH.examples.responses?.default,
      }),
    );
    try {
      const start = performance.now();
      const result = await callApi<CreateApiEndpointAny>(
        signupDefinition.PATCH,
        recordingLogger(rows),
        {
          isPublic: true,
          leadId: "00000000-0000-4000-8000-000000000004",
          roles: [],
        },
        "fr-FR",
        signupDefinition.PATCH.examples.requests?.default,
        undefined,
        undefined,
        { retryIdempotentTransport: true },
      );
      expect(result.success).toBe(true);
      expect(sentHeaders.length - before).toBe(3);
      expect(performance.now() - start).toBeGreaterThanOrEqual(35);
      expect(rows.filter((row) => row.level === "error")).toHaveLength(0);
    } finally {
      clock.mockRestore();
      setConcurrentDropRetryDelaysForTests();
      platform.isBrowser = originalIsBrowser;
      if (windowDescriptor) {
        Object.defineProperty(globalThis, "window", windowDescriptor);
      } else {
        Reflect.deleteProperty(globalThis, "window");
      }
      if (documentDescriptor) {
        Object.defineProperty(globalThis, "document", documentDescriptor);
      } else {
        Reflect.deleteProperty(globalThis, "document");
      }
      fetchFailures = 0;
      queuedResponses.length = 0;
    }
  });

  it("counts an idempotent read lost right before pagehide while it waited to retry, and keeps the error after an earlier sibling transport drop", async () => {
    const documentDescriptor = Object.getOwnPropertyDescriptor(
      globalThis,
      "document",
    );
    const windowDescriptor = Object.getOwnPropertyDescriptor(
      globalThis,
      "window",
    );
    const navigatorDescriptor = Object.getOwnPropertyDescriptor(
      navigator,
      "onLine",
    );
    const timingDescriptor = Object.getOwnPropertyDescriptor(
      globalThis,
      "PerformanceResourceTiming",
    );
    const appOrigin = new URL(coreClientEnv.NEXT_PUBLIC_APP_URL).origin;
    const pageEvents = new EventTarget();
    Object.defineProperty(globalThis, "document", {
      configurable: true,
      value: {
        visibilityState: "visible",
        addEventListener: pageEvents.addEventListener.bind(pageEvents),
        removeEventListener: pageEvents.removeEventListener.bind(pageEvents),
      },
    });
    Object.defineProperty(globalThis, "window", {
      configurable: true,
      value: {
        location: {
          origin: appOrigin,
          href: `${appOrigin}/en-GLOBAL/threads/private/abc`,
          pathname: "/en-GLOBAL/threads/private/abc",
        },
        addEventListener: pageEvents.addEventListener.bind(pageEvents),
        removeEventListener: pageEvents.removeEventListener.bind(pageEvents),
        dispatchEvent: pageEvents.dispatchEvent.bind(pageEvents),
      },
    });
    Object.defineProperty(navigator, "onLine", {
      configurable: true,
      value: true,
    });
    const { callApi } = await import("./call-api");
    const { setConcurrentDropRetryDelaysForTests } = await import("./request-retry");
    const { OperationalOutcome } =
      await import("../../logger/operational-outcomes");
    const { pageLifecycle } = await import("../../logger/page-lifecycle");
    const user = {
      isPublic: true as const,
      leadId: "00000000-0000-4000-8000-000000000002",
      roles: [],
    };
    const lose = async (
      siblingDropBeforeMs: number | null,
      retryFailsBeforePagehide = false,
      leavesAfterMs = 1_070,
    ): Promise<{ rows: LogRow[]; sent: number }> => {
      // The unloads of earlier steps keep their timestamps: start later.
      jest.advanceTimersByTime(5);
      // A new document, so the page lifecycle listens to this step's events.
      Object.defineProperty(globalThis, "window", {
        configurable: true,
        value: { ...window },
      });
      pageLifecycle();
      resetBrowserTransportEvidenceForTests();
      const rows: LogRow[] = [];
      const before = sentHeaders.length;
      if (siblingDropBeforeMs !== null) {
        recordBrowserTransportFailure(
          "websocket",
          "ws-sibling-drop",
          Date.now() - siblingDropBeforeMs,
        );
      }
      // A request that starts right after the network came back waits
      // before its retry (interruptedOnResume), like a stalled dispatch.
      pageEvents.dispatchEvent(new Event("online"));
      setConcurrentDropRetryDelaysForTests(
        retryFailsBeforePagehide ? [0, 5_000] : [5_000, 5_000],
      );
      fetchFailures = retryFailsBeforePagehide ? 2 : 1;
      const backoff = observeRetryBackoff(5_000);
      try {
        const pending = callApi<CreateApiEndpointAny>(
          creditsDefinition.GET,
          recordingLogger(rows),
          user,
          "en-GLOBAL",
          undefined,
          undefined,
        );
        await backoff.armed;
        if (retryFailsBeforePagehide) {
          jest.advanceTimersByTime(leavesAfterMs);
        }
        pageEvents.dispatchEvent(
          Object.assign(new Event("pagehide"), { persisted: false }),
        );
        expect((await pending).success).toBe(false);
      } finally {
        backoff.restore();
      }
      return { rows, sent: sentHeaders.length - before };
    };
    jest.useFakeTimers();
    try {
      // Alone, and with the realtime socket the same navigation closed 22 ms
      // earlier (prod oJ0W725RXJW9vOIk, GE0uyTcfWZPsgp-Z).
      for (const siblingDropBeforeMs of [null, 22]) {
        const torn = await lose(siblingDropBeforeMs);
        expect(torn.sent).toBe(1);
        expect(
          torn.rows.filter((row) =>
            row.message.startsWith("Endpoint transport failed"),
          ),
        ).toHaveLength(0);
        expect(
          torn.rows.filter(
            (row) =>
              row.level === "info" &&
              row.message === OperationalOutcome.HTTP_READ_ABORTED_ON_PAGEHIDE,
          ),
        ).toHaveLength(1);
      }

      const beside = await lose(1_500);
      expect(
        beside.rows.filter(
          (row) =>
            row.level === "error" &&
            row.message === "Endpoint transport failed: GET request",
        ),
      ).toHaveLength(1);

      // The retry failed before the document left during the next backoff.
      const failedRetry = await lose(null, true);
      expect(failedRetry.sent).toBe(2);
      const failures = failedRetry.rows.filter(
        (row) =>
          row.level === "error" &&
          row.message === "Endpoint transport failed: GET request",
      );
      expect(failures).toHaveLength(1);
      expect(failures[0]?.metadata).toContainEqual(
        expect.objectContaining({
          retryOutcome: "pending",
          retryStatus: null,
          retryFailureProgress: expect.objectContaining({
            phase: "fetch",
            failureName: "TypeError",
            visibilityAtFailure: "visible",
            onlineAtFailure: true,
          }),
        }),
      );

      // The browser sent neither attempt and refused the retry at once: a
      // navigation had started (prod GE0uyTcfWZPsgp-Z). A page that stays
      // longer, or a first attempt that may have left, is a real loss.
      for (const { requestStart, leavesAfterMs, refused } of [
        { requestStart: 0, leavesAfterMs: 900, refused: true },
        { requestStart: 0, leavesAfterMs: 1_070, refused: false },
        { requestStart: 1, leavesAfterMs: 900, refused: false },
      ]) {
        const timings = spyOn(
          performance,
          "getEntriesByName",
        ).mockImplementation((name) => [
          new FakeResourceTiming(name, performance.now(), requestStart),
        ]);
        Object.defineProperty(globalThis, "PerformanceResourceTiming", {
          configurable: true,
          value: FakeResourceTiming,
        });
        try {
          const { rows, sent } = await lose(null, true, leavesAfterMs);
          expect(sent).toBe(2);
          expect(rows.filter((row) => row.level === "error")).toHaveLength(
            refused ? 0 : 1,
          );
          // The retry has its own row whenever the page left right after it.
          expect(
            rows.filter(
              (row) =>
                row.message ===
                OperationalOutcome.HTTP_READ_ABORTED_ON_PAGEHIDE,
            ),
          ).toHaveLength((refused ? 1 : 0) + (leavesAfterMs < 1_000 ? 1 : 0));
        } finally {
          timings.mockRestore();
          if (timingDescriptor) {
            Object.defineProperty(
              globalThis,
              "PerformanceResourceTiming",
              timingDescriptor,
            );
          } else {
            Reflect.deleteProperty(globalThis, "PerformanceResourceTiming");
          }
        }
      }
    } finally {
      jest.useRealTimers();
      setConcurrentDropRetryDelaysForTests();
      if (documentDescriptor) {
        Object.defineProperty(globalThis, "document", documentDescriptor);
      } else {
        Reflect.deleteProperty(globalThis, "document");
      }
      if (windowDescriptor) {
        Object.defineProperty(globalThis, "window", windowDescriptor);
      } else {
        Reflect.deleteProperty(globalThis, "window");
      }
      if (navigatorDescriptor) {
        Object.defineProperty(navigator, "onLine", navigatorDescriptor);
      }
    }
  });

  it("sends a repeatable write again when its resend was cut in a hidden tab and the person is back", async () => {
    const documentDescriptor = Object.getOwnPropertyDescriptor(
      globalThis,
      "document",
    );
    const windowDescriptor = Object.getOwnPropertyDescriptor(
      globalThis,
      "window",
    );
    const navigatorDescriptor = Object.getOwnPropertyDescriptor(
      navigator,
      "onLine",
    );
    const documentEvents = new EventTarget();
    const doc = {
      visibilityState: "visible",
      addEventListener: documentEvents.addEventListener.bind(documentEvents),
      removeEventListener:
        documentEvents.removeEventListener.bind(documentEvents),
    };
    Object.defineProperty(globalThis, "document", {
      configurable: true,
      value: doc,
    });
    Object.defineProperty(globalThis, "window", {
      configurable: true,
      value: new EventTarget(),
    });
    Object.defineProperty(navigator, "onLine", {
      configurable: true,
      value: true,
    });
    const { executeMutation } = await import("./mutation-executor");
    const { pageLifecycle } = await import("../../logger/page-lifecycle");
    pageLifecycle();
    const show = (visibilityState: "visible" | "hidden"): void => {
      jest.advanceTimersByTime(5);
      doc.visibilityState = visibilityState;
      documentEvents.dispatchEvent(new Event("visibilitychange"));
    };
    const rows: LogRow[] = [];
    const before = sentHeaders.length;
    jest.useFakeTimers();
    try {
      fetchFailures = 1;
      const resend = holdNextFetch();
      const afterReturn = holdNextFetch();
      const write = executeMutation({
        endpoint: signupDefinition.PATCH,
        logger: recordingLogger(rows),
        user: {
          isPublic: true,
          leadId: "00000000-0000-4000-8000-000000000002",
          roles: [],
        },
        locale: "en-GLOBAL",
        requestData: { pendingId: "00000000-0000-4000-8000-000000000001" },
        pathParams: undefined,
        options: { retryIdempotentTransport: true },
      });
      await resend.started;
      show("hidden");
      show("visible");
      resend.reject(new TypeError("Load failed"));
      await afterReturn.started;
      afterReturn.resolve(
        Response.json({
          success: true,
          data: {
            address: "fixture@example.test",
            message: "Check your email.",
          },
        }),
      );
      expect((await write).success).toBe(true);
      expect(sentHeaders.length - before).toBe(3);
      expect(rows.filter((row) => row.level === "error")).toHaveLength(0);
    } finally {
      jest.useRealTimers();
      fetchFailures = 0;
      queuedResponses.length = 0;
      for (const [key, descriptor] of [
        ["document", documentDescriptor],
        ["window", windowDescriptor],
      ] as const) {
        if (descriptor) {
          Object.defineProperty(globalThis, key, descriptor);
        } else {
          Reflect.deleteProperty(globalThis, key);
        }
      }
      if (navigatorDescriptor) {
        Object.defineProperty(navigator, "onLine", navigatorDescriptor);
      }
    }
  });

  it("counts a read lost on a page return whose visitor left before the retry, and keeps a write's error", async () => {
    const documentDescriptor = Object.getOwnPropertyDescriptor(
      globalThis,
      "document",
    );
    const windowDescriptor = Object.getOwnPropertyDescriptor(
      globalThis,
      "window",
    );
    const navigatorDescriptor = Object.getOwnPropertyDescriptor(
      navigator,
      "onLine",
    );
    const { callApi } = await import("./call-api");
    const { setConcurrentDropRetryDelaysForTests } = await import("./request-retry");
    const { OperationalOutcome } =
      await import("../../logger/operational-outcomes");
    const { pageLifecycle } = await import("../../logger/page-lifecycle");
    setConcurrentDropRetryDelaysForTests([40, 40]);
    const user = {
      isPublic: true as const,
      leadId: "00000000-0000-4000-8000-000000000002",
      roles: [],
    };
    const leave = async (
      endpoint: CreateApiEndpointAny,
      requestData: WidgetData,
      hideDuringRequest: boolean,
    ): Promise<LogRow[]> => {
      const pageEvents = new EventTarget();
      const documentEvents = new EventTarget();
      const retryWaiting = Promise.withResolvers<void>();
      let watchRetry = false;
      const doc = {
        visibilityState: "hidden",
        addEventListener(type: string, listener: EventListener): void {
          documentEvents.addEventListener(type, listener);
          if (watchRetry && type === "visibilitychange") {
            retryWaiting.resolve();
          }
        },
        removeEventListener:
          documentEvents.removeEventListener.bind(documentEvents),
      };
      Object.defineProperty(globalThis, "document", {
        configurable: true,
        value: doc,
      });
      Object.defineProperty(globalThis, "window", {
        configurable: true,
        value: {
          location: {
            origin: "http://localhost",
            href: "http://localhost/en-GLOBAL/threads/incognito/abc",
            pathname: "/en-GLOBAL/threads/incognito/abc",
          },
          addEventListener: pageEvents.addEventListener.bind(pageEvents),
          removeEventListener: pageEvents.removeEventListener.bind(pageEvents),
        },
      });
      Object.defineProperty(navigator, "onLine", {
        configurable: true,
        value: true,
      });
      pageLifecycle();
      resetBrowserTransportEvidenceForTests();
      const show = (visibilityState: "visible" | "hidden"): void => {
        doc.visibilityState = visibilityState;
        documentEvents.dispatchEvent(new Event("visibilitychange"));
      };
      show("visible");
      watchRetry = true;
      const rows: LogRow[] = [];
      const answer = holdNextFetch();
      const backoff = hideDuringRequest ? undefined : observeRetryBackoff(40);
      const pending = callApi<CreateApiEndpointAny>(
        endpoint,
        recordingLogger(rows),
        user,
        "en-GLOBAL",
        requestData,
        undefined,
      );
      try {
        await answer.started;
        if (hideDuringRequest) {
          show("hidden");
        }
        answer.reject(new TypeError("Load failed"));
        if (backoff) {
          await backoff.armed;
          show("hidden");
          jest.advanceTimersByTime(40);
        }
        // A write can return its refusal without waiting for the tab to return.
        await Promise.race([retryWaiting.promise, pending]);
        // Later than the teardown window, so only the unseen retry decides.
        jest.advanceTimersByTime(22_000);
        pageEvents.dispatchEvent(
          Object.assign(new Event("pagehide"), { persisted: false }),
        );
        expect((await pending).success).toBe(false);
      } finally {
        backoff?.restore();
      }
      return rows;
    };
    const transportErrors = (rows: LogRow[]): LogRow[] =>
      rows.filter((row) => row.message.startsWith("Endpoint transport failed"));
    const leftUnseen = (rows: LogRow[]): LogRow[] =>
      rows.filter(
        (row) => row.message === OperationalOutcome.HTTP_READ_LEFT_UNSEEN,
      );
    jest.useFakeTimers();
    try {
      // uaFJD3Dx_KpOGALA: hid while the backoff ran. ripN_7Xp7DuiXG9M: hid
      // while the request was in flight.
      for (const hideDuringRequest of [false, true]) {
        const rows = await leave(
          creditsDefinition.GET,
          undefined,
          hideDuringRequest,
        );
        expect(transportErrors(rows)).toHaveLength(0);
        expect(leftUnseen(rows)).toHaveLength(1);
      }
      const write = await leave(
        signupDefinition.PATCH,
        { token: "fixture-token" },
        true,
      );
      expect(leftUnseen(write)).toHaveLength(0);
      expect(transportErrors(write)).toHaveLength(1);
    } finally {
      jest.useRealTimers();
      queuedResponses.length = 0;
      setConcurrentDropRetryDelaysForTests();
      if (documentDescriptor) {
        Object.defineProperty(globalThis, "document", documentDescriptor);
      } else {
        Reflect.deleteProperty(globalThis, "document");
      }
      if (windowDescriptor) {
        Object.defineProperty(globalThis, "window", windowDescriptor);
      } else {
        Reflect.deleteProperty(globalThis, "window");
      }
      if (navigatorDescriptor) {
        Object.defineProperty(navigator, "onLine", navigatorDescriptor);
      }
    }
  });

  it("classifies an immediate-retry GET whose 200 body read aborted right before pagehide as unloaded teardown", async () => {
    // Prod 8GDfHekqYlE2xL3m / xDa2n4gAVhohJNMB: Safari aborted 200 GET
    // response-body reads 5-7 ms before pagehide and entered the immediate retry.
    const documentDescriptor = Object.getOwnPropertyDescriptor(
      globalThis,
      "document",
    );
    const windowDescriptor = Object.getOwnPropertyDescriptor(
      globalThis,
      "window",
    );
    const navigatorDescriptor = Object.getOwnPropertyDescriptor(
      navigator,
      "onLine",
    );
    const pageEvents = new EventTarget();
    const retryStarted = Promise.withResolvers<void>();
    const releaseRetry = Promise.withResolvers<void>();
    let attempt = 0;
    const originalFetch = globalThis.fetch;
    globalThis.fetch = Object.assign(
      async (): Promise<Response> => {
        attempt += 1;
        if (attempt === 1) {
          const body = new ReadableStream<Uint8Array>({
            start(controller) {
              controller.error(
                new DOMException("The operation was aborted. ", "AbortError"),
              );
            },
          });
          return new Response(body, {
            status: 200,
            headers: { "content-type": "application/json" },
          });
        }
        retryStarted.resolve();
        await releaseRetry.promise;
        return new Response(
          JSON.stringify({ success: true, data: { balance: 1 } }),
          {
            status: 200,
            headers: { "content-type": "application/json" },
          },
        );
      },
      { preconnect: originalFetch.preconnect },
    );
    Object.defineProperty(globalThis, "document", {
      configurable: true,
      value: {
        visibilityState: "visible",
        addEventListener: pageEvents.addEventListener.bind(pageEvents),
        removeEventListener: pageEvents.removeEventListener.bind(pageEvents),
      },
    });
    Object.defineProperty(globalThis, "window", {
      configurable: true,
      value: {
        location: {
          origin: "https://unbottled.ai",
          pathname: "/en-GLOBAL/threads/private/new",
        },
        addEventListener: pageEvents.addEventListener.bind(pageEvents),
        removeEventListener: pageEvents.removeEventListener.bind(pageEvents),
      },
    });
    Object.defineProperty(navigator, "onLine", {
      configurable: true,
      get: () => true,
    });
    const { callApi } = await import("./call-api");
    const { OperationalOutcome } =
      await import("../../logger/operational-outcomes");
    const { pageLifecycle } = await import("../../logger/page-lifecycle");
    pageLifecycle();
    resetBrowserTransportEvidenceForTests();
    const user = {
      isPublic: true as const,
      leadId: "00000000-0000-4000-8000-000000000002",
      roles: [],
    };
    const rows: LogRow[] = [];
    try {
      const pending = callApi<CreateApiEndpointAny>(
        creditsDefinition.GET,
        recordingLogger(rows),
        user,
        "en-GLOBAL",
        undefined,
        undefined,
      );
      await retryStarted.promise;
      expect(attempt).toBe(2);
      pageEvents.dispatchEvent(
        Object.assign(new Event("pagehide"), { persisted: false }),
      );
      releaseRetry.resolve();
      await pending;
      expect(
        rows.filter(
          (row) =>
            row.message.startsWith("Endpoint call rejected") ||
            row.message.startsWith("Endpoint transport failed"),
        ),
      ).toHaveLength(0);
      expect(
        rows.filter(
          (row) =>
            row.level === "info" &&
            row.message === OperationalOutcome.HTTP_READ_ABORTED_ON_PAGEHIDE,
        ),
      ).toHaveLength(1);
    } finally {
      globalThis.fetch = originalFetch;
      resetBrowserTransportEvidenceForTests();
      if (documentDescriptor) {
        Object.defineProperty(globalThis, "document", documentDescriptor);
      } else {
        Reflect.deleteProperty(globalThis, "document");
      }
      if (windowDescriptor) {
        Object.defineProperty(globalThis, "window", windowDescriptor);
      } else {
        Reflect.deleteProperty(globalThis, "window");
      }
      if (navigatorDescriptor) {
        Object.defineProperty(navigator, "onLine", navigatorDescriptor);
      }
    }
  });
});

import { describe, expect, it } from "bun:test";

import { ErrorResponseTypes } from "../../core/route/response.schema";
import {
  callApiReportsFailure,
  extensionFetchWrapperFailure,
  isContentBlockedTrackingResponse,
  isContentBlockedWebVitalsResponse,
  isHiddenTelemetryUnloadedWithoutReturn,
  isReadTornDownByPageUnload,
  serverLoggedPublicRefusal,
} from "./call-api-report-policy";

const unauthorized = ErrorResponseTypes.UNAUTHORIZED;

describe("client failure report policy", () => {
  it("leaves a logged-out caller's auth refusal to the form", () => {
    expect(callApiReportsFailure(unauthorized.errorKey, true)).toBe(false);
    expect(callApiReportsFailure(unauthorized.errorKey, false)).toBe(true);
  });

  it("treats an answered public login refusal as logged by the server", () => {
    expect(
      serverLoggedPublicRefusal({
        errorKey: unauthorized.errorKey,
        errorCode: 403,
        isPublicUser: true,
        publicRoleDenial: false,
        answeredWithRequestId: true,
      }),
    ).toBe(true);
  });

  it("keeps the client row when the server only logged at debug or never answered", () => {
    const base = {
      errorKey: unauthorized.errorKey,
      errorCode: 403,
      isPublicUser: true,
      publicRoleDenial: false,
      answeredWithRequestId: true,
    };
    // Role-gate denials are marked expected server side (debug only)
    expect(
      serverLoggedPublicRefusal({ ...base, publicRoleDenial: true }),
    ).toBe(false);
    // No request id: the server side of the call is unknown
    expect(
      serverLoggedPublicRefusal({ ...base, answeredWithRequestId: false }),
    ).toBe(false);
    // callApi reports a signed-in user's refusal itself
    expect(serverLoggedPublicRefusal({ ...base, isPublicUser: false })).toBe(
      false,
    );
    // Server failures stay client-reported errors
    expect(serverLoggedPublicRefusal({ ...base, errorCode: 500 })).toBe(false);
    // Other refusal classes are outside this rule
    expect(
      serverLoggedPublicRefusal({
        ...base,
        errorKey: ErrorResponseTypes.VALIDATION_ERROR.errorKey,
        errorCode: 400,
      }),
    ).toBe(false);
  });

  it("uses the login route's warning for a received email challenge", () => {
    const challenge = {
      endpointPath: "user/public/login",
      errorKey: ErrorResponseTypes.EMAIL_CONFIRMATION_REQUIRED.errorKey,
      errorCode: 202,
      isPublicUser: true,
      publicRoleDenial: false,
      answeredWithRequestId: true,
    };
    expect(serverLoggedPublicRefusal(challenge)).toBe(true);
    expect(
      serverLoggedPublicRefusal({ ...challenge, answeredWithRequestId: false }),
    ).toBe(false);
    expect(
      serverLoggedPublicRefusal({
        ...challenge,
        endpointPath: "user/public/signup",
      }),
    ).toBe(false);
  });

  it("identifies content-blocked synthetic 200 {} responses only on analytics/web-vitals/POST", () => {
    const blocked = {
      endpointPath: "analytics/web-vitals",
      method: "POST",
      status: 200,
      phase: "response-body",
      hasThrown: false,
      responseRequestId: null,
      edgeRequestId: null,
      edgeTimingNode: null,
      malformedResponseShape: {
        bodyKind: "object",
        bodyFieldCount: 0,
        hasAppCors: false,
        hasHaUpstream: false,
        workerStartObserved: false,
      },
    };
    expect(isContentBlockedWebVitalsResponse(blocked)).toBe(true);

    // Real origin/edge responses or non-empty bodies stay errors.
    expect(
      isContentBlockedWebVitalsResponse({
        ...blocked,
        edgeRequestId: "edge-123",
      }),
    ).toBe(false);
    expect(
      isContentBlockedWebVitalsResponse({
        ...blocked,
        responseRequestId: "req-123",
      }),
    ).toBe(false);
    expect(
      isContentBlockedWebVitalsResponse({
        ...blocked,
        malformedResponseShape: {
          ...blocked.malformedResponseShape,
          hasHaUpstream: true,
        },
      }),
    ).toBe(false);
    expect(
      isContentBlockedWebVitalsResponse({
        ...blocked,
        malformedResponseShape: {
          ...blocked.malformedResponseShape,
          hasAppCors: true,
        },
      }),
    ).toBe(false);
    expect(
      isContentBlockedWebVitalsResponse({
        ...blocked,
        malformedResponseShape: {
          ...blocked.malformedResponseShape,
          bodyFieldCount: 1,
        },
      }),
    ).toBe(false);
    // Any other endpoint receiving a synthetic 200 {} stays an error.
    expect(
      isContentBlockedWebVitalsResponse({
        ...blocked,
        endpointPath: "vibe/agent/ai-stream/stream",
      }),
    ).toBe(false);
  });

  it("counts hidden keepalive telemetry unloaded without returning visible, keeping offline/visible/non-telemetry as errors", () => {
    const base = {
      isTelemetryBeacon: true,
      isKeepaliveFetchLoss: true,
      onlineAtFailure: true,
      pageUnloaded: true,
      sawVisibleBeforeUnload: false,
    };
    expect(isHiddenTelemetryUnloadedWithoutReturn(base)).toBe(true);
    expect(
      isHiddenTelemetryUnloadedWithoutReturn({
        ...base,
        isTelemetryBeacon: false,
      }),
    ).toBe(false);
    expect(
      isHiddenTelemetryUnloadedWithoutReturn({
        ...base,
        isKeepaliveFetchLoss: false,
      }),
    ).toBe(false);
    expect(
      isHiddenTelemetryUnloadedWithoutReturn({
        ...base,
        onlineAtFailure: false,
      }),
    ).toBe(false);
    expect(
      isHiddenTelemetryUnloadedWithoutReturn({
        ...base,
        pageUnloaded: false,
      }),
    ).toBe(false);
    expect(
      isHiddenTelemetryUnloadedWithoutReturn({
        ...base,
        sawVisibleBeforeUnload: true,
      }),
    ).toBe(false);
  });
});

describe("extensionFetchWrapperFailure", () => {
  const vpnStack = [
    "TypeError: Failed to fetch",
    "    at chrome-extension://eppiocemhmnlbhjplcgkofciiegomcon/libs/requests.js:1:3633",
    "    at chrome-extension://eppiocemhmnlbhjplcgkofciiegomcon/executors/200.js:1:1266",
    "    at L (https://example.com/_next/static/chunks/130824.js:1:32029)",
  ].join("\n");

  it("names the extension whose own fetch threw (prod oJ0W725RXJW9vOIk)", () => {
    expect(extensionFetchWrapperFailure("Failed to fetch", vpnStack)).toEqual({
      extensionId: "eppiocemhmnlbhjplcgkofciiegomcon",
    });
  });

  it("keeps the page's own and the browser's fetch failures", () => {
    const ownStack = [
      "TypeError: Failed to fetch",
      "    at N (https://example.com/_next/static/chunks/130824.js:1:35584)",
      "    at chrome-extension://eppiocemhmnlbhjplcgkofciiegomcon/libs/requests.js:1:3633",
    ].join("\n");
    expect(extensionFetchWrapperFailure("Failed to fetch", ownStack)).toBe(
      null,
    );
    expect(extensionFetchWrapperFailure("Failed to fetch", undefined)).toBe(
      null,
    );
    expect(
      extensionFetchWrapperFailure("Unexpected token <", vpnStack),
    ).toBe(null);
  });
});

describe("isContentBlockedTrackingResponse (prod rfFJ34gJCiF60BGP)", () => {
  const blocked = {
    endpointPath: "leads/tracking",
    method: "POST",
    status: 200,
    phase: "response-body",
    hasThrown: false,
    responseRequestId: null,
    edgeRequestId: null,
    edgeTimingNode: null,
    malformedResponseShape: {
      bodyKind: "object",
      bodyFieldCount: 0,
      hasAppCors: false,
      hasHaUpstream: false,
      workerStartObserved: false,
    },
    retryStatus: 200,
    retryEdgeRequestId: null,
    retryEdgeTimingNode: null,
  };

  it("counts a send and its resend both answered {} outside our edge", () => {
    expect(isContentBlockedTrackingResponse(blocked)).toBe(true);
  });

  it("keeps resends our edge saw, other statuses and other endpoints", () => {
    expect(
      isContentBlockedTrackingResponse({
        ...blocked,
        retryEdgeRequestId: "edge-1",
      }),
    ).toBe(false);
    expect(
      isContentBlockedTrackingResponse({ ...blocked, retryStatus: 503 }),
    ).toBe(false);
    expect(
      isContentBlockedTrackingResponse({ ...blocked, edgeTimingNode: "s1" }),
    ).toBe(false);
    expect(
      isContentBlockedTrackingResponse({
        ...blocked,
        endpointPath: "analytics/web-vitals",
      }),
    ).toBe(false);
  });

  it("counts a torn-down read only when the page lifecycle names teardown", () => {
    const teardown = {
      reason: "teardown" as const,
      evidence: { pagehideAfterFailureMs: 1_876 },
    };
    const base = {
      isIdempotentRead: true,
      isBrowserNetworkLoss: false,
      abortedReadBody: true,
      cause: teardown,
    };
    expect(isReadTornDownByPageUnload(base)).toBe(true);
    expect(
      isReadTornDownByPageUnload({
        ...base,
        abortedReadBody: false,
        isBrowserNetworkLoss: true,
      }),
    ).toBe(true);
    expect(
      isReadTornDownByPageUnload({ ...base, abortedReadBody: false }),
    ).toBe(false);
    expect(
      isReadTornDownByPageUnload({ ...base, isIdempotentRead: false }),
    ).toBe(false);
    expect(isReadTornDownByPageUnload({ ...base, cause: null })).toBe(false);
    expect(
      isReadTornDownByPageUnload({
        ...base,
        cause: { reason: "offline", evidence: {} },
      }),
    ).toBe(false);
  });
});

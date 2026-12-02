import { expect, it } from "bun:test";

import { fingerprintFromEvidence } from "./fingerprint-evidence";

it("keeps high-volume tool fingerprints stable across samples", () => {
  const scraper = "Fetch URL error";
  const local = { failureStage: "html-conversion", failureKind: "worker-failed" };
  const first = fingerprintFromEvidence("error", null, scraper, [
    { ...local, targetHost: "first.test", requestedPathTag: "1" },
  ]);
  expect(first).toBeDefined();
  expect(
    fingerprintFromEvidence("error", null, scraper, [
      { ...local, targetHost: "second.test", requestedPathTag: "2" },
    ]),
  ).toBe(first);
  expect(
    fingerprintFromEvidence("error", null, scraper, [{ ...local, failureKind: "parser-failed" }]),
  ).not.toBe(first);

  const image = "[OpenRouter Image] API error";
  const outage = fingerprintFromEvidence("error", null, image, [
    { failureKind: "outage", status: 502, model: "first" },
  ]);
  expect(outage).toBeDefined();
  expect(
    fingerprintFromEvidence("error", null, image, [
      {
        failureKind: "outage",
        status: 502,
        providerErrorCode: 502,
        model: "second",
        providerJobId: "next",
      },
    ]),
  ).toBe(outage);
  expect(
    fingerprintFromEvidence("error", null, image, [{ failureKind: "outage", status: 429 }]),
  ).not.toBe(outage);

  const args = "[AI Stream] Invalid model tool arguments";
  const calls = { targetToolName: "cortex-edit", modelFamily: "glm" };
  const edits = fingerprintFromEvidence("warn", null, args, [
    { ...calls, issueKind: "missing-path", model: "glm-5.3" },
  ]);
  expect(edits).toBeDefined();
  expect(
    fingerprintFromEvidence("warn", null, args, [
      { ...calls, issueKind: "bad-input", model: "glm-5.3-flash" },
    ]),
  ).toBe(edits);
  expect(
    fingerprintFromEvidence("warn", null, args, [{ ...calls, modelFamily: "minimax" }]),
  ).not.toBe(edits);
});

it("groups loopback hub errors by signal and failure without splitting on connections", () => {
  const message = "[KeyedRemoteSignal] hub WS error";
  const legacy = {
    channel: "user/lead/ws-endpoint/tool-control/call-one",
    error: "WebSocket connection to '[hub URL]' failed: Failed to connect",
    everOpened: false,
    drainRequested: false,
  };
  const current = {
    ...legacy,
    channel: "user/another-lead/ws-endpoint/tool-control/call-two",
    signalEvent: "tool-control",
    hubFailurePhase: "handshake",
    hubFailureKind: "connect-failed",
    hubRequestId: "different-request",
    processUptimeMs: 20000,
  };
  const hash = fingerprintFromEvidence("warn", null, message, [legacy]);
  expect(hash).toBeDefined();
  expect(fingerprintFromEvidence("warn", null, message, [current])).toBe(hash);
  expect(fingerprintFromEvidence("warn", null, message, [
    { ...current, hubFailureKind: "http-401" },
  ])).not.toBe(hash);
  expect(fingerprintFromEvidence("warn", null, message, [
    { ...current, signalEvent: "stream-control" },
  ])).not.toBe(hash);
});

it("groups the same extension failure across extension IDs and keeps different causes apart", () => {
  const extensionMessage = "[client] Uncaught error [browser-extension: chrome-extension://";
  const fingerprint = (id: string, detail: string): string | undefined =>
    fingerprintFromEvidence(
      "error",
      null,
      `${extensionMessage}${id}]: ${detail}`,
      [{ errorSource: "browser-extension", extensionScheme: "chrome-extension" }],
    );
  const failure = "Cannot read properties of undefined (reading 'onMessage')";
  expect(fingerprint("first", failure)).toBeDefined();
  expect(fingerprint("first", failure)).toBe(fingerprint("second", failure));
  expect(fingerprint("first", failure)).not.toBe(
    fingerprint("first", "Extension context invalidated"),
  );
});

it("keeps a later event-loop stall from replacing an early sample", () => {
  const message = "[EventLoop] Elevated lag";
  const evidence = {
    schedulerEvidence: "no-dominant-scheduler-counter",
    profileEvidence: "streak-outside-stall",
  };
  const withoutUptime = fingerprintFromEvidence("warn", null, message, [
    evidence,
  ]);
  const fingerprintAt = (uptime: number): string | undefined =>
    fingerprintFromEvidence("warn", null, message, [{ ...evidence, uptime }]);

  expect(withoutUptime).toBeDefined();
  expect(fingerprintAt(21)).toBe(withoutUptime);
  expect(fingerprintAt(1288)).not.toBe(withoutUptime);
  expect(fingerprintAt(1288)).toBe(fingerprintAt(3362));
});

it("keeps token counts and request timing out of OpenUncensored attempt groups", () => {
  const message = "[OpenUncensored] Chat attempt billed from estimated usage or tariff";
  const evidence = {
    model: "glm-5.3-uncensored",
    hostPriceStatus: "router-name-unlisted",
    estimatedInput: false,
    estimatedOutput: false,
    endedBy: "body",
  };
  const fingerprint = fingerprintFromEvidence("warn", null, message, [evidence]);
  expect(fingerprint).toBeDefined();
  expect(fingerprintFromEvidence("warn", null, message, [{
    ...evidence,
    reportedOutputTokens: 756,
    upstreamCostUsd: 0.03914,
    toolOutput: true,
    startedAt: "2026-12-01T17:34:36Z",
  }])).toBe(fingerprint);
  expect(fingerprintFromEvidence("warn", null, message, [{
    ...evidence,
    hostPriceStatus: "found",
    estimatedOutput: true,
  }])).not.toBe(fingerprint);
});

it("groups OpenUncensored step estimates by model and the metering failure", () => {
  const message = "[AI Stream] OpenUncensored host tariff unavailable - billing listed route";
  const evidence = {
    model: "glm-5.3-uncensored",
    upstreamCostEvidence: "catalog-unavailable",
  };
  const fingerprint = fingerprintFromEvidence("warn", null, message, [evidence]);
  expect(fingerprint).toBeDefined();
  expect(fingerprintFromEvidence("warn", null, message, [{
    ...evidence,
    missingHost: "openuncensored",
    completedStep: true,
    reportedUsage: { finishReason: "tool-calls", inputTokens: 8377 },
  }])).toBe(fingerprint);
  expect(fingerprintFromEvidence("warn", null, message, [{
    ...evidence,
    upstreamCostEvidence: "router-name-unlisted",
  }])).not.toBe(fingerprint);
});

it("groups an IndexedDB failure across keys while keeping the failing stage", () => {
  const message = "[client] [storage] indexedDB.get failed";
  const evidence = {
    platform: "web",
    indexedDbStage: "open-request",
    errorName: "UnknownError",
    errorMessage: "Internal error.",
  };
  const fingerprint = fingerprintFromEvidence("warn", null, message, [evidence]);
  expect(fingerprint).toBeDefined();
  expect(fingerprintFromEvidence("warn", null, message, [{
    ...evidence,
    route: "/en/threads",
    key: "editable-draft",
    fallbackValueFound: true,
    indexedDbOpenRetried: true,
  }])).toBe(fingerprint);
  expect(fingerprintFromEvidence("warn", null, message, [{
    ...evidence,
    indexedDbStage: "read-request",
  }])).not.toBe(fingerprint);
});

it("groups refused WebSocket upgrades by shape, not by request, retry link or timing", () => {
  const message = "[WS] Authenticated upgrade failed";
  const first = {
    status: 426,
    requestId: "cbce5c02-e105-4646-906d-652eb5e5d8cc",
    clientRetry: false,
    authElapsedMs: 0,
    handshakeElapsedMs: 0,
    browserHandshake: true,
    requestedChannel: false,
    socketAuthSource: "guest",
  };
  const retry = {
    ...first,
    requestId: "822140ff-f60c-4c15-a5cd-aee3cbfe493c",
    firstDropRequestId: "cbce5c02-e105-4646-906d-652eb5e5d8cc",
    clientRetry: true,
    authElapsedMs: 38,
    handshakeElapsedMs: 39,
  };
  const hash = fingerprintFromEvidence("warn", null, message, [first]);
  expect(hash).toBeDefined();
  expect(fingerprintFromEvidence("warn", null, message, [retry])).toBe(hash);
  expect(
    fingerprintFromEvidence("warn", null, message, [
      { ...first, socketAuthSource: "browser-session" },
    ]),
  ).not.toBe(hash);
});

it("groups scraper recovery after a failed request-mode attempt", () => {
  const message = "Fetch URL recovered via scraper browser mode";
  const evidence = {
    provider: "scrappey",
    phases: [
      { mode: "request", ok: false, failureStage: "proxy-headers" },
      { mode: "browser", ok: true },
    ],
  };
  const fingerprint = fingerprintFromEvidence("warn", null, message, [evidence]);
  expect(fingerprint).toBeDefined();
  expect(
    fingerprintFromEvidence("warn", null, message, [
      { ...evidence, elapsedMs: 28_000, requestedPathTag: "another-path" },
    ]),
  ).toBe(fingerprint);
});

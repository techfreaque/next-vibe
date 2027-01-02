import { expect, it, jest } from "bun:test";

import {
  browserHttpPathSince,
  browserRequestAbortEvidence,
  browserRequestFailureEvidence,
  browserTransportComparison,
  foreignFetchWrapperEvidence,
  otherConnectionSince,
  recordBrowserEdgeResponse,
  ownRequestAbort,
  recordBrowserRequestAbort,
  recordBrowserRequestFailure,
  recordBrowserSocketRead,
  recordBrowserTransportFailure,
  recentRequestAbortEvidence,
  resetBrowserTransportEvidenceForTests,
} from "./browser-transport-evidence";

it("links a network rejection to its handled request by exception identity", () => {
  const reason = new TypeError("Failed to fetch");
  const receipt = {
    endpoint: "leads/events/POST",
    requestId: "failed-fetch",
    phase: "fetch",
    responseStatus: null,
  };
  recordBrowserRequestFailure(reason, receipt);
  expect(browserRequestFailureEvidence(reason)).toEqual(receipt);

  const lookalike = new TypeError(reason.message);
  lookalike.stack = reason.stack;
  expect(browserRequestFailureEvidence(lookalike)).toBeNull();

  const parseError = new SyntaxError("Invalid JSON");
  recordBrowserRequestFailure(parseError, receipt);
  expect(browserRequestFailureEvidence(parseError)).toBeNull();
});

it("relates a historical socket failure to the closest distinct HTTP observations", () => {
  const closeAt = 50_000;
  recordBrowserTransportFailure("http", "soon-before", closeAt - 14);
  recordBrowserTransportFailure("http", "later-failure", closeAt + 2_500);
  recordBrowserTransportFailure("http", "same-request", closeAt);
  recordBrowserEdgeResponse({
    at: closeAt - 40,
    requestId: "before-response",
    edgeRequestId: "edge-before",
    node: "edge-b",
    status: 503,
  });
  recordBrowserEdgeResponse({
    at: closeAt + 23,
    requestId: "soon-after",
    edgeRequestId: "edge-after",
    node: "edge-a",
    status: 200,
    endpoint: "credits/GET",
  });
  recordBrowserEdgeResponse({
    at: closeAt + 3_000,
    requestId: "later-response",
    edgeRequestId: "edge-later",
    node: "edge-b",
    status: 200,
  });
  recordBrowserEdgeResponse({
    at: closeAt,
    requestId: "same-request",
    edgeRequestId: "edge-same",
    node: "edge-b",
    status: 200,
  });
  expect(browserTransportComparison("http", closeAt, "same-request")).toEqual({
    transport: "http",
    requestId: "soon-before",
    offsetMs: -14,
    edgeResponse: {
      requestId: "soon-after",
      edgeRequestId: "edge-after",
      node: "edge-a",
      status: 200,
      endpoint: "credits/GET",
      offsetMs: 23,
    },
    precedingEdgeResponse: {
      requestId: "before-response",
      edgeRequestId: "edge-before",
      node: "edge-b",
      status: 503,
      offsetMs: -40,
    },
  });
  expect(
    browserTransportComparison("http", closeAt - 25, "same-request"),
  ).toMatchObject({
    edgeResponse: { requestId: "before-response", status: 503, offsetMs: -15 },
    followingEdgeResponse: {
      requestId: "soon-after",
      status: 200,
      offsetMs: 48,
    },
  });
  expect(browserTransportComparison("http", closeAt + 13_001)).toBeUndefined();
});

it("links an unhandled abort to the request callApi aborted and spots a replaced fetch", async () => {
  const controller = new AbortController();
  controller.abort();
  const reason = controller.signal.reason;
  if (!(reason instanceof Error)) {
    throw new Error("expected an abort reason");
  }
  recordBrowserRequestAbort(reason, {
    endpoint: "vibe/agent/text-to-speech/voices/GET",
    requestId: "voices-read",
    phase: "fetch",
    responseStatus: null,
  });
  expect(browserRequestAbortEvidence(reason)).toEqual([
    {
      endpoint: "vibe/agent/text-to-speech/voices/GET",
      requestId: "voices-read",
      phase: "fetch",
      responseStatus: null,
    },
  ]);
  expect(browserRequestAbortEvidence(new Error("other"))).toBeUndefined();

  const domAbort = new DOMException("The operation was aborted.", "AbortError");
  const abortStack = "stop@https://example.com/chunk.js:1:200";
  Object.defineProperty(domAbort, "stack", { value: abortStack });
  recordBrowserRequestAbort(domAbort, {
    endpoint: "/ws/events/GET",
    requestId: "ws-events-ios",
    phase: "transport-race",
    responseStatus: null,
  });
  expect(browserRequestAbortEvidence(domAbort)).toEqual([
    {
      endpoint: "/ws/events/GET",
      requestId: "ws-events-ios",
      phase: "transport-race",
      responseStatus: null,
    },
  ]);

  // Firefox gives a cloned body read its own exception from the same abort()
  // call: another object with the same stack (prod P4wTcgeF_zFlEV2t).
  const bodyAbort = new DOMException(
    "The operation was aborted. ",
    "AbortError",
  );
  expect(browserRequestAbortEvidence(bodyAbort)).toBeUndefined();
  Object.defineProperty(bodyAbort, "stack", { value: abortStack });
  expect(browserRequestAbortEvidence(bodyAbort)?.[0]?.requestId).toBe(
    "ws-events-ios",
  );

  expect(ownRequestAbort(domAbort)?.requestId).toBe("ws-events-ios");
  expect(ownRequestAbort(bodyAbort)?.requestId).toBe("ws-events-ios");
  expect(ownRequestAbort(new Error("other"))).toBeNull();

  // A second cancel from the same line: the stack no longer names one request.
  const twin = new DOMException("The operation was aborted.", "AbortError");
  Object.defineProperty(twin, "stack", { value: abortStack });
  expect(ownRequestAbort(twin)?.requestId).toBe("ws-events-ios");
  recordBrowserRequestAbort(twin, {
    endpoint: "/ws/events/POST",
    requestId: "ws-events-post",
    phase: "frame-post-renewed",
    responseStatus: null,
  });
  expect(ownRequestAbort(twin)?.requestId).toBe("ws-events-post");
  expect(ownRequestAbort(bodyAbort)).toBeNull();
  // One signal that ended two requests names neither.
  recordBrowserRequestAbort(twin, {
    endpoint: "/ws/events/GET",
    requestId: "ws-events-other",
    phase: "pagehide",
    responseStatus: null,
  });
  expect(ownRequestAbort(twin)).toBeNull();

  // A bound or proxied fetch prints as native code but loses the name.
  const nativeFetch = Object.assign(fetch.bind(globalThis), {
    preconnect: fetch.preconnect,
  });
  expect(foreignFetchWrapperEvidence(nativeFetch)).not.toBeNull();
  const browserFetch = Object.assign(fetch.bind(globalThis), {
    preconnect: fetch.preconnect,
  });
  const print = jest
    .spyOn(Function.prototype, "toString")
    .mockReturnValue("function fetch() { [native code] }");
  expect(foreignFetchWrapperEvidence(browserFetch)).toBeNull();
  print.mockReturnValue("function fetch() {\n    [native code]\n}");
  expect(foreignFetchWrapperEvidence(browserFetch)).toBeNull();
  print.mockRestore();
  // The shape extensions inject: chain on the native promise, return it.
  const wrapped = Object.assign(
    function fetch(
      input: string | URL | Request,
      init?: RequestInit,
    ): Promise<Response> {
      const pending = nativeFetch(input, init);
      void pending.then((response) => response.status).catch(() => null);
      return pending;
    },
    { preconnect: nativeFetch.preconnect },
  );
  const evidence = foreignFetchWrapperEvidence(wrapped);
  expect(evidence?.name).toBe("fetch");
  expect(evidence?.sourceLength).toBeGreaterThan(0);
});

it("says whether another connection worked while a request got no answer", () => {
  resetBrowserTransportEvidenceForTests();
  expect(otherConnectionSince(1_000)).toEqual({
    socketHeardAfterMs: null,
    socketOpenedAfterMs: null,
    edgeAnsweredAfterMs: null,
  });
  recordBrowserSocketRead(900, 200);
  expect(otherConnectionSince(1_000).socketHeardAfterMs).toBeNull();
  recordBrowserSocketRead(4_000, 200);
  expect(otherConnectionSince(1_000)).toEqual({
    socketHeardAfterMs: 3_000,
    socketOpenedAfterMs: -800,
    edgeAnsweredAfterMs: null,
  });
  resetBrowserTransportEvidenceForTests();
});

it("knows the first answer of our edge only while the kept answers reach back that far (prod 3thVegwKB6zS4A8T)", () => {
  resetBrowserTransportEvidenceForTests();
  const answer = (at: number): void =>
    recordBrowserEdgeResponse({
      at,
      edgeRequestId: null,
      node: "s1",
      requestId: `answer-${at}`,
      status: 200,
    });
  answer(500);
  answer(3_000);
  expect(browserHttpPathSince(1_000)).toMatchObject({
    firstEdgeAnswerAfterMs: 2_000,
    firstEdgeAnswerNode: "s1",
    firstEdgeAnswerIsKnown: true,
  });
  for (let at = 4_000; at < 12_000; at += 1_000) {
    answer(at);
  }
  expect(browserHttpPathSince(1_000).firstEdgeAnswerIsKnown).toBe(false);
  resetBrowserTransportEvidenceForTests();
});

it("names our latest cancels for an abort that matches no record", () => {
  resetBrowserTransportEvidenceForTests();
  recordBrowserRequestAbort(new Error("cancel"), {
    endpoint: "threads/GET",
    requestId: "cancelled",
    phase: "response-body",
    responseStatus: 200,
  });
  // WebKit rejects the body read with its own error, without a stack.
  const webkit = new DOMException("Fetch is aborted", "AbortError");
  expect(browserRequestAbortEvidence(webkit)).toBeUndefined();
  expect(recentRequestAbortEvidence(Date.now() + 500)).toEqual([
    {
      endpoint: "threads/GET",
      phase: "response-body",
      ageMs: expect.any(Number),
    },
  ]);
});

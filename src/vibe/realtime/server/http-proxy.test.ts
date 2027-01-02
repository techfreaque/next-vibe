/**
 * Same-port front proxy header forwarding. Regression: the proxy overwrote
 * X-Forwarded-Proto with its own plain-http scheme, so on a node running
 * Next.js behind it (HA S2) every middleware locale redirect pointed to
 * http:// even though the TLS edge (Caddy) had sent X-Forwarded-Proto: https.
 */

import { request as requestHttp } from "node:http";
import { createServer, type Socket } from "node:net";

import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  mock,
  spyOn,
} from "bun:test";

import { defaultLocale } from "../../core/i18n/core/config";
import { DATABASE_UNAVAILABLE } from "../../database/error-diagnostics";
import { OperationalOutcome } from "../../logger/operational-outcomes";
import { createEndpointLogger } from "../../logger/server";
import type { EndpointLogger } from "../../logger/types";
import {
  EXTERNAL_SERVICE_ERROR_READINESS,
  HANDLED_OUTCOME_DATABASE_UNAVAILABLE,
  HANDLED_OUTCOME_EXTERNAL_SERVICE_ERROR,
  HANDLED_OUTCOME_HEADER,
  HANDLED_OUTCOME_PROVIDER_ACCOUNT_HOLD,
  LEAD_DATABASE_PHASE_HEADER,
  PROVIDER_ACCOUNT_HOLD_READINESS,
  readProxyTimingHeader,
} from "../core/proxy-timing";
import {
  handleHttpProxy,
  summarizeInFlightRequests,
  summarizeLargeResponses,
  summarizeNativeBodyReads,
  summarizeRecentRequests,
} from "./http-proxy";
import {
  readRequestReceipt,
  recordRequestReceipt,
} from "./request-receipts";

const logger = createEndpointLogger(false, defaultLocale);

let upstream: ReturnType<typeof Bun.serve>;
let nextPort = 0;

beforeAll(() => {
  upstream = Bun.serve({
    port: 0,
    fetch: async (req) => {
      const path = new URL(req.url).pathname;
      if (path === "/api/en-US/redirect-write") {
        return new Response(null, {
          status: 307,
          headers: { location: "/en-US/sign-in?token=fixture-only" },
        });
      }
      if (path === "/api/en-US/upload") {
        return Response.json({
          length: req.headers.get("content-length"),
          bytes: (await req.arrayBuffer()).byteLength,
          requestId: req.headers.get("x-request-id"),
        });
      }
      if (path === "/sk-SK/tools/tax-report") {
        return Response.json(
          { message: "internal diagnostic" },
          {
            status: 500,
            headers: {
              "Retry-After": "5",
              "Set-Cookie": "fixture=1",
              "Content-Disposition": "attachment",
            },
          },
        );
      }
      if (path === "/api/en-US/failing") {
        const requestId = req.headers.get("x-request-id");
        return Response.json(
          { message: "framework failure" },
          {
            status: 500,
            headers: requestId ? { "x-request-id": requestId } : undefined,
          },
        );
      }
      if (path === "/api/en-US/database-unavailable") {
        return Response.json({ success: false }, {
          status: 500,
          headers: {
            [HANDLED_OUTCOME_HEADER]: HANDLED_OUTCOME_DATABASE_UNAVAILABLE,
            "x-request-id": new URL(req.url).search
              ? "unrelated-id"
              : (req.headers.get("x-request-id") ?? ""),
          },
        });
      }
      if (path === "/api/en-GLOBAL/v1/chat/completions") {
        return Response.json(
          { error: { code: "model_overloaded" } },
          {
            status: 503,
            headers: {
              "Retry-After": "14536",
              [HANDLED_OUTCOME_HEADER]: HANDLED_OUTCOME_PROVIDER_ACCOUNT_HOLD,
            },
          },
        );
      }
      if (path === "/api/en-GLOBAL/v1/images/edits") {
        const requestId = req.headers.get("x-request-id");
        return Response.json(
          { error: { type: "server_error", code: "upstream_error" } },
          {
            status: 502,
            headers: {
              [HANDLED_OUTCOME_HEADER]: HANDLED_OUTCOME_EXTERNAL_SERVICE_ERROR,
              ...(requestId && { "x-request-id": requestId }),
            },
          },
        );
      }
      if (path === "/api/en-GLOBAL/vibe/agent/fetch-url-content") {
        const requestId = req.headers.get("x-request-id");
        return Response.json(
          { success: false },
          {
            status: 500,
            headers: {
              [HANDLED_OUTCOME_HEADER]: HANDLED_OUTCOME_EXTERNAL_SERVICE_ERROR,
              ...(requestId && { "x-request-id": requestId }),
            },
          },
        );
      }
      if (path === "/api/en-US/unavailable") {
        return new Response("Service Unavailable", {
          status: 503,
          headers: {
            "Retry-After": "5",
            "Server-Timing": 'vibe-lead;desc="provision"',
            [LEAD_DATABASE_PHASE_HEADER]: "checkout;2178",
          },
        });
      }
      if (path === "/api/en-US/damaged-type") {
        return new Response('{"success":true}', {
          headers: { "content-type": "next-vibe-app:3000" },
        });
      }
      if (path === "/api/en-US/unmatched") {
        return new Response("<h1>Not Found</h1>", {
          status: 404,
          headers: { "content-type": "text/html" },
        });
      }
      if (path === "/api/en-US/missing-resource") {
        return Response.json({ success: false }, { status: 404 });
      }
      if (path === "/src/missing.tsx") {
        return new Response("Not Found", { status: 404 });
      }
      if (path === "/src/rewritten.tsx") {
        return new Response("<h1>Page</h1>", {
          headers: { "content-type": "text/html" },
        });
      }
      if (path === "/src/slow-module.tsx") {
        await Bun.sleep(50);
        return new Response("export default 1", {
          headers: { "content-type": "text/javascript" },
        });
      }
      if (path === "/api/en-US/preflight") {
        return new Response(null, { status: 204 });
      }
      if (path === "/api/en-US/streamed-response") {
        const hop = req.headers.has("x-request-hop");
        return new Response(
          new ReadableStream({
            start(controller): void {
              const encoder = new TextEncoder();
              controller.enqueue(encoder.encode('{"requestHopForwarded":'));
              controller.enqueue(encoder.encode(`${String(hop)}}`));
              controller.close();
            },
          }),
          {
            headers: {
              connection: "close, X-Response-Hop",
              "content-type": "application/json",
              "x-response-hop": "upstream-only",
            },
          },
        );
      }
      if (path === "/api/en-US/cached") {
        return new Response(null, {
          status: 304,
          headers: { etag: '"fixture"' },
        });
      }
      return Response.json(
        {
          proto: req.headers.get("x-forwarded-proto"),
          host: req.headers.get("x-forwarded-host"),
        },
        { headers: { "server-timing": "fixture;dur=1" } },
      );
    },
  });
  nextPort = upstream.port ?? 0;
});

afterAll(() => {
  void upstream.stop(true);
});

async function forwarded(
  headers: Record<string, string>,
): Promise<{ proto: string | null; host: string | null }> {
  const res = await handleHttpProxy(
    new Request("http://127.0.0.1:3000/user/referral", { headers }),
    { nextPort, logger, isShuttingDown: () => false },
  );
  const body: { proto: string | null; host: string | null } = await res.json();
  return body;
}

it("correlates a startup refusal and its retry outcome", async () => {
  const reserved = Bun.serve({
    hostname: "127.0.0.1",
    port: 0,
    fetch: () => new Response("reserved"),
  });
  const port = reserved.port ?? 0;
  await reserved.stop(true);
  let recovering: ReturnType<typeof Bun.serve> | undefined;
  const warn = mock<EndpointLogger["warn"]>((message): void => {
    if (message === "[Proxy] Server not ready, retrying") {
      recovering ??= Bun.serve({
        hostname: "127.0.0.1",
        port,
        fetch: () => new Response("ready"),
      });
    }
  });
  const info = mock<EndpointLogger["info"]>();
  try {
    const response = await handleHttpProxy(
      new Request("http://127.0.0.1:3000/robots.txt"),
      {
        nextPort: port,
        logger: { ...logger, warn, info },
        isShuttingDown: () => false,
      },
    );
    expect(await response.text()).toBe("ready");
    const first = warn.mock.calls[0]?.[1];
    const requestId =
      typeof first === "object" && first !== null && "requestId" in first
        ? first.requestId
        : undefined;
    expect(typeof requestId).toBe("string");
    expect(warn).toHaveBeenCalledWith(
      "[Proxy] Request arrived before the renderer was ready",
      expect.objectContaining({ requestId, path: "/robots.txt" }),
    );
    expect(warn).toHaveBeenCalledWith(
      "[Proxy] Server not ready, retrying",
      expect.objectContaining({ requestId, attempt: 1 }),
    );
    expect(info).toHaveBeenCalledWith(
      "[Proxy] Upstream answered after retry",
      expect.objectContaining({ requestId, status: 200, retries: 1 }),
    );
  } finally {
    await recovering?.stop(true);
  }
});

it("identifies Next asset responses while preserving upstream timing", async () => {
  const response = await handleHttpProxy(
    new Request("http://127.0.0.1:3000/_next/static/chunks/sample.js"),
    { nextPort, logger, isShuttingDown: () => false },
  );
  const timing = response.headers.get("server-timing");
  expect(timing).toContain("fixture;dur=1");
  expect(readProxyTimingHeader(timing)).toBe("upstream-response");
  await response.text();
});

it("correlates framework API failures and preserves the upstream responses", async () => {
  const error = mock<EndpointLogger["error"]>();
  const edgeRequestId = "9ab03112-b995-4f48-9000-1f93eaef91b2";
  const headers = {
    accept: "application/json",
    "x-request-id": "fixture-request-error",
    "x-vibe-edge-request-id": edgeRequestId,
  };
  const responses = await Promise.all(
    ["failing", "unmatched", "missing-resource"].map((path) =>
      handleHttpProxy(
        new Request(`http://127.0.0.1:3000/api/en-US/${path}?token=fixture`, {
          headers,
        }),
        { nextPort, logger: { ...logger, error }, isShuttingDown: () => false },
      ),
    ),
  );
  expect(responses.map((response) => response.status)).toEqual([500, 404, 404]);
  expect(
    await Promise.all(responses.map((response) => response.text())),
  ).toEqual([
    '{"message":"framework failure"}',
    "<h1>Not Found</h1>",
    '{"success":false}',
  ]);
  expect(error).toHaveBeenCalledTimes(2);
  expect(error).toHaveBeenCalledWith(
    "[Proxy] Upstream returned an HTTP failure",
    expect.objectContaining({
      requestId: "fixture-request-error",
      edgeRequestId,
      path: "/api/en-US/failing",
      status: 500,
      transport: "native-fetch",
      requestKind: "api",
      failureKind: "server-status",
      upstreamRequestIdMatched: true,
      upstreamRequestIdPresent: true,
      occurrenceEvidence: expect.objectContaining({
        requestId: "fixture-request-error",
        edgeRequestId,
        status: 500,
        upstreamFailureBoundary: "correlated-upstream-response",
      }),
    }),
  );
  expect(error).toHaveBeenCalledWith(
    "[Proxy] Upstream returned an HTTP failure",
    expect.objectContaining({
      requestId: "fixture-request-error",
      path: "/api/en-US/unmatched",
      status: 404,
      failureKind: "html-api-not-found",
      upstreamRequestIdMatched: false,
      upstreamRequestIdPresent: false,
    }),
  );

  const post = await handleHttpProxy(
    new Request("http://127.0.0.1:3000/api/en-US/failing", {
      method: "POST",
      headers: { ...headers, "x-vibe-edge-request-id": "invalid-edge-id" },
    }),
    { nextPort, logger: { ...logger, error }, isShuttingDown: () => false },
  );
  expect(post.status).toBe(500);
  expect(await post.text()).toBe('{"message":"framework failure"}');
  expect(error).toHaveBeenCalledTimes(3);
  expect(error).toHaveBeenCalledWith(
    "[Proxy] Upstream returned an HTTP failure",
    expect.objectContaining({
      requestId: "fixture-request-error",
      edgeRequestId: null,
      method: "POST",
      transport: "node-http",
      failureKind: "server-status",
      upstreamRequestIdPresent: true,
      occurrenceEvidence: expect.objectContaining({
        method: "POST",
        transport: "node-http",
        edgeRequestId: null,
      }),
      upstreamRequestIdMatched: true,
    }),
  );
});

it("carries a database outage only from a correlated renderer response", async () => {
  const error = mock<EndpointLogger["error"]>();
  const context = { nextPort, logger: { ...logger, error }, isShuttingDown: (): boolean => false };
  for (const suffix of ["", "?unrelated=1"]) {
    const response = await handleHttpProxy(new Request(
      `http://127.0.0.1:3000/api/en-US/database-unavailable${suffix}`,
      { headers: { "x-request-id": "database-outage-fixture" } },
    ), context);
    expect(response.status).toBe(500);
    expect(response.headers.has(HANDLED_OUTCOME_HEADER)).toBe(false);
    expect(await response.json()).toEqual({ success: false });
  }
  expect(error.mock.calls.map(([, detail]) =>
    detail && typeof detail === "object" && DATABASE_UNAVAILABLE in detail
      ? detail[DATABASE_UNAVAILABLE]
      : undefined,
  )).toEqual([true, undefined]);
});

it("correlates missing and rewritten development modules", async () => {
  const error = mock<EndpointLogger["error"]>();
  const context = {
    nextPort,
    logger: { ...logger, error },
    isShuttingDown: (): boolean => false,
  };
  for (const [module, status] of [
    ["missing.tsx", 404],
    ["rewritten.tsx", 200],
  ] as const) {
    const response = await handleHttpProxy(
      new Request(`http://127.0.0.1:3000/src/${module}?t=123`, {
        headers: { "sec-fetch-dest": "script" },
      }),
      context,
    );
    expect(response.status).toBe(status);
    expect(readProxyTimingHeader(response.headers.get("server-timing"))).toBe(
      "upstream-response",
    );
    const requestId = response.headers.get("x-request-id");
    expect(requestId).toBeTruthy();
    expect(error).toHaveBeenCalledWith(
      "[Proxy] Upstream returned an HTTP failure",
      expect.objectContaining({
        requestId,
        path: `/src/${module}`,
        status,
      }),
    );
    await response.text();
  }
});

it("gives development source modules the asset deadline", async () => {
  const response = await handleHttpProxy(
    new Request("http://127.0.0.1:3000/src/slow-module.tsx", {
      headers: { "sec-fetch-dest": "script" },
    }),
    {
      nextPort,
      logger,
      pageRenderTimeoutMs: 10,
      isShuttingDown: () => false,
    },
  );
  expect(response.status).toBe(200);
  expect(await response.text()).toBe("export default 1");
});

it("forwards bodyless upstream responses", async () => {
  const context = { nextPort, logger, isShuttingDown: (): boolean => false };
  const preflight = await handleHttpProxy(
    new Request("http://127.0.0.1:3000/api/en-US/preflight", {
      method: "OPTIONS",
    }),
    context,
  );
  const cached = await handleHttpProxy(
    new Request("http://127.0.0.1:3000/api/en-US/cached"),
    context,
  );
  expect(preflight.status).toBe(204);
  expect(preflight.body).toBeNull();
  expect(cached.status).toBe(304);
  expect(cached.body).toBeNull();
  expect(cached.headers.get("etag")).toBe('"fixture"');
});

it("separates request and response framing and correlates streamed API responses", async () => {
  const requestId = "4b0c1d7e-8f1a-4c2b-9d3e-5f6a7b8c9d0e";
  const response = await handleHttpProxy(
    new Request("http://127.0.0.1:3000/api/en-US/streamed-response", {
      headers: {
        connection: "keep-alive, X-Request-Hop",
        "x-request-hop": "downstream-only",
        "x-request-id": requestId,
      },
    }),
    { nextPort, logger, isShuttingDown: () => false },
  );
  expect(await response.json()).toEqual({ requestHopForwarded: false });
  expect(response.headers.has("connection")).toBe(false);
  expect(response.headers.has("transfer-encoding")).toBe(false);
  expect(response.headers.has("x-response-hop")).toBe(false);
  expect(response.headers.get("x-request-id")).toBe(requestId);
  expect(readProxyTimingHeader(response.headers.get("server-timing"))).toBe(
    "upstream-response",
  );
});

it("records a serving upstream's retry interval on a 503", async () => {
  const error = mock<EndpointLogger["error"]>();
  const context = {
    nextPort,
    logger: { ...logger, error },
    isShuttingDown: (): boolean => false,
  };
  const warm = await handleHttpProxy(
    new Request("http://127.0.0.1:3000/robots.txt"),
    context,
  );
  await warm.text();
  const response = await handleHttpProxy(
    new Request("http://127.0.0.1:3000/api/en-US/unavailable"),
    context,
  );
  expect(response.status).toBe(503);
  expect(response.headers.get("retry-after")).toBe("5");
  expect(response.headers.has(LEAD_DATABASE_PHASE_HEADER)).toBe(false);
  expect(await response.text()).toBe("Service Unavailable");
  expect(error).toHaveBeenCalledWith(
    "[Proxy] Upstream returned an HTTP failure",
    expect.objectContaining({
      status: 503,
      retryAfterSeconds: 5,
      leadFailurePhase: "provision",
      leadDatabasePhase: "checkout",
      leadRendererStallMs: 2178,
      upstreamFailureBoundary: "lead-middleware",
      previousUpstreamResponseAgeMs: expect.any(Number),
    }),
  );
});

// Prod 2026-12-08 (ZkPp7r, 88 rows): every /v1 503 during the NanoGPT
// spend-cap hold was also a proxy error row.
it("counts a /v1 503 the app marked as a provider account hold", async () => {
  const error = mock<EndpointLogger["error"]>();
  const info = mock<EndpointLogger["info"]>();
  const response = await handleHttpProxy(
    new Request("http://127.0.0.1:3000/api/en-GLOBAL/v1/chat/completions", {
      method: "POST",
      body: "{}",
    }),
    {
      nextPort,
      logger: { ...logger, error, info },
      isShuttingDown: (): boolean => false,
    },
  );
  expect(response.status).toBe(503);
  expect(response.headers.get("retry-after")).toBe("14536");
  expect(response.headers.has(HANDLED_OUTCOME_HEADER)).toBe(false);
  expect(response.headers.get("x-ha-readiness")).toBe(
    PROVIDER_ACCOUNT_HOLD_READINESS,
  );
  await response.text();
  expect(error).not.toHaveBeenCalled();
  expect(info).toHaveBeenCalledWith(
    OperationalOutcome.PROVIDER_ACCOUNT_HOLD_REFUSAL,
    expect.objectContaining({ source: "proxy", status: 503 }),
  );
});

it("counts an API 500 the app typed as an external-service failure", async () => {
  // Prod 2026-12-11 08:23 (7135458c): fetch-url-content answered 500 after
  // both scraper lanes failed; "Fetch URL error" and the "API Error" warning
  // already held the event, the proxy row was a third copy.
  const error = mock<EndpointLogger["error"]>();
  const info = mock<EndpointLogger["info"]>();
  const response = await handleHttpProxy(
    new Request(
      "http://127.0.0.1:3000/api/en-GLOBAL/vibe/agent/fetch-url-content?url=x",
    ),
    {
      nextPort,
      logger: { ...logger, error, info },
      isShuttingDown: (): boolean => false,
    },
  );
  expect(response.status).toBe(500);
  expect(response.headers.has(HANDLED_OUTCOME_HEADER)).toBe(false);
  expect(response.headers.get("x-ha-readiness")).toBe(
    EXTERNAL_SERVICE_ERROR_READINESS,
  );
  await response.text();
  expect(error).not.toHaveBeenCalled();
  expect(info).toHaveBeenCalledWith(
    OperationalOutcome.EXTERNAL_SERVICE_FAILURE_RELAYED,
    expect.objectContaining({ source: "proxy", status: 500 }),
  );
});

it("counts a /v1 502 external-service error and marks X-Ha-Readiness for the edge", async () => {
  const error = mock<EndpointLogger["error"]>();
  const info = mock<EndpointLogger["info"]>();
  const response = await handleHttpProxy(
    new Request("http://127.0.0.1:3000/api/en-GLOBAL/v1/images/edits", {
      method: "POST",
      body: "{}",
    }),
    {
      nextPort,
      logger: { ...logger, error, info },
      isShuttingDown: (): boolean => false,
    },
  );
  expect(response.status).toBe(502);
  expect(response.headers.has(HANDLED_OUTCOME_HEADER)).toBe(false);
  expect(response.headers.get("x-ha-readiness")).toBe(
    EXTERNAL_SERVICE_ERROR_READINESS,
  );
  await response.text();
  expect(error).not.toHaveBeenCalled();
  expect(info).toHaveBeenCalledWith(
    OperationalOutcome.EXTERNAL_SERVICE_FAILURE_RELAYED,
    expect.objectContaining({ source: "proxy", status: 502 }),
  );
});

it("identifies and logs a synthetic 503 with the client request id", async () => {
  const socket = Bun.serve({ port: 0, fetch: () => new Response("fixture") });
  const port = socket.port ?? 0;
  await socket.stop(true);
  const warn = mock<EndpointLogger["warn"]>();
  const response = await handleHttpProxy(
    new Request("http://127.0.0.1:3000/api/en-US/sample", {
      method: "POST",
      headers: { "x-request-id": "fixture-request-503" },
    }),
    {
      nextPort: port,
      logger: { ...logger, warn },
      isShuttingDown: () => false,
    },
  );
  expect(response.status).toBe(503);
  expect(readProxyTimingHeader(response.headers.get("server-timing"))).toBe(
    "upstream-unavailable",
  );
  expect(warn).toHaveBeenCalledWith(
    "[Proxy] Upstream unavailable for a non-retriable request",
    expect.objectContaining({ requestId: "fixture-request-503" }),
  );
});

describe("http proxy forwarded headers", () => {
  it("keeps the TLS edge's proto and host", async () => {
    expect(
      await forwarded({
        host: "unbottled.ai",
        "x-forwarded-proto": "https",
        "x-forwarded-host": "unbottled.ai",
      }),
    ).toEqual({ proto: "https", host: "unbottled.ai" });
  });

  it("falls back to its own scheme and Host header without an edge", async () => {
    expect(await forwarded({ host: "localhost:3000" })).toEqual({
      proto: "http",
      host: "localhost:3000",
    });
  });
});

it("frames a buffered request using its byte count and forwards a request id", async () => {
  const body = JSON.stringify({ text: "ą".repeat(1024) });
  const response = await handleHttpProxy(
    new Request("http://127.0.0.1:3000/api/en-US/upload", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "transfer-encoding": "chunked",
      },
      body,
    }),
    { nextPort, logger, isShuttingDown: () => false },
  );
  const length = Buffer.byteLength(body);
  expect(await response.json()).toEqual({
    length: String(length),
    bytes: length,
    requestId: expect.stringMatching(/^[a-zA-Z0-9_-]{8,64}$/),
  });
});

it("retains a POST redirect status and location class for an opaque browser response", async () => {
  const requestId = crypto.randomUUID();
  const response = await handleHttpProxy(
    new Request("http://127.0.0.1:3000/api/en-US/redirect-write", {
      method: "POST",
      headers: { "content-type": "application/json", "x-request-id": requestId },
      body: "{}",
    }),
    { nextPort, logger, isShuttingDown: () => false },
  );
  expect(response.status).toBe(307);
  expect(await readRequestReceipt(requestId, undefined, "upstream-api-redirect")).toMatchObject({
    outcome: "upstream-api-redirect",
    responseStatus: 307,
    redirectTarget: "same-origin-other",
  });
});

it("gives readiness a turn while copying an already buffered upload", async () => {
  const chunk = new Uint8Array(512 * 1024);
  const chunkCount = 18;
  let pulled = 0;
  let pulledAtOtherTurn = 0;
  const body = new ReadableStream<Uint8Array>({
    pull(controller) {
      if (pulled === 0) {
        setImmediate(() => {
          pulledAtOtherTurn = pulled;
        });
      }
      controller.enqueue(chunk);
      pulled++;
      if (pulled === chunkCount) {
        controller.close();
      }
    },
  });
  const length = chunk.byteLength * chunkCount;
  const response = await handleHttpProxy(
    new Request("http://127.0.0.1:3000/api/en-US/upload", {
      method: "POST",
      headers: { "content-length": String(length) },
      body,
    }),
    { nextPort, logger, isShuttingDown: () => false },
  );
  expect(pulledAtOtherTurn).toBeGreaterThan(0);
  expect(pulledAtOtherTurn).toBeLessThan(chunkCount);
  expect(await response.json()).toMatchObject({
    length: String(length),
    bytes: length,
  });
});

it("names the largest buffered request body in the recent-request summary", async () => {
  const body = JSON.stringify({ text: "x".repeat(1_500_000) });
  const response = await handleHttpProxy(
    new Request("http://127.0.0.1:3000/api/en-US/upload", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body,
    }),
    { nextPort, logger, isShuttingDown: () => false },
  );
  expect(await response.json()).toMatchObject({ bytes: body.length });
  expect(summarizeRecentRequests()).toMatch(
    /largest buffered request body: POST \/api\/en-US\/upload 1\.4MB read in \d+ms/,
  );
});

it("keeps credential-bearing path segments out of the recent-request summary", async () => {
  const url = "http://127.0.0.1:3000/en-US/verify-email/test-token";
  const response = await handleHttpProxy(new Request(url), {
    nextPort,
    logger,
    isShuttingDown: () => false,
  });
  await response.text();

  const summary = summarizeRecentRequests();
  expect(summary).toContain("GET /en-US/verify-email/:token");
  expect(summary).not.toContain("test-token");
});

it("counts a request body still uploading until it completes or the client leaves", async () => {
  const { bodyUploadCount } = await import("../../platforms/web/body-uploads");
  const before = bodyUploadCount();
  const upload = (
    signal?: AbortSignal,
  ): {
    controller: ReadableStreamDefaultController<Uint8Array>;
    done: Promise<Response>;
  } => {
    let controller!: ReadableStreamDefaultController<Uint8Array>;
    const body = new ReadableStream<Uint8Array>({
      start(c): void {
        controller = c;
      },
    });
    const done = handleHttpProxy(
      new Request("http://127.0.0.1:3000/api/en-US/upload", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body,
        signal,
      }),
      { nextPort, logger, isShuttingDown: () => false },
    );
    return { controller, done };
  };
  const started = Date.now();
  const finishing = upload();
  finishing.controller.enqueue(new TextEncoder().encode('{"a":'));
  await new Promise((resolve) => setTimeout(resolve, 100));
  expect(bodyUploadCount()).toBe(before + 1);
  expect(summarizeNativeBodyReads(started, Date.now())).toContain(
    "pending request body read (5 bytes)",
  );
  finishing.controller.enqueue(new TextEncoder().encode("1}"));
  finishing.controller.close();
  await finishing.done;
  expect(bodyUploadCount()).toBe(before);
  expect(summarizeNativeBodyReads(started, Date.now())).toContain(
    "request body read (7 bytes)",
  );

  const abort = new AbortController();
  const leaving = upload(abort.signal);
  leaving.controller.enqueue(new TextEncoder().encode('{"a":'));
  await new Promise((resolve) => setTimeout(resolve, 100));
  expect(bodyUploadCount()).toBe(before + 1);
  // Bun errors the request body stream when the client goes away.
  abort.abort();
  leaving.controller.error(new Error("client left"));
  await leaving.done.catch(() => undefined);
  expect(bodyUploadCount()).toBe(before);
});

it("closes an upload that stops arriving, but not a slow one", async () => {
  const { bodyUploadCount } = await import("../../platforms/web/body-uploads");
  const before = bodyUploadCount();
  const warn = mock<EndpointLogger["warn"]>();
  const proxy = Bun.serve({
    port: 0,
    fetch: (req, server) =>
      handleHttpProxy(req, {
        nextPort,
        logger: { ...logger, warn },
        isShuttingDown: () => false,
        suspendIdleTimeout: () => {
          server.timeout(req, 0);
          return (): void => server.timeout(req, 255);
        },
        uploadSilenceMs: 400,
      }),
  });
  const send = (
    pieces: string[],
    finish: boolean,
    requestId?: string,
  ): Promise<number | undefined> =>
    new Promise((resolve, reject) => {
      const request = requestHttp(
        {
          port: proxy.port,
          path: "/api/en-US/upload",
          method: "POST",
          headers: {
            "content-type": "application/json",
            "content-length": "20",
            ...(requestId && {
              "x-request-id": requestId,
              "x-vibe-edge-request-id": requestId,
            }),
          },
        },
        (response) => {
          response.resume();
          resolve(response.statusCode);
          request.destroy();
        },
      );
      request.on("error", reject);
      void (async (): Promise<void> => {
        for (const piece of pieces) {
          request.write(piece);
          await new Promise((done) => setTimeout(done, 150));
        }
        if (finish) {
          request.end();
        }
      })();
    });
  try {
    // 750 ms in total, never 400 ms without a byte.
    expect(await send(["aaaa", "aaaa", "aaaa", "aaaa", "aaaa"], true)).toBe(
      200,
    );
    expect(warn).not.toHaveBeenCalled();
    // The browser resent this one elsewhere and got its answer there.
    const resent = crypto.randomUUID();
    await recordRequestReceipt(
      resent,
      {
        outcome: "api-handler-returned",
        responseStatus: 200,
        receivedBytes: null,
        contentLength: null,
        elapsedMs: 1,
        at: Date.now(),
      },
      undefined,
      "handler",
    );
    expect(await send(["aaaa"], false, resent)).toBe(408);
    expect(bodyUploadCount()).toBe(before);
    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn.mock.calls[0]?.[1]).toMatchObject({
      otherCopyStatus: 200,
      ingressRequestId: resent,
    });
  } finally {
    await proxy.stop(true);
  }
});

it("suspends the listener idle timer only while a request body is read", async () => {
  const events: string[] = [];
  const suspendIdleTimeout = (): (() => void) => {
    events.push("suspend");
    return (): void => {
      events.push("resume");
    };
  };
  const body = JSON.stringify({ text: "x".repeat(2048) });
  const response = await handleHttpProxy(
    new Request("http://127.0.0.1:3000/api/en-US/upload", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body,
    }),
    { nextPort, logger, isShuttingDown: () => false, suspendIdleTimeout },
  );
  expect(await response.json()).toMatchObject({ bytes: body.length });
  expect(events).toEqual(["suspend", "resume"]);

  // A failed read restores the timer too.
  events.length = 0;
  const failing = new ReadableStream<Uint8Array>({
    pull(controller): void {
      controller.error(new Error("Fixture upload interrupted"));
    },
  });
  const failed = await handleHttpProxy(
    new Request("http://127.0.0.1:3000/api/en-US/upload", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: failing,
    }),
    {
      nextPort,
      logger: { ...logger, error: mock<EndpointLogger["error"]>() },
      isShuttingDown: () => false,
      suspendIdleTimeout,
    },
  );
  expect(failed.status).toBe(400);
  expect(events).toEqual(["suspend", "resume"]);

  // Reads carry no body: the timer is never touched.
  events.length = 0;
  await handleHttpProxy(
    new Request("http://127.0.0.1:3000/api/en-US/upload", { method: "GET" }),
    { nextPort, logger, isShuttingDown: () => false, suspendIdleTimeout },
  );
  expect(events).toEqual([]);
});

it("keeps every no-deadline write (v1 inference, image, video, music generation) open for a silent provider without replaying the POST", async () => {
  const nativeFetch = spyOn(globalThis, "fetch");
  const requests: string[] = [];
  const renderer = Bun.serve({
    port: 0,
    async fetch(request) {
      const path = new URL(request.url).pathname;
      const body = await request.text();
      requests.push(path);
      await Bun.sleep(6200);
      return new Response(body);
    },
  });
  const proxy = Bun.serve({
    port: 0,
    idleTimeout: 1,
    fetch(request, server) {
      return handleHttpProxy(request, {
        nextPort: renderer.port ?? 0,
        logger,
        isShuttingDown: () => false,
        suspendIdleTimeout: () => {
          server.timeout(request, 0);
          return (): void => {
            server.timeout(request, 1);
          };
        },
      });
    },
  });
  const paths = [
    "/api/en-GLOBAL/v1/chat/completions",
    "/api/de-DE/v1/messages",
    "/api/en-US/v1/responses",
    // A vendor job polled for minutes answers late, never cut at the idle limit.
    "/api/en-GLOBAL/vibe/agent/image-generation",
    // Every write whose definition sets timeoutMs: 0 gets the same treatment
    // (prod y-3M2i80RWF95Idu 12-19: video generation cut at 253 s with a 503).
    "/api/en-GLOBAL/vibe/agent/video-generation",
    "/api/de-DE/vibe/agent/music-generation",
  ];
  const body = JSON.stringify({ fixture: "single POST" });
  const send = (path: string): Promise<string> =>
    new Promise((resolve, reject) => {
      const request = requestHttp(
        new URL(path, proxy.url),
        {
          method: "POST",
          headers: {
            "content-type": "application/json",
            "content-length": Buffer.byteLength(body),
          },
        },
        (response) => {
          response.setEncoding("utf8");
          let output = "";
          response.on("data", (chunk: string) => {
            output += chunk;
          });
          response.once("end", () => resolve(output));
          response.once("error", reject);
        },
      );
      request.once("error", reject);
      request.end(body);
    });

  try {
    const replies = await Promise.allSettled([
      ...paths.map(send),
      send("/api/en-US/upload"),
    ]);
    expect(replies.slice(0, paths.length)).toEqual(
      paths.map(() => ({ status: "fulfilled", value: body })),
    );
    expect(replies[paths.length]?.status).toBe("rejected");
    expect(requests.toSorted()).toEqual([...paths, "/api/en-US/upload"].sort());
    for (const path of paths) {
      expect(nativeFetch).toHaveBeenCalledWith(
        `http://127.0.0.1:${renderer.port}${path}`,
        expect.objectContaining({ method: "POST", timeout: false }),
      );
    }
    expect(nativeFetch).toHaveBeenCalledWith(
      `http://127.0.0.1:${renderer.port}/api/en-US/upload`,
      expect.objectContaining({ method: "POST", timeout: false }),
    );
  } finally {
    nativeFetch.mockRestore();
    await proxy.stop(true);
    await renderer.stop(true);
  }
}, 120_000);

it("disables Bun's native fetch idle timeout on GET downloads so slow streams are not cut mid-body", async () => {
  const nativeFetch = spyOn(globalThis, "fetch");
  const renderer = Bun.serve({
    port: 0,
    fetch() {
      return new Response("video-bytes", {
        status: 200,
        headers: { "content-type": "video/mp4" },
      });
    },
  });
  try {
    const response = await handleHttpProxy(
      new Request(
        "http://127.0.0.1:3000/api/en-GLOBAL/vibe/agent/chat/threads/files/thread-1/clip.mp4?download=clip.mp4",
        { method: "GET" },
      ),
      {
        nextPort: renderer.port ?? 0,
        logger,
        isShuttingDown: () => false,
      },
    );
    expect(response.status).toBe(200);
    expect(await response.text()).toBe("video-bytes");
    expect(nativeFetch).toHaveBeenCalledWith(
      `http://127.0.0.1:${renderer.port}/api/en-GLOBAL/vibe/agent/chat/threads/files/thread-1/clip.mp4?download=clip.mp4`,
      expect.objectContaining({ method: "GET", timeout: false }),
    );
  } finally {
    nativeFetch.mockRestore();
    await renderer.stop(true);
  }
});

it("reports truncated buffered requests before opening the upstream connection", async () => {
  const requestId = crypto.randomUUID();
  const error = mock<EndpointLogger["error"]>();
  const response = await handleHttpProxy(
    new Request("http://127.0.0.1:3000/api/en-US/upload", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "content-length": "12",
        "x-request-id": requestId,
      },
      body: "{}",
    }),
    { nextPort, logger: { ...logger, error }, isShuttingDown: () => false },
  );
  expect(response.status).toBe(400);
  expect(await readRequestReceipt(requestId)).toMatchObject({
    outcome: "request-body-read-failed",
    receivedBytes: 2,
    contentLength: 12,
    upload: {
      failure: "length-mismatch",
      firstChunkAfterMs: expect.any(Number),
      lastChunkBeforeFailureMs: expect.any(Number),
    },
  });
  expect(response.headers.get("x-request-id")).toBe(requestId);
  expect(readProxyTimingHeader(response.headers.get("server-timing"))).toBe(
    "request-body-read-failed",
  );
  expect(error).toHaveBeenCalledWith(
    "[Proxy] Request body length differs from Content-Length",
    expect.objectContaining({
      requestId,
      advertisedLength: "12",
      receivedBytes: 2,
    }),
  );
});

it.each([false, true])(
  "correlates a failed request body read before upstream dispatch (aborted=%s)",
  async (clientDisconnected) => {
    const requestId = crypto.randomUUID();
    const edgeRequestId = crypto.randomUUID();
    const error = mock<EndpointLogger["error"]>();
    const info = mock<EndpointLogger["info"]>();
    const firstChunk = new TextEncoder().encode("{");
    let sentChunk = false;
    const abort = new AbortController();
    const body = new ReadableStream<Uint8Array>(
      {
        pull(controller): void {
          if (!sentChunk) {
            sentChunk = true;
            controller.enqueue(firstChunk);
            return;
          }
          if (clientDisconnected) {
            abort.abort();
          }
          controller.error(
            Object.assign(new Error("Fixture upload interrupted"), {
              code: "ECONNRESET",
            }),
          );
        },
      },
      { highWaterMark: 0 },
    );
    const response = await handleHttpProxy(
      new Request("http://127.0.0.1:3000/api/en-US/upload", {
        method: "POST",
        signal: abort.signal,
        headers: {
          "content-type": "application/json",
          "x-request-id": requestId,
          "x-vibe-edge-request-id": edgeRequestId,
        },
        body,
      }),
      {
        nextPort,
        logger: { ...logger, error, info },
        isShuttingDown: () => false,
      },
    );
    expect(response.status).toBe(clientDisconnected ? 499 : 400);
    expect(await readRequestReceipt(requestId)).toMatchObject({
      outcome: clientDisconnected
        ? "client-left-during-upload"
        : "request-body-read-failed",
      ingressRequestId: edgeRequestId,
      receivedBytes: firstChunk.byteLength,
      contentLength: null,
      upload: {
        failure: "stream-error",
        streamFailure: "connection-reset",
        firstChunkAfterMs: expect.any(Number),
        lastChunkBeforeFailureMs: expect.any(Number),
      },
    });
    expect(await response.text()).toBe(
      clientDisconnected ? "" : "Request body read failed",
    );
    expect(response.headers.get("x-request-id")).toBe(requestId);
    expect(readProxyTimingHeader(response.headers.get("server-timing"))).toBe(
      "request-body-read-failed",
    );
    const expectedMetadata = expect.objectContaining({
      requestId,
      clientDisconnected,
      refusalDetail: {
        receivedBytes: firstChunk.byteLength,
        firstChunkAfterMs: expect.any(Number),
        lastChunkBeforeFailureMs: expect.any(Number),
      },
    });
    if (clientDisconnected) {
      expect(info).toHaveBeenCalledWith(
        OperationalOutcome.PROXY_CLIENT_DISCONNECTED_BODY,
        expectedMetadata,
      );
      expect(error).not.toHaveBeenCalled();
    } else {
      expect(error).toHaveBeenCalledWith(
        "[Proxy] Failed to read request body",
        expectedMetadata,
      );
      expect(info).not.toHaveBeenCalledWith(
        OperationalOutcome.PROXY_CLIENT_DISCONNECTED_BODY,
        expect.anything(),
      );
    }
  },
);

it("rejects a write before dispatch when the HA database path is down", async () => {
  const response = await handleHttpProxy(
    new Request("http://localhost/checkout", {
      method: "POST",
      body: "fixture",
      headers: { "x-request-id": "fixture-db-admission" },
    }),
    {
      nextPort: 0,
      logger,
      isShuttingDown: () => false,
      databaseReadiness: () => Promise.resolve(AbortSignal.abort()),
    },
  );
  expect(response.status).toBe(503);
  expect(response.headers.get("retry-after")).toBe("1");
  expect(response.headers.get("x-ha-readiness")).toBe("v1-db-unavailable");
  expect(response.headers.get("x-request-id")).toBe("fixture-db-admission");
  expect(readProxyTimingHeader(response.headers.get("server-timing"))).toBe(
    "database-unavailable",
  );
});

it("releases a read waiting for headers when HA database readiness fails", async () => {
  const db = new AbortController();
  const slow = Bun.serve({
    hostname: "127.0.0.1",
    port: 0,
    fetch: async () => {
      db.abort();
      await Bun.sleep(100);
      return new Response("too late");
    },
  });
  try {
    const response = await handleHttpProxy(
      new Request("http://localhost/en-US/story", {
        headers: { "x-request-id": "fixture-inflight-db-loss" },
      }),
      {
        nextPort: slow.port ?? 0,
        logger,
        isShuttingDown: () => false,
        databaseReadiness: () => Promise.resolve(db.signal),
      },
    );
    expect(response.status).toBe(503);
    expect(response.headers.get("x-request-id")).toBe(
      "fixture-inflight-db-loss",
    );
    expect(readProxyTimingHeader(response.headers.get("server-timing"))).toBe(
      "database-unavailable",
    );
    expect(await response.text()).toBe("Database unavailable");
  } finally {
    await slow.stop(true);
  }
});

it("closes the upstream socket when a client abandons a read before headers", async () => {
  const received = Promise.withResolvers<void>();
  const closed = Promise.withResolvers<void>();
  const server = createServer((socket) => {
    socket.once("data", () => received.resolve());
    socket.once("close", () => closed.resolve());
  });
  await new Promise<void>((resolve) => {
    server.listen(0, "127.0.0.1", resolve);
  });
  const address = server.address();
  const client = new AbortController();
  const error = mock<EndpointLogger["error"]>();
  const info = mock<EndpointLogger["info"]>();
  try {
    const pending = handleHttpProxy(
      new Request("http://localhost/en-US/tools", {
        signal: client.signal,
        headers: { "x-request-id": "fixture-abandoned-read" },
      }),
      {
        nextPort: address && typeof address !== "string" ? address.port : 0,
        databaseReadiness: () => Promise.resolve(new AbortController().signal),
        logger: { ...logger, error, info },
        isShuttingDown: () => false,
      },
    );
    await received.promise;
    client.abort();
    const response = await pending;
    expect(response.status).toBe(499);
    await closed.promise;
    expect(summarizeInFlightRequests()).not.toContain("GET /en-US/tools");
    expect(error).not.toHaveBeenCalled();
    expect(info).toHaveBeenCalledWith(
      "[Proxy] Client closed before response headers",
      expect.objectContaining({ requestId: "fixture-abandoned-read" }),
    );
  } finally {
    server.close();
  }
});

it("returns 504 for page headers and gives assets, traffic streams, and writes more time", async () => {
  const pageReceived = Promise.withResolvers<void>();
  const slow = Bun.serve({
    hostname: "127.0.0.1",
    port: 0,
    fetch: async (req) => {
      if (new URL(req.url).pathname.endsWith("/fixture-token")) {
        pageReceived.resolve();
      }
      await Bun.sleep(1200);
      return new Response("upstream");
    },
  });
  const error = mock<EndpointLogger["error"]>();
  const ctx = {
    nextPort: slow.port ?? 0,
    // Long enough that a busy machine sends the page before its time is up.
    pageRenderTimeoutMs: 600,
    databaseReadiness: (): Promise<AbortSignal> =>
      Promise.resolve(new AbortController().signal),
    logger: { ...logger, error },
    isShuttingDown: (): boolean => false,
  };
  try {
    const page = handleHttpProxy(
      new Request(
        "http://localhost/en-US/user/reset-password/fixture-token?secret=fixture",
      ),
      ctx,
    );
    const head = handleHttpProxy(
      new Request("http://localhost/de-DE", { method: "HEAD" }),
      ctx,
    );
    const bypasses = [
      new Request("http://localhost/api/en-US/slow"),
      new Request("http://localhost/_next/static/slow"),
      new Request("http://localhost/media/slow"),
      new Request("http://localhost/en-US/slow.webm"),
      new Request("http://localhost/uploads/slow"),
      new Request("http://localhost/en-US/streaming/slow"),
      new Request("http://localhost/ws"),
      new Request("http://localhost/en-US/events", {
        headers: { accept: "text/event-stream" },
      }),
      new Request("http://localhost/en-US/slow", {
        method: "POST",
        body: "upload",
      }),
    ].map((request) => handleHttpProxy(request, ctx));

    await Promise.race([pageReceived.promise, page]);
    expect(summarizeInFlightRequests()).toContain(
      "GET /en-US/user/reset-password/:token",
    );
    expect(summarizeInFlightRequests()).not.toContain("fixture-token");
    const response = await page;
    expect(response.status).toBe(504);
    expect(readProxyTimingHeader(response.headers.get("server-timing"))).toBe(
      "upstream-timeout",
    );
    expect(await response.text()).toBe("Gateway Timeout");
    const headResponse = await head;
    expect(headResponse.status).toBe(504);
    expect(headResponse.body).toBeNull();
    const preserved = await Promise.all(bypasses);
    expect(preserved.map((res) => res.status)).toEqual(bypasses.map(() => 200));
    expect(await Promise.all(preserved.map((res) => res.text()))).toEqual(
      bypasses.map(() => "upstream"),
    );
    expect(error).toHaveBeenCalledTimes(2);
    expect(error).toHaveBeenCalledWith(
      "[Proxy] Upstream request timed out",
      expect.objectContaining({
        path: "/en-US/user/reset-password/:token",
        phase: "response-headers",
        transport: "native-fetch",
        pageRenderBudgetMs: ctx.pageRenderTimeoutMs,
        coldDevRender: false,
        clientAborted: false,
        targetPort: ctx.nextPort,
      }),
    );
    expect(summarizeInFlightRequests()).not.toContain(
      "/en-US/user/reset-password/",
    );
  } finally {
    await slow.stop(true);
  }
});

it("extends the page deadline only while dev SSR is priming", async () => {
  const timer = spyOn(globalThis, "setTimeout");
  let priming = true;
  const ctx = {
    nextPort,
    logger,
    isDevSsrPriming: (): boolean => priming,
    isShuttingDown: (): boolean => false,
  };
  const render = (): Promise<Response> =>
    handleHttpProxy(
      new Request("http://localhost/en-US/threads/private/new"),
      ctx,
    );
  // The time left until the deadline: a few ms have passed on a busy machine.
  const deadlines = (): number[] =>
    timer.mock.calls.flatMap(([, delay]) =>
      delay !== undefined && delay > 25_000
        ? [Math.ceil(delay / 5_000) * 5_000]
        : [],
    );
  try {
    const cold = await render();
    expect(cold.status).toBe(200);
    await cold.text();
    expect(deadlines()).toContain(60_000);

    timer.mockClear();
    priming = false;
    const warm = await render();
    expect(warm.status).toBe(200);
    await warm.text();
    expect(deadlines()).toContain(30_000);
    expect(deadlines()).not.toContain(60_000);
  } finally {
    timer.mockRestore();
  }
});

it("counts reconnect backoff against the page deadline", async () => {
  const reserved = Bun.serve({ port: 0, fetch: () => new Response("fixture") });
  const port = reserved.port ?? 0;
  await reserved.stop(true);
  const response = await handleHttpProxy(
    new Request("http://localhost/en-US"),
    {
      nextPort: port,
      pageRenderTimeoutMs: 100,
      logger,
      isShuttingDown: () => false,
    },
  );
  expect(response.status).toBe(504);
});

it("lets an open page response continue streaming past the header deadline", async () => {
  const encoder = new TextEncoder();
  const streaming = Bun.serve({
    hostname: "127.0.0.1",
    port: 0,
    fetch: () =>
      new Response(
        new ReadableStream({
          async start(controller): Promise<void> {
            controller.enqueue(encoder.encode("first "));
            await Bun.sleep(1_700);
            controller.enqueue(encoder.encode("last"));
            controller.close();
          },
        }),
      ),
  });
  try {
    const startedAt = Date.now();
    const response = await handleHttpProxy(
      new Request("http://localhost/en-US/story?probe=fixture-private"),
      {
        nextPort: streaming.port ?? 0,
        pageRenderTimeoutMs: 1_500,
        logger,
        isShuttingDown: () => false,
      },
    );
    expect(response.status).toBe(200);
    expect(summarizeInFlightRequests()).toContain("GET /en-US/story");
    expect(await response.text()).toBe("first last");
    const windowEnd = Date.now();
    const bodyReads = summarizeNativeBodyReads(startedAt, windowEnd);
    expect(bodyReads).toMatch(/GET \/en-US\/story \d+ms read \(4 bytes\)/);
    expect(bodyReads).toMatch(/chunk at byte 6, \d+ms overlap/);
    expect(bodyReads).not.toContain("fixture-private");
    expect(
      summarizeNativeBodyReads(windowEnd + 1, windowEnd + 5),
    ).toBeUndefined();
  } finally {
    await streaming.stop(true);
  }
});

it("keeps short pending body reads that overlap the stall sample", async () => {
  const finish = Promise.withResolvers<void>();
  const encoder = new TextEncoder();
  const streaming = Bun.serve({
    hostname: "127.0.0.1",
    port: 0,
    fetch: () =>
      new Response(
        new ReadableStream({
          async start(controller): Promise<void> {
            controller.enqueue(encoder.encode("first "));
            await finish.promise;
            controller.enqueue(encoder.encode("last"));
            controller.close();
          },
        }),
      ),
  });
  try {
    const startedAt = Date.now();
    const response = await handleHttpProxy(
      new Request("http://localhost/en-US/story?probe=fixture-private"),
      {
        nextPort: streaming.port ?? 0,
        logger,
        isShuttingDown: () => false,
      },
    );
    const reading = response.text();
    await new Promise<void>((resolve) => setImmediate(resolve));
    // Keep the response open and derive the active read's start from the
    // same report queried with a later window end.
    const laterEnd = Date.now() + 1_000;
    const pending = /GET \/en-US\/story (\d+)ms pending read/.exec(
      summarizeNativeBodyReads(startedAt, laterEnd) ?? "",
    );
    const sampleEnd = laterEnd - Number(pending?.[1]) + 10;
    const sample = summarizeNativeBodyReads(sampleEnd - 5, sampleEnd);
    finish.resolve();
    expect(await reading).toBe("first last");
    expect(pending).not.toBeNull();
    expect(sample).toContain(
      "GET /en-US/story 10ms pending read at byte 6, 5ms overlap",
    );
    expect(sample).toMatch(/read started \d+ms after headers/);
    expect(sample).not.toContain("fixture-private");
  } finally {
    finish.resolve();
    await streaming.stop(true);
  }
});

it.each([
  { method: "GET", viaEdge: true },
  { method: "GET", viaEdge: false },
  { method: "POST", viaEdge: true },
])(
  "records an incomplete upstream response ($method, via edge=$viaEdge)",
  async ({ method, viaEdge }) => {
    const requestId = crypto.randomUUID();
    const edgeRequestId = viaEdge ? crypto.randomUUID() : null;
    const upstreamSocket = Promise.withResolvers<Socket>();
    const server = createServer((socket) => {
      upstreamSocket.resolve(socket);
      socket.once("data", () => {
        socket.write(
          "HTTP/1.1 200 OK\r\nContent-Length: 9\r\nConnection: close\r\n\r\nstart",
        );
      });
    });
    await new Promise<void>((resolve) => {
      server.listen(0, "127.0.0.1", resolve);
    });
    const address = server.address();
    const error = mock<EndpointLogger["error"]>();
    try {
      const response = await handleHttpProxy(
        new Request("http://localhost/api/en-US/partial-response", {
          method,
          headers: {
            "x-request-id": requestId,
            ...(edgeRequestId
              ? { "x-vibe-edge-request-id": edgeRequestId }
              : {}),
          },
        }),
        {
          nextPort: address && typeof address !== "string" ? address.port : 0,
          logger: { ...logger, error },
          isShuttingDown: () => false,
        },
      );
      expect(response.status).toBe(200);
      (await upstreamSocket.promise).end();
      await expect(response.text()).rejects.toThrow();
      expect(error).toHaveBeenCalledTimes(1);
      expect(error).toHaveBeenCalledWith(
        "[Proxy] Upstream response failed mid-body",
        expect.objectContaining({
          requestId,
          edgeRequestId,
          status: 200,
        }),
      );
      expect(
        await readRequestReceipt(edgeRequestId ?? requestId),
      ).toMatchObject({
        outcome: "upstream-response-interrupted",
        responseStatus: 200,
        appCompleted: null,
      });
      expect(await readRequestReceipt(requestId)).toMatchObject({
        outcome: "upstream-response-interrupted",
        responseStatus: 200,
        ...(edgeRequestId && { ingressRequestId: edgeRequestId }),
      });
    } finally {
      server.close();
    }
  },
);

it("records a native response read aborted by the caller without reporting a renderer failure", async () => {
  const requestId = crypto.randomUUID();
  const abort = new AbortController();
  const upstreamSocket = Promise.withResolvers<Socket>();
  const server = createServer((socket) => {
    upstreamSocket.resolve(socket);
    socket.once("data", () => {
      socket.write(
        "HTTP/1.1 200 OK\r\nContent-Length: 9\r\nConnection: close\r\n\r\nstart",
      );
    });
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const address = server.address();
  const error = mock<EndpointLogger["error"]>();
  try {
    const response = await handleHttpProxy(
      new Request("http://localhost/api/en-US/partial-response", {
        signal: abort.signal,
        headers: { "x-request-id": requestId },
      }),
      {
        nextPort: address && typeof address !== "string" ? address.port : 0,
        logger: { ...logger, error },
        isShuttingDown: () => false,
      },
    );
    expect(response.status).toBe(200);
    const interrupted = response.text().then(
      () => false,
      (error) => error instanceof Error && error.name === "AbortError",
    );
    await new Promise<void>((resolve) => setImmediate(resolve));
    abort.abort();
    expect(await interrupted).toBe(true);
    expect(error).not.toHaveBeenCalled();
    expect(await readRequestReceipt(requestId)).toMatchObject({
      outcome: "client-left-during-response",
      responseStatus: 200,
    });
  } finally {
    void upstreamSocket.promise.then((socket) => socket.destroy());
    server.close();
  }
});

it("does not drain an unbuffered write response ahead of the browser", async () => {
  const requestId = crypto.randomUUID();
  const upstreamSocket = Promise.withResolvers<Socket>();
  const server = createServer((socket) => {
    upstreamSocket.resolve(socket);
    socket.once("data", () => {
      socket.write(
        "HTTP/1.1 200 OK\r\nContent-Length: 131077\r\nConnection: close\r\n\r\nstart",
      );
    });
  });
  await new Promise<void>((resolve) => {
    server.listen(0, "127.0.0.1", resolve);
  });
  const address = server.address();
  try {
    const response = await handleHttpProxy(
      new Request("http://localhost/api/en-US/unbuffered-response", {
        method: "POST",
        headers: { "x-request-id": requestId },
      }),
      {
        nextPort: address && typeof address !== "string" ? address.port : 0,
        logger,
        isShuttingDown: () => false,
      },
    );
    const reader = response.body?.getReader();
    expect(await reader?.read()).toMatchObject({
      value: new TextEncoder().encode("start"),
      done: false,
    });
    const socket = await upstreamSocket.promise;
    await new Promise<void>((resolve) => {
      socket.write(Buffer.alloc(131_072), () => resolve());
    });
    // Let socket readability run while the browser has no pending read.
    await Bun.sleep(20);
    await reader?.cancel();
    expect(await readRequestReceipt(requestId)).toMatchObject({
      outcome: "client-left-during-response",
      responseBytes: 5,
    });
  } finally {
    void upstreamSocket.promise.then((socket) => socket.destroy());
    server.close();
  }
});

it("joins a cancelled large response without claiming the renderer finished", async () => {
  const edgeRequestId = crypto.randomUUID();
  const abort = new AbortController();
  const upstreamSocket = Promise.withResolvers<Socket>();
  const server = createServer((socket) => {
    upstreamSocket.resolve(socket);
    socket.once("data", () => {
      socket.write(
        "HTTP/1.1 206 Partial Content\r\nContent-Length: 1048576\r\nConnection: close\r\n\r\nstart",
      );
    });
  });
  await new Promise<void>((resolve) => {
    server.listen(0, "127.0.0.1", resolve);
  });
  const address = server.address();
  try {
    const startedAt = Date.now();
    const response = await handleHttpProxy(
      new Request("http://localhost/api/en-US/large-response", {
        headers: { "x-vibe-edge-request-id": edgeRequestId },
        signal: abort.signal,
      }),
      {
        nextPort: address && typeof address !== "string" ? address.port : 0,
        logger,
        isShuttingDown: () => false,
      },
    );
    expect(response.status).toBe(206);
    expect(response.headers.get("content-length")).toBe("1048576");
    expect(summarizeLargeResponses(startedAt, Date.now())).toContain(
      `receipt ${edgeRequestId}`,
    );
    expect(summarizeLargeResponses(startedAt, Date.now())).toContain(
      "handed to Bun",
    );
    expect(await readRequestReceipt(edgeRequestId)).toBeNull();
    abort.abort();
    expect(await readRequestReceipt(edgeRequestId)).toMatchObject({
      outcome: "client-left-during-response",
      responseStatus: 206,
      responseBytes: null,
      appCompleted: null,
    });
  } finally {
    abort.abort();
    void upstreamSocket.promise.then((socket) => socket.destroy());
    server.close();
  }
});

it("reports renderer health on both readiness paths", async () => {
  let ready = false;
  const db = new AbortController();
  const ctx = {
    nextPort,
    logger,
    databaseReadiness: (): Promise<AbortSignal> => Promise.resolve(db.signal),
    isRendererReady: (): boolean => ready,
    isShuttingDown: (): boolean => false,
  };
  for (const path of ["/robots.txt", "/_ha/ready"]) {
    const req = new Request(`http://localhost${path}`);
    ready = false;
    const unavailable = await handleHttpProxy(req, ctx);
    expect(unavailable.status).toBe(503);
    expect(unavailable.headers.get("x-ha-readiness")).toBe(
      "v1-renderer-unavailable",
    );
    ready = true;
    const restored = await handleHttpProxy(req, ctx);
    expect(restored.status).toBe(200);
    await restored.text();
  }
});

it.each([
  {
    state: "v1-renderer-cpu-steal",
    detail: "renderer-deadline-cpu-steal-75pct-872ms",
  },
  { state: "v1-db-unavailable", detail: "db-query-timeout" },
  { state: "v1-unknown", detail: "sample-stale" },
])("preserves $state on local readiness responses", async (probe) => {
  const response = await handleHttpProxy(
    new Request("http://localhost/_ha/ready"),
    {
      nextPort,
      logger,
      databaseReadiness: () =>
        Promise.resolve({ signal: AbortSignal.abort(), probe }),
      isRendererReady: () => true,
      isShuttingDown: () => false,
    },
  );
  expect(response.status).toBe(503);
  expect(response.headers.get("x-ha-readiness")).toBe(probe.state);
  expect(response.headers.get("x-ha-readiness-detail")).toBe(probe.detail);
});

it("returns localized HTML for failed admin document navigation and preserves API and data reads", async () => {
  const origin = "http://127.0.0.1:3000";
  const ctx = { nextPort, logger, isShuttingDown: (): boolean => false };
  for (const method of ["GET", "HEAD"]) {
    const response = await handleHttpProxy(
      new Request(`${origin}/sk-SK/tools/tax-report`, {
        method,
        headers: { accept: "text/html" },
      }),
      ctx,
    );
    expect(response.status).toBe(500);
    expect(response.headers.get("Content-Type")).toContain("text/html");
    expect(response.headers.get("Content-Disposition")).toBeNull();
    expect(response.headers.get("Cache-Control")).toBe("no-store");
    expect(response.headers.get("Retry-After")).toBe("5");
    expect(response.headers.getSetCookie()).toEqual(["fixture=1"]);
    const body = await response.text();
    if (method === "HEAD") {
      expect(body).toBe("");
    } else {
      expect(body).toContain('lang="sk"');
      expect(body).toContain("Načítať teraz");
      expect(body).not.toContain("internal diagnostic");
    }
  }
  for (const [path, accept] of [
    ["/sk-SK/tools/tax-report", "application/json"],
    ["/api/en-US/failing", "text/html"],
  ]) {
    const response = await handleHttpProxy(
      new Request(origin + path, { headers: { accept } }),
      ctx,
    );
    expect(response.status).toBe(500);
    expect(response.headers.get("Content-Type")).toContain("application/json");
  }
});

it("provides the same admin recovery page when proxy admission fails before reaching the renderer", async () => {
  const response = await handleHttpProxy(
    new Request("http://localhost/de-DE/tools", {
      headers: { accept: "text/html" },
    }),
    {
      nextPort,
      logger,
      isShuttingDown: () => false,
      databaseReadiness: () => Promise.resolve(AbortSignal.abort()),
    },
  );
  expect(response.status).toBe(503);
  expect(response.headers.get("retry-after")).toBe("1");
  expect(response.headers.get("content-type")).toContain("text/html");
  expect(await response.text()).toContain('lang="de"');
});

describe("Next-Action requests", () => {
  const proxyContext = { nextPort, logger, isShuttingDown: () => false };

  it("answers a scanner's `Next-Action: x` with a counted 404 before the renderer", async () => {
    const info = spyOn(logger, "info");
    const response = await handleHttpProxy(
      new Request("http://localhost/en-GLOBAL/threads", {
        method: "POST",
        headers: { "next-action": "x", "user-agent": "curl/8.0" },
        body: "[]",
      }),
      { ...proxyContext, nextPort },
    );
    expect(response.status).toBe(404);
    expect(info).toHaveBeenCalledWith(
      OperationalOutcome.SERVER_ACTION_REFUSED,
      expect.objectContaining({ actionIdLength: 1, method: "POST" }),
    );
    info.mockRestore();
  });

  it("refuses a hex id too: this app has no server action to find", async () => {
    // Prod 2027-01-02: a scanner sent the 40-digit build id as the action id.
    const response = await handleHttpProxy(
      new Request("http://localhost/en-GLOBAL/threads", {
        method: "POST",
        headers: { "next-action": "a".repeat(40) },
        body: "[]",
      }),
      { ...proxyContext, nextPort },
    );
    expect(response.status).toBe(404);
  });
});

it("sends immutable browser assets with a Content-Length, never chunked", async () => {
  // prod 12-17/18: Next answered a static chunk compressed and chunked, the
  // proxy streamed it on, and a transfer cut short was cached for a year as
  // a complete 512-byte chunk (ChunkLoadError after an automatic reload).
  const chunk = "self.webpackChunk=1;\n".repeat(400);
  const renderer = Bun.serve({
    port: 0,
    fetch(request) {
      const path = new URL(request.url).pathname;
      const stream = new ReadableStream({
        start(controller): void {
          const bytes = new TextEncoder().encode(chunk);
          controller.enqueue(bytes.subarray(0, 4096));
          controller.enqueue(bytes.subarray(4096));
          controller.close();
        },
      });
      return new Response(stream, {
        headers: {
          "content-type": path.endsWith(".css")
            ? "text/css"
            : "application/javascript",
          "cache-control": "public, max-age=31536000, immutable",
        },
      });
    },
  });
  const proxy = Bun.serve({
    port: 0,
    fetch(request) {
      return handleHttpProxy(request, {
        nextPort: renderer.port ?? 0,
        logger,
        isShuttingDown: () => false,
      });
    },
  });
  const fetchRaw = (
    path: string,
  ): Promise<{ length: string | undefined; chunked: boolean; body: string }> =>
    new Promise((resolve, reject) => {
      requestHttp(new URL(path, proxy.url), (response) => {
        response.setEncoding("utf8");
        let body = "";
        response.on("data", (part: string) => {
          body += part;
        });
        response.on("end", () => {
          resolve({
            length: response.headers["content-length"],
            chunked: response.headers["transfer-encoding"] === "chunked",
            body,
          });
        });
      })
        .on("error", reject)
        .end();
    });
  try {
    const asset = await fetchRaw(
      "/_next/static/chunks/486147-49ed48a3f953da9b.js",
    );
    expect(asset.body).toBe(chunk);
    expect(asset.length).toBe(String(Buffer.byteLength(chunk)));
    expect(asset.chunked).toBe(false);
    // Other streamed responses keep streaming.
    const api = await fetchRaw("/api/en-US/streamed");
    expect(api.chunked).toBe(true);
  } finally {
    await proxy.stop(true);
    await renderer.stop(true);
  }
});

it("names an API answer whose content type is not a media type (prod 5EI-iCL6kWC6Zhd8)", async () => {
  const error = mock<EndpointLogger["error"]>();
  for (const path of ["damaged-type", "missing-resource"]) {
    const response = await handleHttpProxy(
      new Request(`http://localhost/api/en-US/${path}`, {
        headers: { "x-request-id": "fixture-damaged-type" },
      }),
      { nextPort, logger: { ...logger, error }, isShuttingDown: () => false },
    );
    await response.text();
  }
  expect(error).toHaveBeenCalledTimes(1);
  expect(error).toHaveBeenCalledWith(
    "[Proxy] Upstream response has a malformed content type",
    expect.objectContaining({
      requestId: "fixture-damaged-type",
      path: "/api/en-US/damaged-type",
      contentType: "next-vibe-app:3000",
      upstreamRequestIdMatched: false,
    }),
  );
});

it("forwards an address that does not decode as one the renderer can answer", async () => {
  const paths: string[] = [];
  const renderer = Bun.serve({
    hostname: "127.0.0.1",
    port: 0,
    fetch: (req) => {
      paths.push(new URL(req.url).pathname);
      return new Response("not found", { status: 404 });
    },
  });
  try {
    const response = await handleHttpProxy(
      new Request("http://127.0.0.1:3000/en-US/x%C0%A7/a%20b"),
      { nextPort: renderer.port ?? 0, logger, isShuttingDown: () => false },
    );
    expect(response.status).toBe(404);
    expect(paths).toEqual(["/en-US/x%25C0%25A7/a%20b"]);
  } finally {
    await renderer.stop(true);
  }
});

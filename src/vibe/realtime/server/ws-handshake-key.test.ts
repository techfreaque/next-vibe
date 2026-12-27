import { connect } from "node:net";

import { expect, it, mock } from "bun:test";

import { LEAD_ID_COOKIE_NAME } from "@/env/constants";

import { OperationalOutcome } from "../../logger/operational-outcomes";
import { createEndpointLogger } from "../../logger/server";
import type { EndpointLogger } from "../../logger/types";
import {
  readRequestReceipt,
  readWebsocketProgress,
} from "./request-receipts";
import { startWebSocketServer } from "./server";

const edgeRequestId = "28c75502-d8b5-48ed-82c7-41e02e55f6d5";
const legacyRequestId = "c1c902f7-7210-4623-b7cd-398c51297ceb";

/** First response line of a raw HTTP/1.1 upgrade request. */
function sendUpgrade(
  port: number,
  key: string,
  requestId: string,
  query = "",
): Promise<string> {
  const { promise, resolve } = Promise.withResolvers<string>();
  const socket = connect(port, "127.0.0.1", () => {
    socket.write(
      [
        `GET /ws?requestId=${requestId}${query} HTTP/1.1`,
        `Host: 127.0.0.1:${String(port)}`,
        `Origin: http://127.0.0.1:${String(port)}`,
        `Cookie: ${LEAD_ID_COOKIE_NAME}=6c4d6f2e-1b7a-4c1e-9a55-2d1f6f0b9a11`,
        "User-Agent: Mozilla/5.0 (X11; Linux x86_64; rv:140.0) Gecko/20100101 Firefox/140.0",
        "Upgrade: websocket",
        "Connection: Upgrade",
        `X-Vibe-Edge-Request-Id: ${edgeRequestId}`,
        `X-Request-Id: ${legacyRequestId}`,
        `Sec-WebSocket-Key: ${key}`,
        "Sec-WebSocket-Version: 13",
        "",
        "",
      ].join("\r\n"),
    );
  });
  let received = "";
  socket.on("data", (chunk) => {
    received += chunk.toString();
    if (received.includes("\r\n")) {
      resolve(received.split("\r\n", 1)[0] ?? "");
      socket.destroy();
    }
  });
  socket.on("error", () => resolve(received));
  return promise;
}

it("answers a handshake with a wrong-length key before auth and counts it", async () => {
  const probe = Bun.serve({
    hostname: "127.0.0.1",
    port: 0,
    fetch: () => new Response(null),
  });
  const port = probe.port;
  probe.stop(true);
  if (port === undefined) {
    expect(port).toBeDefined();
    return;
  }
  const base = createEndpointLogger(false, "en-US");
  const originalDropped = Promise.withResolvers<void>();
  const info = mock<EndpointLogger["info"]>((message) => {
    if (message === "[WS] Socket dropped without close frame") {
      originalDropped.resolve();
    }
  });
  const warn = mock<EndpointLogger["warn"]>();
  const server = startWebSocketServer({
    port,
    hostname: "127.0.0.1",
    logger: { ...base, info, warn },
  });
  try {
    // Prod lP2VJzevz2LFq1KB: Bun refuses to upgrade any key that is not 24
    // characters, which used to surface as "[WS] Authenticated upgrade failed".
    const refusedId = crypto.randomUUID();
    expect(await sendUpgrade(port, "c2hvcnQta2V5", refusedId)).toBe(
      "HTTP/1.1 400 Bad Request",
    );
    const receipt = await readRequestReceipt(refusedId, undefined, "websocket");
    expect(receipt).toMatchObject({
      outcome: "websocket-upgrade-refused",
      ingressRequestId: edgeRequestId,
      responseStatus: 400,
    });
    expect(info).toHaveBeenCalledWith(
      OperationalOutcome.WS_MALFORMED_HANDSHAKE_KEY,
      expect.objectContaining({
        browserHandshake: true,
        userAgentFamily: "firefox",
        ingressRequestId: edgeRequestId,
        upgradeEvidence: expect.objectContaining({ webSocketKeyLength: 12 }),
      }),
    );
    const forbiddenId = crypto.randomUUID();
    expect(
      await sendUpgrade(
        port,
        "dGhlIHNhbXBsZSBub25jZQ==",
        forbiddenId,
        "&connectorInstanceId=fixture",
      ),
    ).toBe("HTTP/1.1 403 Forbidden");
    expect(
      await readRequestReceipt(forbiddenId, undefined, "websocket"),
    ).toMatchObject({
      outcome: "websocket-upgrade-refused",
      ingressRequestId: edgeRequestId,
      responseStatus: 403,
    });
    // A valid RFC 6455 key from the same client still upgrades.
    const acceptedId = crypto.randomUUID();
    expect(
      await sendUpgrade(port, "dGhlIHNhbXBsZSBub25jZQ==", acceptedId, "&hb=1"),
    ).toBe("HTTP/1.1 101 Switching Protocols");
    expect(
      await readRequestReceipt(acceptedId, undefined, "websocket"),
    ).toBeNull();
    await originalDropped.promise;
    expect(await readWebsocketProgress(acceptedId)).toMatchObject({
      stage: "closed",
      closeCode: 1006,
      lastInboundAgeMs: expect.any(Number),
    });
    const retriedId = crypto.randomUUID();
    expect(
      await sendUpgrade(
        port,
        "dGhlIHNhbXBsZSBub25jZQ==",
        retriedId,
        "&retry=1",
      ),
    ).toBe("HTTP/1.1 101 Switching Protocols");
    expect(
      await readRequestReceipt(retriedId, undefined, "websocket"),
    ).toMatchObject({
      outcome: "websocket-retry-upgraded",
      ingressRequestId: edgeRequestId,
    });
    expect(await readWebsocketProgress(retriedId)).toMatchObject({
      pingWrite: "sent",
      pongCount: 0,
    });
    // The HTTP fallbacks leave the same proof that a retry arrived.
    for (const [query, outcome] of [
      ["", "event-stream-opened"],
      ["&lp=1", "long-poll-opened"],
    ] as const) {
      const streamRetryId = crypto.randomUUID();
      const opening = new AbortController();
      const opened = await fetch(
        `http://127.0.0.1:${String(port)}/ws/events?requestId=${streamRetryId}&retry=1${query}`,
        {
          signal: opening.signal,
          headers: {
            cookie: `${LEAD_ID_COOKIE_NAME}=6c4d6f2e-1b7a-4c1e-9a55-2d1f6f0b9a11`,
            "sec-fetch-site": "same-origin",
            "x-vibe-edge-request-id": edgeRequestId,
          },
        },
      );
      expect(opened.status).toBe(200);
      expect(
        await readRequestReceipt(streamRetryId, undefined, "websocket"),
      ).toMatchObject({ outcome, ingressRequestId: edgeRequestId });
      expect(await readWebsocketProgress(streamRetryId)).toMatchObject({
        stage: "response-prepared",
        pongCount: 0,
      });
      opening.abort();
    }
    expect(
      warn.mock.calls.filter(
        ([message]) => message === "[WS] Authenticated upgrade failed",
      ),
    ).toEqual([]);
  } finally {
    server.stop();
  }
});

/** Full raw response head of a plain GET (no Upgrade) to /ws. */
function sendPlainGet(port: number, path: string): Promise<string> {
  const { promise, resolve } = Promise.withResolvers<string>();
  const socket = connect(port, "127.0.0.1", () => {
    socket.write(
      [
        `GET ${path} HTTP/1.1`,
        `Host: 127.0.0.1:${String(port)}`,
        `Origin: http://127.0.0.1:${String(port)}`,
        "X-Forwarded-Proto: https",
        `X-Request-Id: ${legacyRequestId}`,
        "User-Agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36",
        "Sec-WebSocket-Key: dGhlIHNhbXBsZSBub25jZQ==",
        "Sec-WebSocket-Version: 13",
        "Connection: close",
        "",
        "",
      ].join("\r\n"),
    );
  });
  let received = "";
  socket.on("data", (chunk) => {
    received += chunk.toString();
    if (received.includes("\r\n\r\n")) {
      resolve(received.split("\r\n\r\n", 1)[0] ?? "");
      socket.destroy();
    }
  });
  socket.on("error", () => resolve(received));
  socket.on("close", () => resolve(received));
  return promise;
}

it("answers /ws without Upgrade headers with 426, counts it and names the handshake for the page", async () => {
  const probe = Bun.serve({
    hostname: "127.0.0.1",
    port: 0,
    fetch: () => new Response(null),
  });
  const port = probe.port;
  probe.stop(true);
  if (port === undefined) {
    expect(port).toBeDefined();
    return;
  }
  const base = createEndpointLogger(false, "en-US");
  const info = mock<EndpointLogger["info"]>();
  const server = startWebSocketServer({
    port,
    hostname: "127.0.0.1",
    logger: { ...base, info },
  });
  try {
    // Prod 12-11 08:31-09:44: a proxy on the visitor's path stripped Upgrade,
    // Next answered the locale redirect 307 /en-GB/ws, the page saw 1006.
    const requestId = "48d89c3f-fca3-4f18-b7e9-0bcef660b02e";
    const head = await sendPlainGet(
      port,
      `/ws?requestId=${requestId}&rf=1&hb=1&retry=1`,
    );
    expect(head.split("\r\n", 1)[0]).toBe("HTTP/1.1 426 Upgrade Required");
    expect(head.toLowerCase()).toContain(
      `set-cookie: vibe_ws_refusal=upgrade-stripped.${requestId}; path=/; max-age=600; samesite=lax; secure`,
    );
    expect(
      await readRequestReceipt(requestId, undefined, "websocket"),
    ).toMatchObject({
      outcome: "websocket-upgrade-refused",
      responseStatus: 426,
      ingressRequestId: legacyRequestId,
    });
    expect(await readRequestReceipt(requestId)).toBeNull();
    expect(info).toHaveBeenCalledWith(
      OperationalOutcome.WS_UPGRADE_HEADERS_STRIPPED,
      expect.objectContaining({
        requestId,
        clientRetry: true,
        browserHandshake: true,
        userAgentFamily: "chrome",
        ingressRequestId: legacyRequestId,
        upgradeEvidence: expect.objectContaining({
          upgradeHeader: null,
          connectionHasUpgrade: false,
        }),
      }),
    );
  } finally {
    server.stop();
  }
});

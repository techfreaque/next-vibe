/**
 * A client that leaves must reach the route handler: the proxy aborts its
 * upstream fetch, and the renderer (Next on Bun's node:http) turns the closed
 * socket into the aborted `request.signal` Next builds from the response's
 * `close` event. Uses Next's own signal adapter, so a Next upgrade that
 * changes how it derives the signal shows up here.
 */
import { createServer, type IncomingMessage, type Server, type ServerResponse } from "node:http";

import { signalFromNodeResponse } from "next/dist/server/web/spec-extension/adapters/next-request";
import { describe, expect, it } from "bun:test";

import { defaultLocale } from "../../../core/i18n/core/config";
import { createEndpointLogger } from "../../../logger/server";
import { handleHttpProxy } from "../../../realtime/server/http-proxy";
import { bridgeClientClose } from "./client-close-bridge";

const logger = createEndpointLogger(false, defaultLocale);

interface Renderer {
  server: Server;
  port: number;
  received: Promise<AbortSignal>;
  disconnected: Promise<void>;
}

/** A renderer stand-in: answers `/fast` at once, holds everything else open. */
async function startRenderer(): Promise<Renderer> {
  const received = Promise.withResolvers<AbortSignal>();
  const disconnected = Promise.withResolvers<void>();
  const server = createServer();
  server.prependListener("request", bridgeClientClose);
  server.on("request", (request: IncomingMessage, response: ServerResponse) => {
    const signal = signalFromNodeResponse(response);
    received.resolve(signal);
    request.socket.once("close", () => disconnected.resolve());
    if (request.url === "/fast") {
      response.setHeader("connection", "close");
      response.end("done");
    }
  });
  const port = await new Promise<number>((resolve) => {
    server.listen(0, "127.0.0.1", () => {
      const address = server.address();
      resolve(typeof address === "object" && address !== null ? address.port : 0);
    });
  });
  return { server, port, received: received.promise, disconnected: disconnected.promise };
}

function aborted(signal: AbortSignal): Promise<void> {
  return signal.aborted
    ? Promise.resolve()
    : new Promise((resolve) => {
        signal.addEventListener("abort", () => resolve(), { once: true });
      });
}

describe("client close reaches the route handler", () => {
  it("aborts the handler's request signal when the client leaves the proxy", async () => {
    const renderer = await startRenderer();
    const client = new AbortController();
    try {
      const pending = handleHttpProxy(
        new Request("http://localhost/api/en-US/agent/run-code", {
          method: "POST",
          body: JSON.stringify({ code: "print(1)" }),
          headers: { "content-type": "application/json" },
          signal: client.signal,
        }),
        {
          nextPort: renderer.port,
          databaseReadiness: () => Promise.resolve(new AbortController().signal),
          logger,
          isShuttingDown: () => false,
        },
      );
      const handlerSignal = await renderer.received;
      expect(handlerSignal.aborted).toBe(false);
      client.abort();
      expect((await pending).status).toBe(499);
      await aborted(handlerSignal);
      expect(handlerSignal.aborted).toBe(true);
    } finally {
      renderer.server.close();
    }
  });

  it("leaves the signal alone when the response finishes normally", async () => {
    const renderer = await startRenderer();
    try {
      // oxlint-disable-next-line restricted/no-raw-fetch -- plain node:http server under test
      const response = await fetch(`http://127.0.0.1:${String(renderer.port)}/fast`, {
        keepalive: false,
      });
      expect(await response.text()).toBe("done");
      const handlerSignal = await renderer.received;
      await renderer.disconnected;
      expect(handlerSignal.aborted).toBe(false);
    } finally {
      renderer.server.close();
    }
  });
});

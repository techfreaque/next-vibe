import "./renderer-listeners.preload";

import { createServer, type Server } from "node:http";
import { connect } from "node:net";

import { describe, expect, it } from "bun:test";

import { recordRendererTick, resetRendererStallsForTests } from "../renderer-stalls";
import {
  RENDERER_WARMUP_HEADER,
  RENDERER_WARMUP_TOKEN_ENV,
} from "../renderer-warmup-token";
import { closeRecordedListeners, rendererWarmupDuring } from "./renderer-listeners";
import { rendererRequestsDuring } from "./renderer-requests";

function listen(server: Server): Promise<number> {
  return new Promise((resolve) => {
    server.listen(0, "127.0.0.1", () => {
      const address = server.address();
      resolve(typeof address === "object" && address !== null ? address.port : 0);
    });
  });
}

describe("renderer listener registry", () => {
  it("closes the renderer's HTTP listener while its in-flight response finishes", async () => {
    const entered = Promise.withResolvers<void>();
    const finish = Promise.withResolvers<void>();
    const server = createServer((_request, response) => {
      entered.resolve();
      void finish.promise.then(() => response.end("drained"));
    });
    const port = await listen(server);
    // oxlint-disable-next-line restricted/no-raw-fetch -- plain node:http server under test
    const inFlight = fetch(`http://127.0.0.1:${String(port)}/`).then(
      (response) => response.text(),
    );
    try {
      await entered.promise;
      expect(closeRecordedListeners()).toBe(1);
      expect(server.listening).toBe(false);
    } finally {
      finish.resolve();
      server.close();
    }
    expect(await inFlight).toBe("drained");
    const fresh = await new Promise<string>((resolve) => {
      const socket = connect(port, "127.0.0.1");
      socket.once("connect", () => {
        socket.destroy();
        resolve("accepted");
      });
      socket.once("error", () => resolve("refused"));
    });
    expect(fresh).toBe("refused");
    expect(closeRecordedListeners()).toBe(0);
  });

  it("retains the authenticated warmup path when the response ends before a stall tick", async () => {
    const token = "fixture".repeat(8);
    const previousToken = process.env[RENDERER_WARMUP_TOKEN_ENV];
    process.env[RENDERER_WARMUP_TOKEN_ENV] = token;
    const observed: string[] = [];
    const server = createServer((_request, response) => {
      observed.push(rendererWarmupDuring(0, Date.now()));
      response.end("ready");
    });
    try {
      const port = await listen(server);
      const base = `http://127.0.0.1:${String(port)}`;
      const started = Date.now();
      for (const [path, header] of [
        ["/en-US/tools", "invalid"],
        ["/en-US/story?private=query", token],
        ["/en-US/tools", token],
      ]) {
        // oxlint-disable-next-line restricted/no-raw-fetch -- plain node:http server under test
        const response = await fetch(`${base}${path}`, {
          headers: { [RENDERER_WARMUP_HEADER]: header },
        });
        expect(await response.text()).toBe("ready");
      }
      expect(observed).toEqual(["", "", "/en-US/tools"]);
      const ended = Date.now();
      expect(rendererWarmupDuring(started, ended)).toBe("/en-US/tools");
      expect(rendererWarmupDuring(ended + 10, ended + 20)).toBe("");
    } finally {
      server.close();
      globalThis.__vibeRendererWarmup = undefined;
      if (previousToken === undefined) {
        delete process.env[RENDERER_WARMUP_TOKEN_ENV];
      } else {
        process.env[RENDERER_WARMUP_TOKEN_ENV] = previousToken;
      }
    }
  });

  it("attributes a stall to a finished document without recording the URL", async () => {
    globalThis.__vibeRendererRequests = undefined;
    const requestId = crypto.randomUUID();
    const started = Date.now();
    const server = createServer((_request, response) => {
      expect(rendererRequestsDuring(started, Date.now())).toBe(
        `models/detail requestId=${requestId}`,
      );
      response.end("ready");
    });
    try {
      const port = await listen(server);
      // oxlint-disable-next-line restricted/no-raw-fetch -- plain node:http server under test
      const response = await fetch(
        `http://127.0.0.1:${String(port)}/en-DE/models/private-slug?token=private-value`,
        { headers: { "x-vibe-edge-request-id": requestId } },
      );
      expect(await response.text()).toBe("ready");
      const ended = Date.now();
      expect(recordRendererTick(ended, 1500, () => "none")?.inFlight).toBe(
        `models/detail requestId=${requestId}`,
      );
      expect(rendererRequestsDuring(ended + 1, ended + 20)).toBe("");
    } finally {
      server.close();
      resetRendererStallsForTests();
      globalThis.__vibeRendererRequests = undefined;
    }
  });

  it("names a page by its route folder, never by what follows", async () => {
    globalThis.__vibeRendererRequests = undefined;
    const started = Date.now();
    const server = createServer((_request, response) => response.end("ok"));
    try {
      const port = await listen(server);
      // oxlint-disable-next-line restricted/no-raw-fetch -- plain node:http server under test
      await fetch(`http://127.0.0.1:${port}/en-GLOBAL/docs/api?key=discard`);
      expect(rendererRequestsDuring(started, Date.now())).toBe(
        "docs",
      );
    } finally {
      server.close();
      globalThis.__vibeRendererRequests = undefined;
    }
  });

  it("keeps declared body sizes from overlapping HTTP work", async () => {
    globalThis.__vibeRendererRequests = undefined;
    const requestId = crypto.randomUUID();
    const started = Date.now();
    const server = createServer((request, response) => {
      request.resume();
      request.once("end", () => {
        response.setHeader("content-length", 5);
        response.end("ready");
      });
    });
    try {
      const port = await listen(server);
      // oxlint-disable-next-line restricted/no-raw-fetch -- plain node:http server under test
      const response = await fetch(`http://127.0.0.1:${port}/api/private?secret=discard`, {
        method: "POST",
        headers: { "x-vibe-edge-request-id": requestId },
        body: "fixture",
      });
      expect(await response.text()).toBe("ready");
      expect(rendererRequestsDuring(started, Date.now())).toBe(
        `api requestId=${requestId} requestContentLength=7 responseContentLength=5`,
      );
    } finally {
      server.close();
      globalThis.__vibeRendererRequests = undefined;
    }
  });
});

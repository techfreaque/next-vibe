/**
 * E2E: the line dies unnoticed under a page that uses HTTP/2, as on our edge.
 *
 * Every request of a page shares one HTTP/2 connection. When that dies without
 * a word, the browser keeps using it: a read, its repeat and even a reload
 * wait (Firefox gives up after 58 s of silence and an unanswered ping of 8 s).
 * Only the WebSocket has a connection of its own. slow-line.e2e.test.ts
 * answers the page's reads beside the line, so it cannot show this.
 */

import { execFileSync, spawn, type ChildProcess } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { eq } from "drizzle-orm";
import type { Browser, Page } from "playwright";
import { chromium, firefox } from "playwright";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";

import { LEAD_ID_COOKIE_NAME } from "@/env/constants";

import { defaultLocale } from "../../core/i18n/core/config";
import { db } from "../../database";
import { leads } from "../../identity/lead/db";
import { LeadSource, LeadStatus } from "../../identity/lead/enum";
import { createEndpointLogger } from "../../logger/server";
import { newTestBrowserPage } from "../../tooling/testing/playwright-test-guard.mjs";
import {
  chromiumProductionBlockArgs,
  protectTestBrowserContext,
} from "../../tooling/testing/production-guard.mjs";
import { getLocalBroadcast } from "../core/local-broadcast";
import { startWebSocketServer, type WebSocketServerHandle } from "../server/server";
import { freePort, type Line, openLine } from "./slow-line.line";

const LEAD_ID = crypto.randomUUID();
const testLogger = createEndpointLogger(false, defaultLocale);
const PAGE_ENTRY = `${import.meta.dir}/slow-line.page.ts`;
const FRONT = `${import.meta.dir}/slow-line.http2-front.mjs`;

describe.each(["firefox", "chromium"] as const)(
  "E2E: a line that dies unnoticed under HTTP/2 in %s",
  (name) => {
    let channel = "";
    const files = mkdtempSync(join(tmpdir(), "vibe-slow-line-"));
    let browser: Browser;
    let server: WebSocketServerHandle | null = null;
    let app: ReturnType<typeof Bun.serve> | null = null;
    let front: ChildProcess | null = null;
    let line: Line | null = null;
    let origin = "";
    let text = "";
    let next = 0;

    beforeAll(async () => {
      await db.insert(leads).values({
        id: LEAD_ID,
        email: null,
        businessName: "",
        country: "GLOBAL",
        language: "en",
        source: LeadSource.WEBSITE,
        status: LeadStatus.WEBSITE_USER,
        metadata: {},
      });
      const build = await Bun.build({
        entrypoints: [PAGE_ENTRY],
        target: "browser",
        define: { "process.env.NODE_ENV": '"production"' },
      });
      const bundle = (await build.outputs[0]?.text()) ?? "";
      app = Bun.serve({
        port: 0,
        hostname: "127.0.0.1",
        fetch: (request) => {
          const { pathname } = new URL(request.url);
          if (pathname === "/job") {
            return Response.json({ status: "pending", text });
          }
          if (pathname === "/page.js") {
            return new Response(bundle, {
              headers: { "content-type": "text/javascript" },
            });
          }
          return new Response(
            `<body data-channel="${channel}">Job<script>globalThis.process = { env: {} };</script><script type="module" src="/page.js"></script></body>`,
            { headers: { "content-type": "text/html" } },
          );
        },
      });
      const hubPort = await freePort();
      server = startWebSocketServer({
        port: hubPort,
        logger: testLogger,
        hostname: "127.0.0.1",
      });
      const key = join(files, "key.pem");
      const cert = join(files, "cert.pem");
      execFileSync("openssl", [
        ...["req", "-x509", "-newkey", "rsa:2048", "-nodes", "-days", "2"],
        ...["-subj", "/CN=127.0.0.1", "-keyout", key, "-out", cert],
      ], { stdio: "ignore" });
      const frontPort = await freePort();
      const started = Promise.withResolvers<void>();
      front = spawn(
        "node",
        [FRONT, String(frontPort), String(hubPort), String(app.port), key, cert],
        { stdio: ["ignore", "pipe", "inherit"] },
      );
      front.stdout?.once("data", () => started.resolve());
      await started.promise;
      line = await openLine(frontPort);
      origin = `https://127.0.0.1:${String(line.port)}`;
      browser =
        name === "firefox"
          ? // No host but this machine can be reached.
            await firefox.launch({
              proxy: { server: "http://127.0.0.1:9", bypass: "127.0.0.1" },
            })
          : await chromium.launch({
              args: [
                ...chromiumProductionBlockArgs(),
                "--disable-features=LocalNetworkAccessChecks",
              ],
            });
    }, 120_000);

    afterEach(async () => {
      await Promise.all(browser.contexts().map((context) => context.close()));
    });

    afterAll(async () => {
      await browser?.close();
      line?.close();
      front?.kill();
      server?.stop();
      await app?.stop(true);
      rmSync(files, { recursive: true, force: true });
      await db.delete(leads).where(eq(leads.id, LEAD_ID));
    });

    const send = (pad = 40): number => {
      const token = next++;
      const offset = text.length;
      text += `${String(token)},`;
      getLocalBroadcast()?.broadcastToAll(channel, "__event__", {
        endpointPath: ["recovery-test"],
        endpointMethod: "GET",
        eventName: "token",
        responseData: undefined,
        requestData: undefined,
        urlPathParams: {},
        payload: { token, offset, pad: "x".repeat(pad) },
        channel,
      });
      return token;
    };

    const whole = (page: Page, upTo: number, timeout: number): Promise<void> =>
      page
        .waitForFunction(
          (last) => {
            const shown = (document.body.dataset["tokens"] ?? "").split(",");
            return (
              shown.length > last &&
              shown.every((value, index) => value === String(index))
            );
          },
          upTo,
          { timeout, polling: 50 },
        )
        .then(() => undefined);

    /** A page on its WebSocket, reading a running answer over HTTP/2. */
    async function openPage(): Promise<Page> {
      channel = `user/${LEAD_ID}/ws-recovery-${crypto.randomUUID()}`;
      text = "";
      next = 0;
      const context = await browser.newContext({ ignoreHTTPSErrors: true });
      // Request interception keeps Firefox from ever ending a request whose
      // connection it gave up: there the dead proxy above is the guard.
      if (name !== "firefox") {
        await protectTestBrowserContext(context);
      }
      await context.addCookies([
        { name: LEAD_ID_COOKIE_NAME, value: LEAD_ID, url: origin },
      ]);
      // The test guard's window handling needs Chromium's own protocol.
      const page =
        name === "firefox"
          ? await context.newPage()
          : await newTestBrowserPage(context);
      await page.goto(`${origin}/page`);
      await page.waitForSelector('body[data-transport="websocket"]', {
        timeout: 60_000,
      });
      const live = Date.now() + 60_000;
      while (
        getLocalBroadcast()?.isChannelLive(channel) !== true &&
        Date.now() < live
      ) {
        await page.waitForTimeout(50);
      }
      await page.keyboard.press("a");
      await whole(page, send(), 60_000);
      expect(
        await page.evaluate(() =>
          performance
            .getEntriesByType("resource")
            .map((entry) =>
              entry instanceof PerformanceResourceTiming
                ? entry.nextHopProtocol
                : "",
            ),
        ),
      ).toContain("h2");
      return page;
    }

    it("the running answer goes on over a new WebSocket while every request hangs", async () => {
      const page = await openPage();
      line?.freeze();
      const diedAt = Date.now();
      const read = page.evaluate(async () => {
        const startedAt = performance.now();
        await fetch("/job", {
          credentials: "same-origin",
          cache: "no-store",
          signal: AbortSignal.timeout(120_000),
        }).catch(() => undefined);
        return Math.round(performance.now() - startedAt);
      });
      const last = send();
      await whole(page, last, 100_000);
      const answerMs = Date.now() - diedAt;
      const readMs = await read;
      const row = `${name}: answer went on after ${String(answerMs)} ms, a read hung for ${String(readMs)} ms`;
      testLogger.info(row);
      expect(answerMs, row).toBeLessThanOrEqual(22_000);
    }, 200_000);

    it("a gap longer than the replay is whole again once a read gets through", async () => {
      const page = await openPage();
      line?.freeze();
      const diedAt = Date.now();
      // More than the hub keeps (4,000 events): the page has to read.
      for (let i = 0; i < 4_500; i++) {
        send(1);
      }
      await whole(page, next - 1, 150_000);
      const row = `${name}: text after a long gap whole after ${String(Date.now() - diedAt)} ms`;
      testLogger.info(row);
      // The page alone cannot do better today: every read waits on the dead
      // connection until the browser gives it up. Lower this with the fix.
      expect(Date.now() - diedAt, row).toBeLessThanOrEqual(100_000);
    }, 200_000);
  },
);

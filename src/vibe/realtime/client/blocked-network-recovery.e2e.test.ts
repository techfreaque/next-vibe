/**
 * E2E: a job that ends while the page cannot hear about it still shows as
 * done, without a reload (support report T-167).
 *
 * Real Chromium, real browser client, real Bun hub. The page is a bundle of
 * its own, so this needs no dev server.
 */

import { connect, createServer, type Socket } from "node:net";

import { eq } from "drizzle-orm";
import type { Browser, Page } from "playwright";
import { chromium } from "playwright";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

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
import {
  EVENT_STREAM_ID_PARAM,
  LINE_CHECK_STREAM_ID,
} from "../core/event-stream";
import { getLocalBroadcast } from "../core/local-broadcast";
import {
  startWebSocketServer,
  type WebSocketServerHandle,
} from "../server/server";

const LEAD_ID = crypto.randomUUID();
const PAGE_ENTRY = `${import.meta.dir}/blocked-network-recovery.page.ts`;

async function freePort(): Promise<number> {
  const probe = createServer();
  await new Promise<void>((resolve) => {
    probe.listen(0, "127.0.0.1", resolve);
  });
  const address = probe.address();
  await new Promise<void>((resolve) => {
    probe.close(() => resolve());
  });
  return address && typeof address === "object" ? address.port : 0;
}

/** The visitor's line to the hub. Cutting it ends every open connection. */
interface Line {
  port: number;
  cut: () => void;
  /** Open connections go silent for good, and neither end hears a close. */
  freeze: () => void;
  restore: () => void;
  close: () => void;
}

async function openLine(hubPort: number): Promise<Line> {
  let down = false;
  const ends = new Set<Socket>();
  const pipes = new Set<() => void>();
  const relay = createServer((visitor) => {
    if (down) {
      visitor.destroy();
      return;
    }
    const hub = connect(hubPort, "127.0.0.1");
    for (const [from, to] of [
      [visitor, hub],
      [hub, visitor],
    ] as const) {
      ends.add(from);
      from.pipe(to);
      const silence = (): void => {
        from.unpipe(to);
        from.resume();
      };
      pipes.add(silence);
      from.on("close", () => pipes.delete(silence));
      from.on("error", () => to.destroy());
      from.on("close", () => {
        ends.delete(from);
        to.destroy();
      });
    }
  });
  const port = await freePort();
  await new Promise<void>((resolve) => {
    relay.listen(port, "127.0.0.1", resolve);
  });
  const cut = (): void => {
    down = true;
    for (const end of ends) {
      end.destroy();
    }
  };
  return {
    port,
    cut,
    freeze: (): void => {
      for (const silence of pipes) {
        silence();
      }
    },
    restore: (): void => {
      down = false;
    },
    close: (): void => {
      cut();
      relay.close();
    },
  };
}

interface Job {
  channel: string;
  status: "pending" | "completed";
  reads: number;
  polls: number;
}

/** The question to the hub has a socket of its own and replaces nothing. */
const isLineCheck = (url: string): boolean =>
  new URL(url).searchParams.get("streamId") === LINE_CHECK_STREAM_ID;

describe("E2E: a job that ends unheard still shows as done", () => {
  let browser: Browser;
  let server: WebSocketServerHandle | null = null;
  let line: Line | null = null;
  let origin = "";
  let bundle = "";
  const pageErrors: string[] = [];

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
    const port = await freePort();
    line = await openLine(port);
    origin = `http://127.0.0.1:${line.port}`;
    server = startWebSocketServer({
      port,
      logger: createEndpointLogger(false, defaultLocale),
      hostname: "127.0.0.1",
    });
    const build = await Bun.build({
      entrypoints: [PAGE_ENTRY],
      target: "browser",
      define: { "process.env.NODE_ENV": '"production"' },
    });
    bundle = (await build.outputs[0]?.text()) ?? "";
    browser = await chromium.launch({
      args: [
        ...chromiumProductionBlockArgs(),
        // The page comes from a route, so Chromium treats it as a public site
        // and would refuse its WebSocket to the hub on this machine.
        "--disable-features=LocalNetworkAccessChecks",
      ],
    });
    // The hub's first subscribe loads its authorization modules, which took
    // 56 s on a busy machine. The cases below time the client, not that.
    const { page } = await openJobPage(async () => undefined);
    await page.click("body");
    while ((await page.getAttribute("body", "data-check")) !== "answered") {
      await page.waitForTimeout(500);
      await page.click("body");
    }
    await page.context().close();
  }, 180_000);

  afterAll(async () => {
    await browser?.close();
    line?.close();
    server?.stop();
    await db.delete(leads).where(eq(leads.id, LEAD_ID));
  });

  async function openJobPage(
    prepare: (page: Page, job: Job) => Promise<void>,
  ): Promise<{ page: Page; job: Job }> {
    const job: Job = {
      channel: `user/${LEAD_ID}/ws-recovery-${crypto.randomUUID()}`,
      status: "pending",
      reads: 0,
      polls: 0,
    };
    const context = await browser.newContext();
    await protectTestBrowserContext(context);
    await context.addCookies([
      { name: LEAD_ID_COOKIE_NAME, value: LEAD_ID, url: origin },
    ]);
    const page = await newTestBrowserPage(context);
    page.on("pageerror", (error) => pageErrors.push(error.message));
    await page.route(`${origin}/page`, (route) =>
      route.fulfill({
        contentType: "text/html",
        body: `<body data-channel="${job.channel}">Job<script>globalThis.process = { env: {} };</script><script type="module" src="/page.js"></script></body>`,
      }),
    );
    await page.route(`${origin}/page.js`, (route) =>
      route.fulfill({ contentType: "text/javascript", body: bundle }),
    );
    await page.route(`${origin}/job`, (route) => {
      job.reads++;
      return route.fulfill({ json: { status: job.status } });
    });
    await page.route(`${origin}/other`, (route) =>
      route.fulfill({ status: 204 }),
    );
    await prepare(page, job);
    await page.goto(`${origin}/page`);
    await page.waitForSelector('body[data-status="pending"]');
    return { page, job };
  }

  /** Isolate WebSocket recovery while preserving the independent hub check. */
  async function blockEventStreamTransport(page: Page): Promise<void> {
    await page.route(/\/ws\/events\?/, (route) =>
      new URL(route.request().url()).searchParams.get(EVENT_STREAM_ID_PARAM) ===
      LINE_CHECK_STREAM_ID
        ? route.continue()
        : route.abort(),
    );
  }

  /** Store the result, then send its event once. */
  function complete(job: Job): void {
    job.status = "completed";
    getLocalBroadcast()?.broadcastToAll(job.channel, "__event__", {
      endpointPath: ["recovery-test"],
      endpointMethod: "GET",
      eventName: "job-done",
      responseData: undefined,
      requestData: undefined,
      urlPathParams: {},
      payload: { status: "completed" },
      channel: job.channel,
    });
  }

  it("on a network that blocks WebSockets and holds streaming responses", async () => {
    const { page, job } = await openJobPage(async (target, state) => {
      await target.addInitScript(() => {
        class HungUpgrade extends EventTarget {
          readyState = 0;
          send(): void {}
          close(code = 1000, reason = ""): void {
            this.readyState = 3;
            queueMicrotask(() =>
              this.dispatchEvent(new CloseEvent("close", { code, reason })),
            );
          }
        }
        Object.defineProperty(globalThis, "WebSocket", { value: HungUpgrade });
      });
      await target.route(/\/ws\/events\?/, async (route) => {
        const request = route.request();
        if (request.method() === "GET" && !request.url().includes("lp=1")) {
          return; // held: no byte ever reaches the page
        }
        state.polls++;
        await route.continue();
      });
    });
    expect(job.polls).toBe(0);
    const startedAt = Date.now();
    complete(job);

    await page.waitForSelector('body[data-status="completed"]', {
      timeout: 30_000,
    });
    // Both blocked transports are given up on proof, not on their full budget.
    expect(Date.now() - startedAt).toBeLessThan(15_000);
    expect(job.reads).toBe(2);
    expect(job.polls).toBeGreaterThan(0);
    await page.waitForSelector('body[data-mode="long-poll"]');

    // The poll carries live events from here on.
    job.status = "pending";
    await page.evaluate(() => {
      document.body.dataset["status"] = "pending";
    });
    complete(job);
    await page.waitForSelector('body[data-status="completed"]', {
      timeout: 5_000,
    });
    expect(job.reads).toBe(2);
    expect(pageErrors).toEqual([]);
    await page.context().close();
  }, 60_000);

  it("when the connection drops while the job ends", async () => {
    let down = false;
    const { page, job } = await openJobPage(async (target) => {
      await blockEventStreamTransport(target);
      await target.route(/\/(job|other)$/, (route) =>
        down ? route.abort("internetdisconnected") : route.fallback(),
      );
    });
    // Subscribed over the WebSocket before the drop.
    const subscribeDeadline = Date.now() + 10_000;
    while (
      getLocalBroadcast()?.isChannelLive(job.channel) !== true &&
      Date.now() < subscribeDeadline
    ) {
      await page.waitForTimeout(50);
    }
    expect(getLocalBroadcast()?.isChannelLive(job.channel)).toBe(true);
    await page.waitForTimeout(500);
    await page.waitForSelector('body[data-transport="websocket"]');
    const readsBefore = job.reads;

    down = true;
    line?.cut();
    complete(job);
    await page.waitForTimeout(8_000);
    expect(await page.getAttribute("body", "data-status")).toBe("pending");
    down = false;
    line?.restore();

    await page.waitForSelector('body[data-status="completed"]', {
      timeout: 20_000,
    });
    // Replayed by the hub from the page's cursor: no second read needed.
    expect(job.reads).toBe(readsBefore);
    expect(pageErrors).toEqual([]);
    await page.context().close();
  }, 60_000);

  it("when the open socket went silent and the user acts on the page", async () => {
    const frames: string[] = [];
    let sockets = 0;
    const { page, job } = await openJobPage(async (target) => {
      // An HTTP answer during the upgrade starts an event stream next to it,
      // and either can win. These cases are about a WebSocket.
      await blockEventStreamTransport(target);
      target.on("websocket", (socket) => {
        if (isLineCheck(socket.url())) {
          return;
        }
        sockets++;
        socket.on("framesent", ({ payload }) => frames.push(`> ${payload}`));
        socket.on("framereceived", ({ payload }) =>
          frames.push(`< ${payload}`),
        );
      });
    });
    await page.waitForSelector('body[data-transport="websocket"]');
    await page.waitForTimeout(1_000);

    // On a live socket the check costs one question and one answer.
    const before = frames.length;
    await page.click("body");
    await page.waitForSelector('body[data-check="answered"]');
    const cost = frames.slice(before);
    expect(cost.filter((frame) => frame.startsWith(">"))).toHaveLength(1);
    expect(cost.filter((frame) => frame.startsWith("<"))).toHaveLength(1);
    // An idle page asks nothing: only the hub's heartbeat every 20 s.
    const idle = frames.length;
    await page.waitForTimeout(6_000);
    expect(frames.slice(idle).filter((f) => f.startsWith(">"))).toEqual([]);

    line?.freeze();
    complete(job);
    await page.waitForTimeout(1_000);
    expect(await page.getAttribute("body", "data-status")).toBe("pending");
    expect(sockets).toBe(1);
    const actedAt = Date.now();
    await page.click("body");
    await page.waitForSelector('body[data-status="completed"]', {
      timeout: 30_000,
    });
    // The heartbeat deadline alone would take 65 s.
    expect(Date.now() - actedAt).toBeLessThan(12_000);
    expect(await page.getAttribute("body", "data-check")).toBe("socket-lost");
    expect(sockets).toBe(2);
    expect(job.reads).toBe(1);
    expect(pageErrors).toEqual([]);
    await page.context().close();
  }, 60_000);

  it("when the open socket goes silent during an answer and the user only reads", async () => {
    let sockets = 0;
    const { page, job } = await openJobPage(async (target) => {
      // An HTTP answer during the upgrade starts an event stream next to it,
      // and either can win. These cases are about a WebSocket.
      await blockEventStreamTransport(target);
      target.on("websocket", (socket) => {
        if (!isLineCheck(socket.url())) {
          sockets++;
        }
      });
    });
    await page.waitForSelector('body[data-transport="websocket"]');
    await page.keyboard.press("a");
    await page.waitForSelector('body[data-awaiting="yes"]');
    line?.freeze();
    complete(job);
    const silentAt = Date.now();
    await page.waitForSelector('body[data-status="completed"]', {
      timeout: 60_000,
    });
    // One overdue heartbeat and one unanswered question, not three heartbeats.
    expect(Date.now() - silentAt).toBeLessThan(45_000);
    expect(sockets).toBe(2);
    expect(job.reads).toBe(1);
    expect(pageErrors).toEqual([]);
    await page.context().close();
  }, 90_000);
});

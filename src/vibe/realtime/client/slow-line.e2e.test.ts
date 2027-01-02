/**
 * E2E: a slow, stalling or lost line, and a hub that restarts. A healthy
 * connection is not replaced because the line pauses, no text is lost or
 * doubled, and a page someone looks at is back within seconds.
 *
 * Real Chromium, real browser client, real Bun hub behind a line that can be
 * throttled, stalled and cut. No dev server and no model call.
 */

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
import { LIVE_TEXT_WRITE_INTERVAL_MS } from "../../unified-ui/hooks/live-text";
import {
  EVENT_STREAM_ACK_PARAM,
  LINE_CHECK_STREAM_ID,
} from "../core/event-stream";
import { getLocalBroadcast } from "../core/local-broadcast";
import {
  startWebSocketServer,
  type WebSocketServerHandle,
} from "../server/server";
import { freePort, type Line, openLine } from "./slow-line.line";

const LEAD_ID = crypto.randomUUID();
const testLogger = createEndpointLogger(false, defaultLocale);
const PAGE_ENTRY = `${import.meta.dir}/slow-line.page.ts`;

interface Job {
  channel: string;
  status: "pending" | "completed";
  reads: number;
  polls: number;
  /** Everything the job wrote so far. */
  text: string;
  /** What a read returns: stored once per write interval, as the app does. */
  storedText: string;
  storeTimer: ReturnType<typeof setTimeout> | null;
}

const isLineCheck = (url: string): boolean =>
  new URL(url).searchParams.get("streamId") === LINE_CHECK_STREAM_ID;

/** Opens a stream or long poll. A follow-up poll has an id too, and the ack. */
const opensConnection = (url: URL): boolean =>
  url.searchParams.has("requestId") &&
  !url.searchParams.has(EVENT_STREAM_ACK_PARAM);

describe("E2E: slow, stalling and lost lines", () => {
  let browser: Browser;
  let server: WebSocketServerHandle | null = null;
  let line: Line | null = null;
  let origin = "";
  let hubPort = 0;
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
    hubPort = port;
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

  // A failed case must not leave its pages to talk into the next one.
  afterEach(async () => {
    await Promise.all(browser.contexts().map((context) => context.close()));
  });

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
      text: "",
      storedText: "",
      storeTimer: null,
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
      if (line?.isCut() === true) {
        return route.abort("connectionrefused");
      }
      job.reads++;
      return route.fulfill({
        json: { status: job.status, text: job.storedText },
      });
    });
    await page.route(`${origin}/stop`, (route) => {
      if (line?.isCut() === true) {
        return route.abort("connectionrefused");
      }
      finish(job);
      return route.fulfill({ status: 204 });
    });
    await page.route(`${origin}/other`, (route) =>
      route.fulfill({ status: 204 }),
    );
    await prepare(page, job);
    await page.goto(`${origin}/page`);
    await page.waitForSelector('body[data-status="pending"]');
    return { page, job };
  }

  function broadcast(
    job: Job,
    eventName: string,
    payload: Record<string, string | number>,
  ): void {
    getLocalBroadcast()?.broadcastToAll(job.channel, "__event__", {
      endpointPath: ["recovery-test"],
      endpointMethod: "GET",
      eventName,
      responseData: undefined,
      requestData: undefined,
      urlPathParams: {},
      payload,
      channel: job.channel,
    });
  }

  function send(job: Job, token: number, pad = 40): void {
    const offset = job.text.length;
    job.text += `${String(token)},`;
    job.storeTimer ??= setTimeout(() => {
      job.storeTimer = null;
      job.storedText = job.text;
    }, LIVE_TEXT_WRITE_INTERVAL_MS);
    broadcast(job, "token", { token, offset, pad: "x".repeat(pad) });
  }

  /** The answer ends: its whole text is stored, then the page is told. */
  function finish(job: Job): void {
    job.storedText = job.text;
    job.status = "completed";
    broadcast(job, "done", { status: "completed" });
  }
  type Transport = "websocket" | "event-stream" | "long-poll";
  type Rule = "send-or-stop" | "reading";

  async function run(
    transport: Transport,
    rule: Rule,
    scenario: "throttled" | "stall" | "large",
  ): Promise<void> {
    line?.limit(null);
    let sockets = 0;
    const { page, job } = await openJobPage(async (target) => {
      // The question to the hub has a socket of its own and replaces nothing.
      target.on("websocket", (socket) => {
        if (!isLineCheck(socket.url())) sockets++;
      });
      if (transport === "websocket") {
        // Only the question whether the hub answers passes beside the socket.
        await target.route(/\/ws\/events\?/, (route) =>
          isLineCheck(route.request().url()) ? route.continue() : route.abort(),
        );
        return;
      }
      await target.addInitScript(() => {
        class Hung extends EventTarget {
          readyState = 0;
          send(): void {}
          close(code = 1000, reason = ""): void {
            this.readyState = 3;
            queueMicrotask(() =>
              this.dispatchEvent(new CloseEvent("close", { code, reason })),
            );
          }
        }
        Object.defineProperty(globalThis, "WebSocket", { value: Hung });
      });
      await target.route(/\/ws\/events\?/, async (route) => {
        const url = new URL(route.request().url());
        if (route.request().method() === "GET") {
          if (transport === "long-poll" && !url.searchParams.has("lp")) {
            return; // held: no byte ever reaches the page
          }
          if (opensConnection(url)) {
            sockets++;
          }
        }
        await route.continue();
      });
    });
    await page.waitForSelector(
      transport === "websocket"
        ? 'body[data-transport="websocket"]'
        : 'body[data-transport="event-stream"]',
      { timeout: 40_000 },
    );
    const until = Date.now() + 15_000;
    while (
      getLocalBroadcast()?.isChannelLive(job.channel) !== true &&
      Date.now() < until
    )
      await page.waitForTimeout(50);
    await page.waitForTimeout(1_000);
    const before = sockets;
    if (rule === "reading") await page.keyboard.press("a");
    const act = async (): Promise<void> => {
      if (rule === "send-or-stop")
        await page.evaluate(() => document.body.click());
    };
    let next = 0;
    const t0 = Date.now();
    let replacedAt = -1;
    const watch = setInterval(() => {
      if (sockets > before && replacedAt < 0) replacedAt = Date.now() - t0;
    }, 100);
    if (scenario === "throttled") {
      line?.limit(3_000);
      while (Date.now() - t0 < 50_000) {
        send(job, next++);
        if (next % 40 === 0) await act();
        await page.waitForTimeout(250);
      }
    } else if (scenario === "stall") {
      // Text pauses (a tool runs); the stall covers one heartbeat.
      send(job, next++);
      await page.waitForTimeout(rule === "reading" ? 15_500 : 2_000);
      line?.stall(rule === "reading" ? 18_000 : 10_000);
      await act();
      for (let i = 0; i < 60; i++) {
        if (i % 5 === 0) send(job, next++);
        await page.waitForTimeout(500);
      }
    } else {
      line?.limit(6_000);
      send(job, next++);
      send(job, next++, 180_000);
      await page.waitForTimeout(1_000);
      await act();
      for (let i = 0; i < 70; i++) {
        if (i % 5 === 0) send(job, next++);
        await page.waitForTimeout(500);
      }
    }
    line?.limit(null);
    const want = Array.from({ length: next }, (_, i) => i).join(",");
    const end = Date.now() + 40_000;
    while (
      (await page.getAttribute("body", "data-tokens")) !== want &&
      Date.now() < end
    )
      await page.waitForTimeout(200);
    clearInterval(watch);
    const got = ((await page.getAttribute("body", "data-tokens")) ?? "")
      .split(",")
      .map(Number);
    expect(got).toEqual(Array.from({ length: next }, (_, index) => index));
    const result = `${transport} ${rule} ${scenario}: replaced ${String(sockets - before)}x, first after ${String(replacedAt)} ms`;
    // A message the line needs 30 s for can look like a dead socket once.
    expect(sockets - before, result).toBeLessThanOrEqual(
      scenario === "large" ? 1 : 0,
    );
    expect(pageErrors).toEqual([]);
    await page.context().close();
  }
  for (const transport of ["websocket", "event-stream", "long-poll"] as const)
    for (const rule of ["send-or-stop", "reading"] as const)
      for (const scenario of ["throttled", "stall", "large"] as const)
        it(
          `${transport} ${rule} ${scenario}`,
          () => run(transport, rule, scenario),
          180_000,
        );

  async function openLivePage(
    prepare: (page: Page) => Promise<void> = async () => undefined,
  ): Promise<{ page: Page; job: Job }> {
    line?.limit(null);
    const opened = await openJobPage(prepare);
    const until = Date.now() + 20_000;
    while (
      getLocalBroadcast()?.isChannelLive(opened.job.channel) !== true &&
      Date.now() < until
    ) {
      await opened.page.waitForTimeout(50);
    }
    await opened.page.waitForTimeout(500);
    return opened;
  }
  const receives = (
    page: Page,
    token: number,
    timeout: number,
  ): Promise<void> =>
    page
      .waitForFunction(
        (wanted) =>
          (document.body.dataset["tokens"] ?? "").split(",").includes(wanted),
        String(token),
        { timeout, polling: 50 },
      )
      .then(() => undefined);

  it("a quiet, healthy page is never replaced and asks at most once per heartbeat, on any transport", async () => {
    line?.limit(null);
    const transports: Transport[] = ["websocket", "event-stream", "long-poll"];
    const watched = await Promise.all(
      transports.map(async (transport) => {
        let connections = 0;
        let checks = 0;
        const sent: string[] = [];
        const { page, job } = await openJobPage(async (target) => {
          target.on("websocket", (socket) => {
            if (isLineCheck(socket.url())) {
              checks++;
              return;
            }
            connections++;
            socket.on("framesent", ({ payload }) =>
              sent.push(`${String(Date.now())} ${String(payload)}`),
            );
          });
          if (transport !== "websocket") {
            await target.addInitScript(() => {
              class Hung extends EventTarget {
                readyState = 0;
                send(): void {}
                close(code = 1000, reason = ""): void {
                  this.readyState = 3;
                  queueMicrotask(() =>
                    this.dispatchEvent(
                      new CloseEvent("close", { code, reason }),
                    ),
                  );
                }
              }
              Object.defineProperty(globalThis, "WebSocket", { value: Hung });
            });
          }
          await target.route(/\/ws\/events\?/, async (route) => {
            const request = route.request();
            const url = new URL(request.url());
            if (url.searchParams.get("streamId") === "line-check") {
              checks++;
            } else if (transport === "websocket") {
              await route.abort();
              return;
            } else if (request.method() === "POST") {
              sent.push(`${String(Date.now())} ${request.postData() ?? ""}`);
            } else if (
              transport === "long-poll" &&
              !url.searchParams.has("lp")
            ) {
              return;
            } else if (opensConnection(url)) {
              connections++;
            }
            await route.continue();
          });
        });
        await page.waitForSelector(
          transport === "websocket"
            ? 'body[data-transport="websocket"]'
            : 'body[data-transport="event-stream"]',
          { timeout: 40_000 },
        );
        const until = Date.now() + 15_000;
        while (
          getLocalBroadcast()?.isChannelLive(job.channel) !== true &&
          Date.now() < until
        ) {
          await page.waitForTimeout(50);
        }
        await page.waitForTimeout(3_000);
        // An answer runs, but nothing is written for minutes: a slow tool.
        await page.keyboard.press("a");
        return {
          transport,
          page,
          job,
          sent,
          before: { connections, checks, sent: sent.length },
          now: () => ({ connections, checks, sent: sent.length }),
        };
      }),
    );
    await watched[0]?.page.waitForTimeout(240_000);
    for (const { transport, now, before, sent } of watched) {
      const after = now();
      // Never a line check: every question was answered on the connection.
      expect({ transport, ...after }).toEqual({
        transport,
        ...before,
        sent: after.sent,
      });
      expect(
        after.sent - before.sent,
        `${transport}\n${sent.join("\n")}`,
      ).toBeLessThanOrEqual(13);
    }
    for (const { job } of watched) {
      send(job, 1);
    }
    await Promise.all(watched.map(({ page }) => receives(page, 1, 5_000)));
    await Promise.all(watched.map(({ page }) => page.context().close()));
  }, 330_000);

  // A page picks the event stream when its WebSocket is slow to open. It asks
  // in requests of its own, so the hub hears it although the stream is dead.
  it.each<Transport>(["websocket", "event-stream"])(
    "someone reading an answer over %s gets the text within 22 s when the connection dies unnoticed",
    async (transport) => {
      const { page, job } = await openLivePage(async (target) => {
        if (transport === "event-stream") {
          await target.addInitScript(() => {
            class Refused extends EventTarget {
              readyState = 0;
              constructor() {
                super();
                setTimeout(() => {
                  this.readyState = 3;
                  this.dispatchEvent(new CloseEvent("close", { code: 1006 }));
                }, 0);
              }
              send(): void {}
              close(): void {}
            }
            Object.defineProperty(globalThis, "WebSocket", { value: Refused });
          });
        }
      });
      await page.keyboard.press("a");
      send(job, 1);
      await receives(page, 1, 5_000);
      const diedAt = Date.now();
      if (transport === "event-stream") {
        line?.freezeStreams();
      } else {
        line?.freeze();
      }
      send(job, 2);
      await receives(page, 2, 40_000);
      const took = Date.now() - diedAt;
      expect(took, `text after ${String(took)} ms`).toBeLessThanOrEqual(22_000);
      await page.context().close();
    },
    90_000,
  );

  it("a page someone looks at is back within 10 s after a long cut", async () => {
    const { page, job } = await openLivePage();
    line?.cut();
    // Long enough to use up every fast retry.
    await page.waitForTimeout(45_000);
    send(job, 0);
    line?.restore();
    const backAt = Date.now();
    await receives(page, 0, 60_000);
    expect(Date.now() - backAt).toBeLessThan(10_000);
    expect(pageErrors).toEqual([]);
    await page.context().close();
  }, 150_000);

  it("a click or key press brings the page back at once", async () => {
    const { page, job } = await openLivePage();
    line?.cut();
    await page.waitForTimeout(45_000);
    send(job, 0);
    line?.restore();
    const backAt = Date.now();
    await page.keyboard.press("b");
    await receives(page, 0, 60_000);
    expect(Date.now() - backAt).toBeLessThan(2_000);
    await page.context().close();
  }, 150_000);

  it("after a hub restart every page is back within 10 s, not all at once", async () => {
    const pages = await Promise.all(
      Array.from({ length: 10 }, () => openLivePage()),
    );
    const port = hubPort;
    server?.stop();
    line?.cut();
    await pages[0]?.page.waitForTimeout(45_000);
    server = startWebSocketServer({
      port,
      logger: createEndpointLogger(false, defaultLocale),
      hostname: "127.0.0.1",
    });
    line?.restore();
    const upAt = Date.now();
    const backAfter = await Promise.all(
      pages.map(async ({ page, job }) => {
        // Back is a page that shows text, not a hub that remembers a channel.
        for (let token = 0; Date.now() - upAt < 60_000; token++) {
          send(job, token);
          await page.waitForTimeout(50);
          if (await page.getAttribute("body", "data-tokens")) {
            break;
          }
        }
        return Date.now() - upAt;
      }),
    );
    const times = backAfter.join(", ");
    expect(Math.max(...backAfter), times).toBeLessThan(10_000);
    expect(
      Math.max(...backAfter) - Math.min(...backAfter),
      times,
    ).toBeGreaterThan(1_000);
    await Promise.all(pages.map(({ page }) => page.context().close()));
  }, 200_000);

  /**
   * The realistic wake and network cases: an answer runs (a token every
   * 300 ms), the line breaks the way the device would break it, and the page
   * must show the whole text again without a reload, nothing missing, nothing
   * twice. `finishAfterMs` ends the answer while the page is away.
   */
  async function scenario(
    name: string,
    outage: (page: Page, job: Job) => Promise<void>,
    wake: (page: Page, job: Job) => Promise<void>,
    options: {
      readOnly?: boolean;
      finishAfterMs?: number;
      backWithinMs?: number;
    } = {},
  ): Promise<void> {
    const { page, job } = await openLivePage();
    if (options.readOnly === true) {
      await page.keyboard.press("a");
    }
    let next = 0;
    const ticker = setInterval(() => {
      if (job.status === "pending") {
        send(job, next++);
      }
    }, 300);
    const finishTimer =
      options.finishAfterMs === undefined
        ? undefined
        : setTimeout(() => finish(job), options.finishAfterMs);
    try {
      await receives(page, 1, 10_000);
      await outage(page, job);
      const wokeAt = Date.now();
      const sentBefore = next - 1;
      await wake(page, job);
      await receives(page, sentBefore, 120_000);
      const resumedMs = Date.now() - wokeAt;
      // Text must be whole while the answer still runs, not only at its end.
      await page.waitForFunction(
        (from) => {
          const shown = (document.body.dataset["tokens"] ?? "").split(",");
          return (
            shown.length > from &&
            shown.every((value, index) => value === String(index))
          );
        },
        sentBefore,
        { timeout: 60_000, polling: 50 },
      );
      const wholeMs = Date.now() - wokeAt;
      clearInterval(ticker);
      if (options.finishAfterMs !== undefined) {
        expect(job.status).toBe("completed");
        await page.waitForSelector('body[data-status="completed"]', {
          timeout: 10_000,
        });
      }
      const want = job.text.replace(/,$/, "");
      const end = Date.now() + 10_000;
      while (
        (await page.getAttribute("body", "data-tokens")) !== want &&
        Date.now() < end
      ) {
        await page.waitForTimeout(100);
      }
      const row = `${name}: resumed ${String(resumedMs)} ms, whole ${String(wholeMs)} ms, transport ${(await page.getAttribute("body", "data-transport")) ?? ""}, reads ${String(job.reads)}`;
      testLogger.info(row);
      expect(await page.getAttribute("body", "data-tokens"), row).toBe(want);
      expect(resumedMs, row).toBeLessThan(30_000);
      expect(wholeMs, row).toBeLessThan(options.backWithinMs ?? 32_000);
      expect(pageErrors).toEqual([]);
    } finally {
      clearInterval(ticker);
      clearTimeout(finishTimer);
      await page.context().close();
    }
  }

  const chromeFreeze = async (page: Page, frozen: boolean): Promise<void> => {
    const cdp = await page.context().newCDPSession(page);
    await cdp.send("Page.enable");
    await cdp.send("Page.setWebLifecycleState", {
      state: frozen ? "frozen" : "active",
    });
  };

  it(
    "(a) frozen tab, socket dropped meanwhile, then woken",
    () =>
      scenario(
        "frozen-10min",
        async (page) => {
          await chromeFreeze(page, true);
          line?.cut();
          await new Promise((resolve) =>
            setTimeout(
              resolve,
              Number(process.env["WAKE_FREEZE_MS"] ?? 600_000),
            ),
          );
          line?.restore();
        },
        (page) => chromeFreeze(page, false),
      ),
    760_000,
  );

  it(
    "(b) network off 2 minutes, then on",
    () =>
      scenario(
        "offline-2min",
        async (page) => {
          await page.context().setOffline(true);
          await page.waitForTimeout(120_000);
        },
        (page) => page.context().setOffline(false),
      ),
    200_000,
  );

  it(
    "(b2) network off 3 minutes, the answer ends meanwhile",
    () =>
      scenario(
        "offline-3min-finished",
        async (page) => {
          await page.context().setOffline(true);
          line?.cut();
          await page.waitForTimeout(180_000);
          line?.restore();
        },
        (page) => page.context().setOffline(false),
        { finishAfterMs: 20_000 },
      ),
    260_000,
  );

  // The browser never says "offline": the line just carries nothing for 40
  // minutes, as in a dead spot. Meanwhile the hub drops what it could replay.
  it(
    "(g) the line is dead for 40 minutes, then works, nobody touches the page",
    () =>
      scenario(
        "line-dead-40min",
        async () => {
          line?.swallow(true);
          await new Promise((resolve) => setTimeout(resolve, 40 * 60_000));
        },
        async () => {
          line?.swallow(false);
          await Promise.resolve();
        },
        { backWithinMs: 15_000 },
      ),
    45 * 60_000,
  );

  it("(f) Stop on a connection that died unnoticed", async () => {
    const { page, job } = await openLivePage();
    let next = 0;
    const ticker = setInterval(() => {
      if (job.status === "pending") {
        send(job, next++);
      }
    }, 300);
    try {
      await receives(page, 3, 10_000);
      line?.freeze();
      await page.waitForTimeout(2_000);
      const stoppedAt = Date.now();
      await page.keyboard.press("s");
      await page.waitForSelector('body[data-status="completed"]', {
        timeout: 30_000,
      });
      const took = `Stop shown after ${String(Date.now() - stoppedAt)} ms`;
      testLogger.info(took);
      expect(Date.now() - stoppedAt, took).toBeLessThan(15_000);
      expect(await page.getAttribute("body", "data-tokens"), took).toBe(
        job.text.replace(/,$/, ""),
      );
    } finally {
      clearInterval(ticker);
      await page.context().close();
    }
  }, 90_000);

  it(
    "(c) network change, old sockets hang silently",
    () =>
      scenario(
        "network-change-silent",
        async () => {
          line?.freeze();
        },
        async (page) => {
          await page.evaluate(() => window.dispatchEvent(new Event("online")));
        },
      ),
    120_000,
  );

  it(
    "(c2) network change, old sockets hang silently, reading only",
    () =>
      scenario(
        "network-change-silent-reading",
        async () => {
          line?.freeze();
        },
        async (page) => {
          await page.evaluate(() => window.dispatchEvent(new Event("online")));
        },
        { readOnly: true },
      ),
    120_000,
  );

  it(
    "(d) server gone 20 s, then back",
    () =>
      scenario(
        "server-20s",
        async () => {
          const port = hubPort;
          server?.stop();
          line?.cut();
          await new Promise((resolve) => setTimeout(resolve, 20_000));
          server = startWebSocketServer({
            port,
            logger: createEndpointLogger(false, defaultLocale),
            hostname: "127.0.0.1",
          });
          line?.restore();
        },
        async () => undefined,
      ),
    150_000,
  );

  it(
    "(d2) server gone 20 s, the answer ends meanwhile",
    () =>
      scenario(
        "server-20s-finished",
        async () => {
          const port = hubPort;
          server?.stop();
          line?.cut();
          await new Promise((resolve) => setTimeout(resolve, 20_000));
          server = startWebSocketServer({
            port,
            logger: createEndpointLogger(false, defaultLocale),
            hostname: "127.0.0.1",
          });
          line?.restore();
        },
        async () => undefined,
        { finishAfterMs: 12_000 },
      ),
    150_000,
  );

  it(
    "(e) WebSocket handshakes hang while HTTP works",
    () =>
      scenario(
        "ws-hangs-http-works",
        async () => {
          line?.hangUpgrades(true);
          line?.cut();
          line?.restore();
          await new Promise((resolve) => setTimeout(resolve, 500));
        },
        async () => undefined,
      ).finally(() => line?.hangUpgrades(false)),
    150_000,
  );

  /** What the browser tells a page that leaves or returns to the screen. */
  const show = (page: Page, visible: boolean): Promise<void> =>
    page.evaluate((state) => {
      Object.defineProperty(document, "visibilityState", {
        configurable: true,
        value: state,
      });
      document.dispatchEvent(new Event("visibilitychange"));
    }, visible ? "visible" : "hidden");

  // A woken radio or a far, lossy line needs longer for a new connection than
  // our deadline for the first attempt after a return (4 s).
  it.each([6_000, 16_000])(
    "a tab that returns on a line needing %i ms per connection is back on its first attempt",
    async (openingMs) => {
      const sockets: { openedAt: number; closedAt: number | null }[] = [];
      let watching = false;
      let subscribes = 0;
      const countSubscribes = (payload: string): void => {
        subscribes += watching
          ? payload.split(/\\?"type\\?":\\?"subscribe\\?"/).length - 1
          : 0;
      };
      const { page, job } = await openLivePage(async (target) => {
        target.on("websocket", (socket) => {
          if (isLineCheck(socket.url())) {
            return;
          }
          const entry = { openedAt: Date.now(), closedAt: null };
          sockets.push(entry);
          socket.on("framesent", ({ payload }) =>
            countSubscribes(String(payload)),
          );
          socket.on("close", () => {
            Object.assign(entry, { closedAt: Date.now() });
          });
        });
        target.on("request", (request) => {
          if (request.method() === "POST") {
            countSubscribes(request.postData() ?? "");
          }
        });
      });
      send(job, 1);
      await receives(page, 1, 5_000);
      await show(page, false);
      line?.cut();
      await page.waitForTimeout(2_000);
      line?.restore();
      line?.slowOpening(openingMs);
      // Answered beside the line, they would prove a path that is not there.
      await page.route(/\/(?:job|other)$/, (route) => route.abort());
      try {
        send(job, 2);
        watching = true;
        const shownAt = Date.now();
        await show(page, true);
        await receives(page, 2, 60_000).catch(() => undefined);
        const tookMs = Date.now() - shownAt;
        const attempts = sockets
          .filter(({ openedAt }) => openedAt >= shownAt)
          .map(
            ({ openedAt, closedAt }) =>
              `${String(openedAt - shownAt)}-${closedAt === null ? "" : String(closedAt - shownAt)}`,
          )
          .join(", ");
        const row = `opening ${String(openingMs)} ms: text after ${String(tookMs)} ms, WebSockets [${attempts}], subscribes ${String(subscribes)}`;
        testLogger.info(row);
        await page.waitForTimeout(6_000);
        expect(tookMs, row).toBeLessThan(openingMs + 2_500);
        expect(subscribes, row).toBe(1);
        expect(pageErrors).toEqual([]);
      } finally {
        line?.slowOpening(0);
        await page.context().close();
      }
    },
    120_000,
  );

  it("a restart on a slow line makes no wave: each page tries its two transports once", async () => {
    const tries = new Map<Page, number>();
    const pages = await Promise.all(
      Array.from({ length: 12 }, () =>
        openLivePage(async (target) => {
          const count = (): void => {
            tries.set(target, (tries.get(target) ?? 0) + 1);
          };
          target.on("websocket", (socket) => {
            if (!isLineCheck(socket.url())) count();
          });
          target.on("request", (request) => {
            const url = new URL(request.url());
            if (url.pathname === "/ws/events" && opensConnection(url)) count();
          });
        }),
      ),
    );
    tries.clear();
    line?.slowOpening(7_000);
    // Answered beside the line, they would prove a path that is not there.
    await Promise.all(
      pages.map(({ page }) =>
        page.route(/\/(?:job|other)$/, (route) => route.abort()),
      ),
    );
    try {
      const startedAt = Date.now();
      line?.cut();
      line?.restore();
      for (const { job } of pages) {
        send(job, 0);
      }
      await Promise.all(pages.map(({ page }) => receives(page, 0, 30_000)));
      const tookMs = Date.now() - startedAt;
      await pages[0]?.page.waitForTimeout(8_000);
      const counts = pages.map(({ page }) => tries.get(page) ?? 0);
      const row = `12 pages back after ${String(tookMs)} ms, attempts per page ${counts.join(" ")}`;
      testLogger.info(row);
      expect(tookMs, row).toBeLessThan(12_000);
      expect(Math.max(...counts), row).toBeLessThanOrEqual(2);
      expect(pageErrors).toEqual([]);
    } finally {
      line?.slowOpening(0);
      await Promise.all(pages.map(({ page }) => page.context().close()));
    }
  }, 120_000);

  // RFC 6455, 4.1: one handshake per address at a time. It decides what a
  // second attempt may be: a WebSocket would wait behind the one that hangs.
  it.each(["chromium", "firefox"] as const)(
    "%s starts a second WebSocket handshake only after the first has ended",
    async (name) => {
      // Firefox has no CDP guard: behind this proxy only this machine answers.
      const own =
        name === "firefox"
          ? await firefox.launch({
              proxy: { server: "http://127.0.0.1:9", bypass: "127.0.0.1" },
            })
          : browser;
      const context = await own.newContext();
      try {
        const page =
          name === "firefox"
            ? await context.newPage()
            : await newTestBrowserPage(context);
        await page.route(`${origin}/page`, (route) =>
          route.fulfill({ contentType: "text/html", body: "<body>Page" }),
        );
        await page.goto(`${origin}/page`);
        line?.hangUpgrades(true);
        const before = line?.upgrades() ?? 0;
        const openSocket = (): Promise<void> =>
          page.evaluate((url) => {
            const socket = new WebSocket(url);
            Object.assign(window, { first: Object(window).first ?? socket });
          }, `${origin.replace("http", "ws")}/ws?requestId=lock-test`);
        await openSocket();
        await page.waitForTimeout(1_000);
        await openSocket();
        await page.waitForTimeout(3_000);
        const whileHanging = (line?.upgrades() ?? 0) - before;
        await page.evaluate(() => Object(window).first.close());
        await page.waitForTimeout(2_000);
        const afterClose = (line?.upgrades() ?? 0) - before;
        testLogger.info(
          `${name}: ${String(whileHanging)} upgrades while the first hangs, ${String(afterClose)} after its close`,
        );
        expect([whileHanging, afterClose]).toEqual([1, 2]);
      } finally {
        line?.hangUpgrades(false);
        await context.close();
        if (own !== browser) {
          await own.close();
        }
      }
    },
    60_000,
  );
});

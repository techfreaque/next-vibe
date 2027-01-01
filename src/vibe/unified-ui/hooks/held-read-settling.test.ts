/** What a held lost read turns out to be once its view or its page is gone. */
import { afterEach, beforeEach, describe, expect, it, jest } from "bun:test";

import creditsDefinition from "@/credits/definition";
import logoutDefinition from "@/user/private/logout/definition";

import type { CreateApiEndpointAny } from "../../core/definition/endpoint-base";
import {
  recordBrowserEdgeResponse,
  recordBrowserSocketRead,
  recordBrowserTransportFailure,
  resetBrowserTransportEvidenceForTests,
} from "../../logger/browser-transport-evidence";
import { OperationalOutcome } from "../../logger/operational-outcomes";
import { pageLifecycle } from "../../logger/page-lifecycle";
import type { EndpointLogger, LoggerMetadata } from "../../logger/types";

const saved = ["window", "document", "fetch"].map(
  (name) => [name, Object.getOwnPropertyDescriptor(globalThis, name)] as const,
);
const savedOnline = Object.getOwnPropertyDescriptor(navigator, "onLine");
let page = new EventTarget();
let navigation = new EventTarget();
let rows: string[] = [];
let rowMetadata: LoggerMetadata[] = [];
const log =
  (level: string) =>
  (message: string, ...metadata: LoggerMetadata[]): void => {
    rows.push(`${level}: ${message}`);
    rowMetadata.push(...metadata);
  };
const logger: EndpointLogger = {
  isDebugEnabled: false,
  debug: () => undefined,
  info: log("info"),
  warn: log("warn"),
  vibe: () => undefined,
  error: log("error"),
};

beforeEach(() => {
  jest.useFakeTimers();
  page = new EventTarget();
  navigation = new EventTarget();
  rows = [];
  rowMetadata = [];
  const listeners = {
    addEventListener: page.addEventListener.bind(page),
    removeEventListener: page.removeEventListener.bind(page),
  };
  const define = (name: string, value: object): void => {
    Object.defineProperty(globalThis, name, {
      configurable: true,
      writable: true,
      value,
    });
  };
  define("document", { visibilityState: "visible", cookie: "", ...listeners });
  define("window", {
    location: {
      origin: "http://localhost",
      href: "http://localhost/en-GLOBAL/threads/incognito/abc",
      pathname: "/en-GLOBAL/threads/incognito/abc",
    },
    navigation,
    ...listeners,
  });
  define("fetch", () => Promise.reject(new TypeError("Load failed")));
  Object.defineProperty(navigator, "onLine", {
    configurable: true,
    value: true,
  });
  globalThis.__vibeLostReadReports = undefined;
  globalThis.__vibeLostReadPageWatch = undefined;
  pageLifecycle();
  resetBrowserTransportEvidenceForTests();
});

afterEach(() => {
  jest.useRealTimers();
  globalThis.__vibeLostReadReports = undefined;
  globalThis.__vibeLostReadPageWatch = undefined;
  for (const [name, descriptor] of saved) {
    if (descriptor) {
      Object.defineProperty(globalThis, name, descriptor);
    } else {
      Reflect.deleteProperty(globalThis, name);
    }
  }
  if (savedOnline) {
    Object.defineProperty(navigator, "onLine", savedOnline);
  } else {
    Reflect.deleteProperty(navigator, "onLine");
  }
});

async function read(signal?: AbortSignal): Promise<boolean> {
  const { callApi } = await import("./call-api");
  const result = await callApi<CreateApiEndpointAny>(
    creditsDefinition.GET,
    logger,
    {
      isPublic: true,
      leadId: "00000000-0000-4000-8000-000000000002",
      roles: [],
    },
    "en-GLOBAL",
    undefined,
    undefined,
    undefined,
    { refetchesOnReconnect: true, signal },
  );
  return result.success;
}

function leavePage(afterMs: number): void {
  jest.advanceTimersByTime(afterMs);
  page.dispatchEvent(
    Object.assign(new Event("pagehide"), { persisted: false }),
  );
}

const failed = "error: Endpoint transport failed: GET request";

// Prod alnFnL96Uy0GKg56, eW8QIy93gxBz_2ga: the page left before the resend of
// a logout or a setting was answered (next-page-write.ts).
describe("a write lost before its page left", () => {
  const left = `info: ${OperationalOutcome.HTTP_WRITE_LEFT_TO_NEXT_PAGE}`;
  const lost = "error: Endpoint transport failed: POST request";
  it.each([
    ["refused", true, 17, [left]],
    ["still running", true, 1_500, [left]],
    ["refused", false, 1_500, [lost]],
    ["still running", undefined, 17, [lost]],
  ])(
    "with its retry %s, left to the next page: %p, page left %i ms later",
    async (retry, wasLeft, afterMs, expected) => {
      let calls = 0;
      Object.defineProperty(globalThis, "fetch", {
        configurable: true,
        writable: true,
        value: (): Promise<Response> => {
          calls += 1;
          return calls === 1 || retry === "refused"
            ? Promise.reject(new TypeError("Failed to fetch"))
            : new Promise(() => undefined);
        },
      });
      const { callApi } = await import("./call-api");
      void callApi<CreateApiEndpointAny>(
        logoutDefinition.POST,
        logger,
        {
          isPublic: false,
          id: "00000000-0000-4000-8000-000000000001",
          leadId: "00000000-0000-4000-8000-000000000002",
          roles: [],
        },
        "en-GLOBAL",
        undefined,
        undefined,
        undefined,
        {
          retryPreRequestTransport: {
            idempotent: true,
            leftToNextPage:
              wasLeft === undefined ? undefined : (): boolean => wasLeft,
          },
        },
      );
      for (let turn = 0; turn < 200; turn += 1) {
        await Promise.resolve();
      }
      expect(calls).toBe(2);
      leavePage(afterMs);
      expect(rows).toEqual(expected);
    },
  );
});

describe("a lost read that was held", () => {
  it.each([
    [17, `info: ${OperationalOutcome.HTTP_READ_ABORTED_ON_PAGEHIDE}`],
    [1_500, failed],
  ])("is not dropped with its retry running %i ms later", async (ms, row) => {
    let calls = 0;
    Object.defineProperty(globalThis, "fetch", {
      configurable: true,
      writable: true,
      value: (): Promise<Response> => {
        calls += 1;
        return calls === 1
          ? Promise.reject(new TypeError("Load failed"))
          : new Promise(() => undefined);
      },
    });
    void read();
    for (let turn = 0; turn < 200; turn += 1) {
      await Promise.resolve();
    }
    expect(calls).toBe(2);
    leavePage(ms);
    expect(rows).toEqual([row]);
  });

  it.each([
    [200, `info: ${OperationalOutcome.HTTP_READ_ABORTED_ON_PAGEHIDE}`],
    [1_500, failed],
  ])("is judged when the page leaves %i ms later", async (afterMs, row) => {
    expect(await read()).toBe(false);
    expect(rows).toEqual([]);
    leavePage(afterMs);
    expect(rows).toEqual([row]);
    expect(rowMetadata).toContainEqual(
      expect.objectContaining({
        transportPagehideAfterFailureMs: afterMs,
        transportPagehidePersisted: false,
        lostReadSettledBy: "page-left",
      }),
    );
  });

  // Prod 42EF_zBN5UD9H2LQ: three reads cut 45 ms after a navigation started,
  // the next document took 1.07 s. A navigation inside the page or one that
  // was called off did not cut anything.
  it.each([
    ["to another document", `info: ${OperationalOutcome.HTTP_READ_ABORTED_ON_PAGEHIDE}`],
    ["inside the page", failed],
    ["called off", failed],
  ])("cut by a navigation %s", async (kind, row) => {
    const navigating = new AbortController();
    Object.defineProperty(globalThis, "fetch", {
      configurable: true,
      writable: true,
      value: (): Promise<Response> => {
        navigation.dispatchEvent(
          Object.assign(new Event("navigate"), {
            destination: { sameDocument: kind === "inside the page" },
            downloadRequest: null,
            signal: navigating.signal,
          }),
        );
        return Promise.reject(new TypeError("Load failed"));
      },
    });
    expect(await read()).toBe(false);
    if (kind === "called off") {
      navigating.abort();
    }
    leavePage(5_000);
    expect(rows).toEqual([row]);
  });

  // The answer had begun when the browser cut it. Then it refused the retry
  // itself: a navigation had started (prod YwB-86gPSe9f09dh). A retry that
  // took time was on the network, so that line is the failure.
  it.each([
    [0, 5_000, `info: ${OperationalOutcome.HTTP_READ_ABORTED_ON_PAGEHIDE}`],
    [0, 11_000, failed],
    [300, 5_000, failed],
  ])(
    "cut in its answer, retry lost after %i ms, page left %i ms later",
    async (retryMs, afterMs, row) => {
      let calls = 0;
      const fetchAnswer = (): Promise<Response> => {
        calls += 1;
        if (calls === 1) {
          const body = new ReadableStream({
            start: (stream) => stream.error(new TypeError("Load failed")),
          });
          return Promise.resolve(
            new Response(body, {
              headers: { "content-type": "application/json" },
            }),
          );
        }
        jest.setSystemTime(Date.now() + retryMs);
        return Promise.reject(new TypeError("Load failed"));
      };
      Object.defineProperty(globalThis, "fetch", {
        configurable: true,
        writable: true,
        value: fetchAnswer,
      });
      expect(await read()).toBe(false);
      expect(calls).toBe(2);
      leavePage(afterMs);
      expect(rows).toEqual([row]);
    },
  );

  // Prod uaFJD3Dx_KpOGALA 12-31, WebKit, which keeps no timing of a request it
  // cancels. Without an answer during the read, with a retry that was on the
  // network or with a page that stayed, the line is the failure.
  it.each([
    [488, 0, 100, `info: ${OperationalOutcome.HTTP_READ_ABORTED_ON_PAGEHIDE}`],
    [null, 0, 100, failed],
    [488, 300, 100, failed],
    [488, 0, 1_500, failed],
  ])(
    "lost at 750 ms, edge answered at %p, retry lost after %i ms, page left %i ms later",
    async (edgeAnsweredAt, retryMs, afterMs, row) => {
      let calls = 0;
      const wait = (ms: number): void => {
        jest.setSystemTime(Date.now() + ms);
      };
      Object.defineProperty(globalThis, "fetch", {
        configurable: true,
        writable: true,
        value: (): Promise<Response> => {
          calls += 1;
          if (calls > 1) {
            wait(retryMs);
          } else {
            if (edgeAnsweredAt !== null) {
              recordBrowserEdgeResponse({
                at: Date.now() + edgeAnsweredAt,
                node: "s1",
                status: 200,
                endpoint: "vibe/help-tool/GET",
                requestId: "another-request",
                edgeRequestId: null,
              });
            }
            wait(750);
          }
          return Promise.reject(new TypeError("Load failed"));
        },
      });
      // Right after the network came back a read waits before each of two retries.
      page.dispatchEvent(new Event("online"));
      let settled = false;
      const pending = read().finally(() => {
        settled = true;
      });
      for (let step = 0; step < 400 && !settled; step++) {
        for (let turn = 0; turn < 50; turn++) {
          await Promise.resolve();
        }
        if (!settled) {
          jest.advanceTimersByTime(50);
        }
      }
      expect(await pending).toBe(false);
      expect(calls).toBe(3);
      leavePage(afterMs);
      expect(rows).toEqual([row]);
    },
  );

  // Prod 42EF_zBN5UD9H2LQ 2027-01-01: reload during a send. The read after the
  // cut send was refused twice without leaving the browser. Without a sign of
  // life just before, with attempts that took time or with a page that stayed
  // after the second refusal, the line is the failure.
  it.each([
    [825, 2, 204, `info: ${OperationalOutcome.HTTP_READ_ABORTED_ON_PAGEHIDE}`],
    [null, 2, 204, failed],
    [5_929, 2, 45, `info: ${OperationalOutcome.HTTP_READ_ABORTED_ON_PAGEHIDE}`],
    [12_000, 2, 204, failed],
    [825, 300, 204, failed],
    [825, 2, 1_500, failed],
  ])(
    "refused, socket heard %p ms before, each attempt lost after %i ms, page left %i ms later",
    async (heardBefore, attemptMs, afterMs, row) => {
      let calls = 0;
      Object.defineProperty(globalThis, "fetch", {
        configurable: true,
        writable: true,
        value: (): Promise<Response> => {
          calls += 1;
          jest.setSystemTime(Date.now() + attemptMs);
          return Promise.reject(new TypeError("Load failed"));
        },
      });
      if (heardBefore !== null) {
        recordBrowserSocketRead(Date.now() - heardBefore, Date.now() - 64_000);
      }
      recordBrowserTransportFailure("http", "cut-send", Date.now() - 9);
      page.dispatchEvent(new Event("online"));
      let settled = false;
      const pending = read().finally(() => {
        settled = true;
      });
      for (let step = 0; step < 400 && !settled; step++) {
        for (let turn = 0; turn < 50; turn++) {
          await Promise.resolve();
        }
        if (!settled) {
          jest.advanceTimersByTime(50);
        }
      }
      expect(await pending).toBe(false);
      expect(calls).toBeGreaterThan(1);
      leavePage(afterMs);
      expect(rows).toEqual([row]);
    },
  );

  // Prod ripN_7Xp7DuiXG9M: lost in a hidden tab, read again on the return.
  it.each([
    [200, `info: ${OperationalOutcome.HTTP_READ_ABORTED_ON_PAGEHIDE}`],
    [1_500, failed],
  ])(
    "lost while hidden, its retry on return lost %i ms before the page left",
    async (afterMs, row) => {
      const show = (visibilityState: string): void => {
        Object.assign(document, { visibilityState });
        page.dispatchEvent(new Event("visibilitychange"));
      };
      show("hidden");
      let settled = false;
      const pending = read().finally(() => {
        settled = true;
      });
      const pass = async (steps: number): Promise<void> => {
        for (let step = 0; step < steps && !settled; step++) {
          jest.advanceTimersByTime(50);
          for (let turn = 0; turn < 50; turn++) {
            await Promise.resolve();
          }
        }
      };
      await pass(100);
      expect(settled).toBe(false);
      show("visible");
      await pass(400);
      expect(settled).toBe(true);
      expect(await pending).toBe(false);
      leavePage(afterMs);
      expect(rows).toEqual([row]);
    },
  );

  it("is no failure when its view closed before the retry was due", async () => {
    // Right after the network came back a read waits before it is retried.
    page.dispatchEvent(new Event("online"));
    const view = new AbortController();
    const pending = read(view.signal);
    for (let turn = 0; turn < 50; turn++) {
      await Promise.resolve();
    }
    view.abort();
    expect(await pending).toBe(false);
    leavePage(5_000);
    expect(rows).toEqual([
      `info: ${OperationalOutcome.HTTP_READ_LOST_VIEW_CLOSED}`,
    ]);
  });

  // Prod tHvHh-pPMRUFkeyn: lost twice after a wake, then reported as failed.
  it("keeps waiting when the view cancels the read that was to settle it", async () => {
    const settle = async (pending: Promise<boolean>): Promise<boolean> => {
      for (let second = 0; second < 10; second++) {
        for (let turn = 0; turn < 50; turn++) {
          await Promise.resolve();
        }
        jest.advanceTimersByTime(1_000);
      }
      return pending;
    };
    const answerWith = (
      fetch: (url: string, init?: RequestInit) => Promise<Response>,
    ): void => {
      Object.defineProperty(globalThis, "fetch", {
        configurable: true,
        writable: true,
        value: fetch,
      });
    };
    expect(await settle(read())).toBe(false);
    expect(rows).toEqual([]);

    answerWith(
      (...[, init]) =>
        new Promise((...[, reject]) => {
          init?.signal?.addEventListener("abort", () =>
            reject(new DOMException("Aborted", "AbortError")),
          );
        }),
    );
    const view = new AbortController();
    const cancelled = read(view.signal);
    for (let turn = 0; turn < 50; turn++) {
      await Promise.resolve();
    }
    view.abort();
    expect(await cancelled).toBe(false);
    expect(rows).toEqual([]);

    answerWith(async () =>
      Response.json({ success: false, message: "x" }, { status: 503 }),
    );
    await settle(read());
    expect(rows).toContain(failed);
    expect(rowMetadata).toContainEqual(
      expect.objectContaining({
        lostReadSettledBy: "failed",
        lostReadSettlingStatus: 503,
      }),
    );
  });
});

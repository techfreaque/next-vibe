/** What a held lost read turns out to be once its view or its page is gone. */
import { afterEach, beforeEach, describe, expect, it, jest } from "bun:test";

import creditsDefinition from "@/credits/definition";

import type { CreateApiEndpointAny } from "../../core/definition/endpoint-base";
import { resetBrowserTransportEvidenceForTests } from "../../logger/browser-transport-evidence";
import { OperationalOutcome } from "../../logger/operational-outcomes";
import { pageLifecycle } from "../../logger/page-lifecycle";
import type { EndpointLogger } from "../../logger/types";

const saved = ["window", "document", "fetch"].map(
  (name) => [name, Object.getOwnPropertyDescriptor(globalThis, name)] as const,
);
const savedOnline = Object.getOwnPropertyDescriptor(navigator, "onLine");
let page = new EventTarget();
let rows: string[] = [];
const log =
  (level: string) =>
  (message: string): void => {
    rows.push(`${level}: ${message}`);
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
  rows = [];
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
  define("document", { visibilityState: "visible", ...listeners });
  define("window", {
    location: {
      origin: "http://localhost",
      href: "http://localhost/en-GLOBAL/threads/incognito/abc",
      pathname: "/en-GLOBAL/threads/incognito/abc",
    },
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

describe("a lost read that was held", () => {
  it.each([
    [200, `info: ${OperationalOutcome.HTTP_READ_ABORTED_ON_PAGEHIDE}`],
    [1_500, failed],
  ])("is judged when the page leaves %i ms later", async (afterMs, row) => {
    expect(await read()).toBe(false);
    expect(rows).toEqual([]);
    leavePage(afterMs);
    expect(rows).toEqual([row]);
  });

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
});

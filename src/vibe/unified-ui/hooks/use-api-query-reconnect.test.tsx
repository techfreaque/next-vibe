/// <reference path="./jsdom.d.ts" />

import { afterAll, beforeAll, describe, expect, it, spyOn } from "bun:test";
import { JSDOM } from "jsdom";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import type { EndpointLogger } from "next-vibe/logger/types";
import type { JSX } from "react";

import { isOfflineReadLoss } from "./call-api";

/**
 * Prod _YWar9 / l7FXKK (2026-12-07/08): a query read the network lost before
 * any response (cellular link down, offline event during the request) was
 * cached as a failed ResponseType for the whole 60 s staleTime. React Query
 * never retries it (the queryFn returns the failure, it does not throw) and
 * `refetchOnReconnect` only refetches stale queries, so the page kept the
 * failure after the network came back. callApi now marks such a result
 * `noHttpResponse`, useApiQuery treats it as stale, and a read the browser
 * proved offline is counted as an outcome instead of an error row.
 */

const dom = new JSDOM("<!doctype html><html><body></body></html>");
let browserOnline = true;
let visibility: "visible" | "hidden" = "visible";
let networkUp = true;
let failWithServerError = false;
const originalFetch = globalThis.fetch;
const fetchedUrls: string[] = [];
const infoRows: string[] = [];
const errorRows: string[] = [];
const errorSettledBy: Array<string | null> = [];

beforeAll(() => {
  Object.defineProperty(dom.window.document, "visibilityState", {
    configurable: true,
    get: () => visibility,
  });
  Object.defineProperty(dom.window.navigator, "onLine", {
    configurable: true,
    get: () => browserOnline,
  });
  Object.assign(globalThis, {
    window: dom.window,
    document: dom.window.document,
    navigator: dom.window.navigator,
    HTMLElement: dom.window.HTMLElement,
    IS_REACT_ACT_ENVIRONMENT: true,
  });
  globalThis.fetch = Object.assign(
    (input: string | URL | Request): Promise<Response> => {
      fetchedUrls.push(String(input));
      if (failWithServerError) {
        return Promise.resolve(
          Response.json(
            {
              success: false,
              message: "Server failed",
              errorType: {
                errorKey: "errorTypes.internal_error",
                errorCode: 500,
              },
            },
            { status: 500 },
          ),
        );
      }
      if (!networkUp) {
        return Promise.reject(new TypeError("Failed to fetch"));
      }
      return Promise.resolve(
        Response.json({
          success: true,
          data: {
            total: 1500,
            expiring: 1000,
            permanent: 500,
            earned: 0,
            free: 0,
            expiresAt: "2026-12-31T00:00:00.000Z",
            capacity: 1820,
            freeStatus: "enums.freeStatus.active",
          },
        }),
      );
    },
    { preconnect: originalFetch.preconnect },
  );
});

afterAll(() => {
  globalThis.fetch = originalFetch;
  dom.window.close();
});

const user: JwtPayloadType = {
  isPublic: false,
  id: "00000000-0000-4000-8000-000000000001",
  leadId: "00000000-0000-4000-8000-000000000002",
  roles: [],
};
const logger: EndpointLogger = {
  isDebugEnabled: false,
  debug: () => undefined,
  info: (message: string) => {
    infoRows.push(message);
  },
  warn: () => undefined,
  vibe: () => undefined,
  error: (message: string, _error, ...metadata) => {
    errorRows.push(message);
    for (const m of metadata) {
      if (
        m !== null &&
        typeof m === "object" &&
        !Array.isArray(m) &&
        !(m instanceof Date) &&
        !(m instanceof Error) &&
        "lostReadSettledBy" in m
      ) {
        errorSettledBy.push(String(m["lostReadSettledBy"]));
      }
    }
  },
};

async function settle(): Promise<void> {
  for (let i = 0; i < 20; i++) {
    await new Promise((resolve) => setTimeout(resolve, 5));
  }
}

describe("isOfflineReadLoss", () => {
  it("counts only reads the browser proved it could not send", () => {
    expect(isOfflineReadLoss({ online: false })).toBe(true);
    expect(
      isOfflineReadLoss({ online: true, offlineEventDuringRequest: true }),
    ).toBe(true);
    expect(
      isOfflineReadLoss({
        online: true,
        preRequestFailure: "single-no-request-start",
        connectionEffectiveType: "slow-2g",
      }),
    ).toBe(true);
    // A faster link that never started the request can be our edge refusing
    // connections: it stays an error.
    expect(
      isOfflineReadLoss({
        online: true,
        preRequestFailure: "single-no-request-start",
        connectionEffectiveType: "3g",
      }),
    ).toBe(false);
    expect(
      isOfflineReadLoss({ online: true, connectionEffectiveType: "slow-2g" }),
    ).toBe(false);
  });
});

describe("useApiQuery read lost offline", () => {
  it("keeps the read pending, then completes it when the network returns", async () => {
    const { act } = await import("react");
    const { createRoot } = await import("react-dom/client");
    const { QueryClientProvider } = await import("@tanstack/react-query");
    const { useApiQuery } = await import("./use-api-query");
    const { queryClient } = await import("./store");
    const { default: creditsDefinition } = await import(
      "../../../credits/definition"
    );

    let latestSuccess: boolean | undefined;
    function Balance(): JSX.Element | null {
      const query = useApiQuery({
        endpoint: creditsDefinition.GET,
        logger,
        user,
        options: {},
      });
      latestSuccess = query.response?.success;
      return null;
    }

    browserOnline = false;
    networkUp = false;
    const root = createRoot(dom.window.document.createElement("div"));
    try {
      await act(async () => {
        root.render(
          <QueryClientProvider client={queryClient}>
            <Balance />
          </QueryClientProvider>,
        );
      });
      await settle();
      expect(fetchedUrls).toHaveLength(1);
      expect(latestSuccess).toBeUndefined();
      expect(errorRows).toEqual([]);

      browserOnline = true;
      networkUp = true;
      await act(async () => {
        dom.window.dispatchEvent(new dom.window.Event("online"));
      });
      await settle();
      expect(fetchedUrls).toHaveLength(2);
      expect(latestSuccess).toBe(true);
      expect(errorRows).toEqual([]);
    } finally {
      await act(async () => {
        root.unmount();
      });
      queryClient.clear();
    }
  });

  it("reads again on the next HTTP answer when the reconnect read fails too", async () => {
    const { act } = await import("react");
    const { createRoot } = await import("react-dom/client");
    const { defaultScheduler, notifyManager, QueryClientProvider } =
      await import("@tanstack/react-query");
    const { useApiQuery } = await import("./use-api-query");
    const { queryClient } = await import("./store");
    const { setConcurrentDropRetryDelaysForTests } = await import("./request-retry");
    const { onNextNetworkReachable } = await import("./network-reachable");
    const { default: creditsDefinition } = await import(
      "../../../credits/definition"
    );

    let latestSuccess: boolean | undefined;
    function Balance(): JSX.Element | null {
      const query = useApiQuery({
        endpoint: creditsDefinition.GET,
        logger,
        user,
        options: {},
      });
      latestSuccess = query.response?.success;
      return null;
    }

    fetchedUrls.length = 0;
    infoRows.length = 0;
    errorRows.length = 0;
    browserOnline = false;
    networkUp = false;
    const cache = queryClient.getQueryCache();
    notifyManager.setScheduler(queueMicrotask);
    // Keep both transport attempts available without sleeping for backoff.
    setConcurrentDropRetryDelaysForTests([0, 0]);
    const root = createRoot(dom.window.document.createElement("div"));
    try {
      await act(async () => {
        root.render(
          <QueryClientProvider client={queryClient}>
            <Balance />
          </QueryClientProvider>,
        );
      });
      expect(latestSuccess).toBeUndefined();

      const [balanceQuery] = cache.getAll();
      expect(balanceQuery).toBeDefined();
      function balanceReadSettled(): Promise<void> {
        return new Promise((resolve) => {
          const unsubscribe = cache.subscribe((event) => {
            if (
              event.type === "updated" &&
              event.action.type === "success" &&
              event.query === balanceQuery
            ) {
              unsubscribe();
              resolve();
            }
          });
        });
      }

      // prod 42EF_zBN: Firefox fires online before the link works, so the
      // reconnect read (and callApi's retry) fail as well.
      browserOnline = true;
      await act(async () => {
        const failedRead = balanceReadSettled();
        dom.window.dispatchEvent(new dom.window.Event("online"));
        await failedRead;
      });
      const afterReconnect = fetchedUrls.length;
      expect(afterReconnect).toBeGreaterThan(1);
      expect(latestSuccess).toBe(false);

      // Any later HTTP answer proves the network: another view's read gets
      // a response, which wakes the lost read, and that now succeeds.
      networkUp = true;
      let woke = false;
      const off = onNextNetworkReachable(() => {
        woke = true;
      });
      function OtherView(): JSX.Element | null {
        useApiQuery({
          endpoint: creditsDefinition.GET,
          logger,
          user,
          options: { queryKey: "other-view-read" },
        });
        return null;
      }
      const recoveredRead = balanceReadSettled();
      const otherRoot = createRoot(dom.window.document.createElement("div"));
      try {
        await act(async () => {
          otherRoot.render(
            <QueryClientProvider client={queryClient}>
              <OtherView />
            </QueryClientProvider>,
          );
        });
        // The second root mounts during act's render flush, so register this
        // before it mounts and await it in its own act.
        await act(async () => {
          await recoveredRead;
        });
      } finally {
        await act(async () => {
          otherRoot.unmount();
        });
        off();
      }
      expect(woke).toBe(true);
      expect(fetchedUrls.length).toBeGreaterThanOrEqual(afterReconnect + 2);
      expect(latestSuccess).toBe(true);
      // The loss the page recovered is counted, not an error row.
      expect(errorRows).toEqual([]);
      expect(infoRows).toContain(
        OperationalOutcome.HTTP_READ_RECOVERED_AFTER_LOSS,
      );
    } finally {
      await act(async () => {
        root.unmount();
      });
      queryClient.clear();
      notifyManager.setScheduler(defaultScheduler);
      setConcurrentDropRetryDelaysForTests();
    }
  });

  it("recovers when another response arrives before the lost read's effect", async () => {
    const { act, useLayoutEffect } = await import("react");
    const { createRoot } = await import("react-dom/client");
    const { QueryClientProvider } = await import("@tanstack/react-query");
    const { useApiQuery } = await import("./use-api-query");
    const { queryClient } = await import("./store");
    const { markNetworkReachable } = await import("./network-reachable");
    const { setConcurrentDropRetryDelaysForTests } = await import("./request-retry");
    const { default: creditsDefinition } = await import(
      "../../../credits/definition"
    );

    let sawLoss = false;
    let latestSuccess: boolean | undefined;
    function Balance(): JSX.Element | null {
      const { response } = useApiQuery({
        endpoint: creditsDefinition.GET,
        logger,
        user,
        options: { queryKey: "loss-before-recovery-effect" },
      });
      latestSuccess = response?.success;
      useLayoutEffect(() => {
        if (sawLoss || response?.success !== false || !response.noHttpResponse) {
          return;
        }
        sawLoss = true;
        browserOnline = true;
        networkUp = true;
        const replyAt = Date.now() + 1;
        const clock = spyOn(Date, "now").mockReturnValue(replyAt);
        try {
          markNetworkReachable();
        } finally {
          clock.mockRestore();
        }
      }, [response]);
      return null;
    }

    browserOnline = true;
    networkUp = false;
    infoRows.length = 0;
    errorRows.length = 0;
    setConcurrentDropRetryDelaysForTests([0]);
    const root = createRoot(dom.window.document.createElement("div"));
    try {
      await act(async () => {
        root.render(
          <QueryClientProvider client={queryClient}>
            <Balance />
          </QueryClientProvider>,
        );
      });
      await act(settle);
      expect(sawLoss).toBe(true);
      expect(latestSuccess).toBe(true);
      expect(infoRows).toContain(
        OperationalOutcome.HTTP_READ_RECOVERED_AFTER_LOSS,
      );
      expect(errorRows).toEqual([]);
    } finally {
      setConcurrentDropRetryDelaysForTests();
      await act(async () => {
        root.unmount();
      });
      queryClient.clear();
    }
  });

  it("reads a lost read again when the hidden page returns", async () => {
    const { act } = await import("react");
    const { createRoot } = await import("react-dom/client");
    const { QueryClientProvider } = await import("@tanstack/react-query");
    const { useApiQuery } = await import("./use-api-query");
    const { queryClient } = await import("./store");
    const { default: creditsDefinition } = await import(
      "../../../credits/definition"
    );

    function Balance(): JSX.Element | null {
      useApiQuery({
        endpoint: creditsDefinition.GET,
        logger,
        user,
        options: { queryKey: "lost-then-hidden" },
      });
      return null;
    }

    fetchedUrls.length = 0;
    infoRows.length = 0;
    errorRows.length = 0;
    errorSettledBy.length = 0;
    // Online by the browser's account, but the link is dead (no response).
    browserOnline = true;
    networkUp = false;
    const root = createRoot(dom.window.document.createElement("div"));
    try {
      await act(async () => {
        root.render(
          <QueryClientProvider client={queryClient}>
            <Balance />
          </QueryClientProvider>,
        );
      });
      for (let i = 0; i < 100 && queryClient.isFetching() > 0; i++) {
        await settle();
      }
      // Held: the hook reads it again once the network answers.
      expect(errorRows).toEqual([]);

      visibility = "hidden";
      dom.window.document.dispatchEvent(
        new dom.window.Event("visibilitychange"),
      );
      // One task of grace: an unload's pagehide follows hidden at once.
      await new Promise<void>((resolve) => {
        setTimeout(resolve, 0);
      });
      // Mobile browsers kill reads of a hidden page: still held.
      expect(errorRows).toEqual([]);

      // Back on the page with a working link: the hook reads it again.
      networkUp = true;
      visibility = "visible";
      const before = fetchedUrls.length;
      await act(async () => {
        dom.window.document.dispatchEvent(
          new dom.window.Event("visibilitychange"),
        );
      });
      for (let i = 0; i < 100 && queryClient.isFetching() > 0; i++) {
        await settle();
      }
      await settle();
      expect(fetchedUrls.length).toBeGreaterThan(before);
      expect(errorRows).toEqual([]);
      expect(infoRows).toContain(
        OperationalOutcome.HTTP_READ_RECOVERED_AFTER_LOSS,
      );
    } finally {
      visibility = "visible";
      networkUp = true;
      await act(async () => {
        root.unmount();
      });
      queryClient.clear();
    }
  });

  it("reports a held lost read when its next read fails with an answer", async () => {
    const { act } = await import("react");
    const { createRoot } = await import("react-dom/client");
    const { QueryClientProvider } = await import("@tanstack/react-query");
    const { useApiQuery } = await import("./use-api-query");
    const { queryClient } = await import("./store");
    const { default: creditsDefinition } = await import(
      "../../../credits/definition"
    );

    let refetch: (() => Promise<void>) | undefined;
    function Balance(): JSX.Element | null {
      const query = useApiQuery({
        endpoint: creditsDefinition.GET,
        logger,
        user,
        options: { queryKey: "lost-then-500" },
      });
      refetch = async (): Promise<void> => {
        await query.refetch();
      };
      return null;
    }

    fetchedUrls.length = 0;
    infoRows.length = 0;
    errorRows.length = 0;
    errorSettledBy.length = 0;
    browserOnline = true;
    networkUp = false;
    const root = createRoot(dom.window.document.createElement("div"));
    try {
      await act(async () => {
        root.render(
          <QueryClientProvider client={queryClient}>
            <Balance />
          </QueryClientProvider>,
        );
      });
      for (let i = 0; i < 100 && queryClient.isFetching() > 0; i++) {
        await settle();
      }
      expect(errorRows).toEqual([]);

      networkUp = true;
      failWithServerError = true;
      await act(async () => {
        await refetch?.();
      });
      await settle();
      expect(errorSettledBy).toEqual(["failed"]);
      expect(errorRows).toContain("Endpoint transport failed: GET request");
    } finally {
      failWithServerError = false;
      await act(async () => {
        root.unmount();
      });
      queryClient.clear();
    }
  });

  it("keeps a server failure for its staleTime and logs it", async () => {
    const { act } = await import("react");
    const { createRoot } = await import("react-dom/client");
    const { QueryClientProvider, onlineManager } = await import(
      "@tanstack/react-query"
    );
    const { useApiQuery } = await import("./use-api-query");
    const { queryClient } = await import("./store");
    const { default: creditsDefinition } = await import(
      "../../../credits/definition"
    );

    function Balance(): JSX.Element | null {
      useApiQuery({
        endpoint: creditsDefinition.GET,
        logger,
        user,
        options: {},
      });
      return null;
    }

    fetchedUrls.length = 0;
    errorRows.length = 0;
    browserOnline = true;
    networkUp = true;
    failWithServerError = true;
    const root = createRoot(dom.window.document.createElement("div"));
    try {
      await act(async () => {
        root.render(
          <QueryClientProvider client={queryClient}>
            <Balance />
          </QueryClientProvider>,
        );
      });
      await settle();
      const firstCount = fetchedUrls.length;
      expect(firstCount).toBeGreaterThanOrEqual(1);
      expect(errorRows.length).toBeGreaterThan(0);

      await act(async () => {
        onlineManager.setOnline(false);
        onlineManager.setOnline(true);
      });
      await settle();
      expect(fetchedUrls).toHaveLength(firstCount);
    } finally {
      failWithServerError = false;
      await act(async () => {
        root.unmount();
      });
      queryClient.clear();
    }
  });
});

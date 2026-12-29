/// <reference path="./jsdom.d.ts" />

import { afterAll, afterEach, beforeAll, expect, it } from "bun:test";
import { JSDOM } from "jsdom";
import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import type { JSX } from "react";

/**
 * A page hands its read the list it was rendered with. That list answers the
 * page's own request only: a filter chosen later must never show it as the
 * filter's answer, whatever arrives late or not at all (credit history,
 * 2026-12-28: "Usage" chosen, all entries back in the list).
 */

const dom = new JSDOM("<!doctype html><html><body></body></html>", {
  url: "http://localhost:3000/",
});
const originalFetch = globalThis.fetch;

interface Call {
  filtered: boolean;
  answer: (total: number) => void;
  lose: () => void;
}
const calls: Call[] = [];
let close: (() => Promise<void>) | undefined;

beforeAll(() => {
  Object.assign(globalThis, {
    window: dom.window,
    document: dom.window.document,
    navigator: dom.window.navigator,
    HTMLElement: dom.window.HTMLElement,
    IS_REACT_ACT_ENVIRONMENT: true,
  });
  globalThis.fetch = Object.assign(
    (input: RequestInfo | URL, init?: RequestInit): Promise<Response> =>
      new Promise<Response>((resolve, reject) => {
        const url = input instanceof Request ? input.url : String(input);
        const body = typeof init?.body === "string" ? init.body : "";
        if (!url.includes("credits/history")) {
          return;
        }
        calls.push({
          filtered: `${decodeURIComponent(url)}${body}`.includes(
            "historyDirection.out",
          ),
          answer: (total) =>
            resolve(
              Response.json({
                success: true,
                data: {
                  transactions: [],
                  totals: { spent: 0, granted: 0 },
                  paginationInfo: { totalCount: total, pageCount: 1 },
                },
              }),
            ),
          lose: () => reject(new TypeError("Failed to fetch")),
        });
      }),
    { preconnect: originalFetch.preconnect },
  );
});

// A page left open would go on reading for the next test.
afterEach(async () => {
  await close?.();
  close = undefined;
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
  info: () => undefined,
  warn: () => undefined,
  vibe: () => undefined,
  error: () => undefined,
};

const ALL = 14;
const USAGE = 11;

async function openHistory(): Promise<{
  view: () => string;
  chooseUsage: () => Promise<void>;
  chooseAll: () => Promise<void>;
  settle: (run: () => void) => Promise<void>;
  /** A busy machine needs longer than `settle` waits. */
  eventually: (check: () => void) => Promise<void>;
  reload: () => Promise<void>;
  /** The visitor leaves the page and comes back to it. */
  leaveAndReturn: () => Promise<void>;
}> {
  const { act } = await import("react");
  const { createRoot } = await import("react-dom/client");
  const { QueryClientProvider } = await import("@tanstack/react-query");
  const { queryClient } = await import("./store");
  const { useEndpointRead } = await import("./use-endpoint-read");
  const { default: definition } =
    await import("../../../credits/history/definition");
  const { CreditHistoryDirection } = await import("../../../credits/enum");
  const { useApiStore } = await import("./store");
  queryClient.clear();
  useApiStore.setState({ forms: {} });
  calls.length = 0;

  const initialData = {
    transactions: [],
    totals: { spent: 0, granted: 0 },
    paginationInfo: { totalCount: ALL, pageCount: 1 },
  };
  const initialState = { paginationInfo: { page: 1, limit: 20 } };
  const formOptions = { persistForm: false, autoSubmit: true, debounceMs: 5 };
  const queryOptions = { staleTime: 10_000, retry: 0 };
  let read: ReturnType<typeof useEndpointRead<typeof definition.GET>> = null;
  function History(): JSX.Element {
    read = useEndpointRead(definition.GET, logger, user, {
      initialData,
      initialState,
      formOptions,
      queryOptions,
    });
    const direction = read?.form.watch("direction");
    // What the page may call an answer: placeholder rows are marked as such.
    const total = read?.isLoadingFresh
      ? "waiting"
      : String(read?.data?.paginationInfo.totalCount ?? "none");
    return <span>{`${direction ? "usage" : "all"}: ${total}`}</span>;
  }
  const container = dom.window.document.createElement("div");
  const root = createRoot(container);
  const show = (page: JSX.Element | null): Promise<void> =>
    act(async () => {
      root.render(
        <QueryClientProvider client={queryClient}>{page}</QueryClientProvider>,
      );
    });
  await show(<History />);
  close = (): Promise<void> => act(async () => root.unmount());
  const settle = async (run: () => void): Promise<void> => {
    await act(async () => {
      run();
      await new Promise((resolve) => {
        setTimeout(resolve, 60);
      });
    });
  };
  const eventually = async (check: () => void): Promise<void> => {
    const deadline = Date.now() + 4000;
    for (;;) {
      try {
        check();
        return;
      } catch (error) {
        if (Date.now() > deadline) {
          throw error;
        }
      }
      await settle(() => undefined);
    }
  };
  const choose = (
    direction: typeof CreditHistoryDirection.OUT | undefined,
  ): Promise<void> =>
    settle(() => {
      read?.form.setValue("direction", direction, { shouldDirty: true });
      void read?.submitForm();
    });
  return {
    view: () => container.textContent ?? "",
    chooseUsage: () => choose(CreditHistoryDirection.OUT),
    chooseAll: () => choose(undefined),
    settle,
    eventually,
    reload: () =>
      settle(() => {
        void read?.refetch();
      }),
    leaveAndReturn: async () => {
      await show(null);
      await settle(() => undefined);
      await show(<History />);
    },
  };
}

it("shows the page's own list without a request", async () => {
  const page = await openHistory();
  await page.eventually(() => expect(page.view()).toBe("all: 14"));
  expect(calls).toHaveLength(0);
});

it("waits for the filter's own answer", async () => {
  const page = await openHistory();
  await page.chooseUsage();
  await page.eventually(() => expect(page.view()).toBe("usage: waiting"));
  // One tap asks once, and only for what was chosen.
  await page.eventually(() =>
    expect(calls.map(({ filtered }) => filtered)).toEqual([true]),
  );
  await page.settle(() => calls[0]?.answer(USAGE));
  await page.eventually(() => expect(page.view()).toBe("usage: 11"));
});

it("never shows the unfiltered list as the answer of a lost request", async () => {
  const page = await openHistory();
  await page.chooseUsage();
  await page.settle(() => {
    for (const call of calls) {
      call.lose();
    }
  });
  expect(page.view()).not.toBe("usage: 14");
});

it("keeps the newer choice when an older unfiltered answer comes last", async () => {
  const page = await openHistory();
  await page.reload();
  await page.eventually(() =>
    expect(calls.map(({ filtered }) => filtered)).toEqual([false]),
  );
  await page.chooseUsage();
  const usage = (): typeof calls => calls.filter(({ filtered }) => filtered);
  await page.eventually(() => expect(usage()).toHaveLength(1));
  await page.settle(() => usage()[0]?.answer(USAGE));
  await page.eventually(() => expect(page.view()).toBe("usage: 11"));
  await page.settle(() => calls[0]?.answer(ALL));
  await page.eventually(() => expect(page.view()).toBe("usage: 11"));
  await page.chooseAll();
  await page.eventually(() => expect(page.view()).toBe("all: 14"));
});

it("answers a second choice made while the first is still being read", async () => {
  const page = await openHistory();
  await page.chooseUsage();
  await page.chooseAll();
  // Going back needs no request: the page's own list is still fresh.
  await page.eventually(() => expect(page.view()).toBe("all: 14"));
  await page.chooseUsage();
  await page.settle(() => {
    for (const call of calls) {
      call.answer(call.filtered ? USAGE : ALL);
    }
  });
  await page.eventually(() => expect(page.view()).toBe("usage: 11"));
});

it("reads again when the page was left before its read had an answer", async () => {
  const page = await openHistory();
  await page.reload();
  await page.eventually(() => expect(calls).toHaveLength(1));
  await page.leaveAndReturn();
  await page.eventually(() => expect(calls).toHaveLength(2));
  await page.settle(() => calls[1]?.answer(USAGE));
  await page.eventually(() => expect(page.view()).toBe("all: 11"));
  // An answered read is fresh again.
  await page.leaveAndReturn();
  expect(calls).toHaveLength(2);
});


it("gives a list entered after a reply a different cache key from the ticket search", async () => {
  const { buildKey, matchesCollectionQueryScope } = await import("./query-key-builder");
  const { default: queue } = await import("../../../contact/tickets/admin/list/definition");
  const key = (search: string) => buildKey<CreateApiEndpointAny>("query", queue.GET, undefined, logger, { needsReply: true, search });
  expect(key("")).not.toBe(key("T-2527"));
  const scope = buildKey<CreateApiEndpointAny>("query", queue.GET, undefined, logger);
  expect(matchesCollectionQueryScope(key("T-2527"), scope)).toBe(true);
  expect(matchesCollectionQueryScope(key("T-2527"), key(""))).toBe(false);
});

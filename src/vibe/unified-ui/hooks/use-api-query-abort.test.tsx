/// <reference path="./jsdom.d.ts" />

import { setImmediate as nextTurn } from "node:timers/promises";

import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import { JSDOM } from "jsdom";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import type { JSX } from "react";

/**
 * Prod group K4LG7XX232rUITQz (2026-12-07, Android Chrome): a user deleted the
 * chat thread they were reading, the page moved to /threads/private/new, and
 * 40 s later, right as the tab came back from the background, the client
 * asked for that thread's messages (404, deletionAgeMs 40420).
 *
 * The thread's messages GET was still in flight when the thread was deleted.
 * Unmounting the thread view removed the query's last observer, but
 * useApiQuery never handed TanStack's AbortSignal to callApi, so TanStack
 * could only stop its own retries. The read failed when Android cut the
 * hidden tab's network, and callApi's hidden-tab recovery sent it again on
 * the next visible return, for a thread that no longer existed.
 */

const dom = new JSDOM("<!doctype html><html><body></body></html>");
let visibility: DocumentVisibilityState = "visible";
const originalFetch = globalThis.fetch;
const fetchedUrls: string[] = [];
const inFlight: Array<{ fail: () => void; aborted: () => boolean }> = [];
const firstFetch = Promise.withResolvers<void>();

beforeAll(() => {
  Object.defineProperty(dom.window.document, "visibilityState", {
    configurable: true,
    get: () => visibility,
  });
  Object.assign(globalThis, {
    window: dom.window,
    document: dom.window.document,
    navigator: dom.window.navigator,
    HTMLElement: dom.window.HTMLElement,
    IS_REACT_ACT_ENVIRONMENT: true,
  });
  globalThis.fetch = Object.assign(
    (
      input: string | URL | Request,
      init?: RequestInit,
    ): Promise<Response> => {
      fetchedUrls.push(String(input));
      const signal = init?.signal;
      if (fetchedUrls.length > 1) {
        // The server deleted the thread meanwhile.
        return Promise.resolve(
          Response.json(
            {
              success: false,
              message: "Thread not found",
              errorType: { errorKey: "errorTypes.not_found", errorCode: 404 },
            },
            { status: 404 },
          ),
        );
      }
      return new Promise<Response>((_resolve, reject) => {
        const entry = {
          // Android Chrome cuts in-flight fetches of a backgrounded tab.
          fail: (): void => reject(new TypeError("Failed to fetch")),
          aborted: (): boolean => signal?.aborted === true,
        };
        inFlight.push(entry);
        signal?.addEventListener(
          "abort",
          () => reject(new DOMException("Aborted", "AbortError")),
          { once: true },
        );
        firstFetch.resolve();
      });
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
  info: () => undefined,
  warn: () => undefined,
  vibe: () => undefined,
  error: () => undefined,
};
const THREAD_ID = "d0000000-0000-4000-8000-0000000000d1";

describe("useApiQuery read of a deleted thread", () => {
  it("is not sent again after its view unmounted and the tab returns", async () => {
    const { act } = await import("react");
    const { createRoot } = await import("react-dom/client");
    const { defaultScheduler, notifyManager, QueryClientProvider } = await import("@tanstack/react-query");
    const { useApiQuery } = await import("./use-api-query");
    const { queryClient } = await import("./store");
    const { setConcurrentDropRetryDelaysForTests } = await import("./request-retry");
    const { default: messagesDefinition } = await import(
      "../../agent/chat/threads/[threadId]/messages/definition"
    );

    function ThreadMessages(): JSX.Element | null {
      useApiQuery({
        endpoint: messagesDefinition.GET,
        urlPathParams: { threadId: THREAD_ID },
        requestData: { rootFolderId: DefaultFolderId.PRIVATE },
        logger,
        user,
        options: { staleTime: Infinity },
      });
      return null;
    }

    const root = createRoot(dom.window.document.createElement("div"));
    notifyManager.setScheduler(queueMicrotask);
    setConcurrentDropRetryDelaysForTests([0, 0]);
    try {
      await act(async () => {
        root.render(
          <QueryClientProvider client={queryClient}>
            <ThreadMessages />
          </QueryClientProvider>,
        );
      });
      await firstFetch.promise;
      expect(fetchedUrls).toHaveLength(1);
      const [firstRead] = fetchedUrls;
      expect(firstRead).toContain(`/threads/${THREAD_ID}/messages`);

      // Deleting the active thread navigates to /new: its view unmounts while
      // the read is still in flight.
      await act(async () => {
        root.render(<QueryClientProvider client={queryClient} />);
      });

      // The user backgrounds the tab; Android cuts the request.
      visibility = "hidden";
      dom.window.document.dispatchEvent(new dom.window.Event("visibilitychange"));
      for (const request of inFlight) {
        if (!request.aborted()) {
          request.fail();
        }
      }
      await nextTurn();

      // Back in the browser: nothing may ask for the deleted thread again.
      visibility = "visible";
      dom.window.document.dispatchEvent(new dom.window.Event("visibilitychange"));
      await nextTurn();

      expect(fetchedUrls).toEqual([firstRead]);
      expect(inFlight.every((request) => request.aborted())).toBe(true);
    } finally {
      await act(async () => {
        root.unmount();
      });
      queryClient.clear();
      notifyManager.setScheduler(defaultScheduler);
      setConcurrentDropRetryDelaysForTests();
    }
  });
});

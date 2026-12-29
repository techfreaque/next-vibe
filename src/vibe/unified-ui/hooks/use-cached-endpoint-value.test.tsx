/// <reference path="./jsdom.d.ts" />

import { afterAll, beforeAll, expect, it, spyOn } from "bun:test";
import { JSDOM } from "jsdom";
import type { EndpointLogger } from "next-vibe/logger/types";
import type { JSX } from "react";

/**
 * Incognito sends 2026-12-29: the headless subscriber of the new chat created
 * its query while it rendered, and the input that reads one field of the same
 * query was updated in the middle of it ("Cannot update a component while
 * rendering a different component").
 */

const dom = new JSDOM("<!doctype html><html><body></body></html>");
const originalFetch = globalThis.fetch;

beforeAll(() => {
  Object.assign(globalThis, {
    window: dom.window,
    document: dom.window.document,
    navigator: dom.window.navigator,
    HTMLElement: dom.window.HTMLElement,
    IS_REACT_ACT_ENVIRONMENT: true,
  });
  // The cache already holds the answer: no read may reach the network.
  globalThis.fetch = Object.assign(
    (): Promise<Response> => new Promise<Response>(() => undefined),
    { preconnect: originalFetch.preconnect },
  );
});

afterAll(() => {
  globalThis.fetch = originalFetch;
  dom.window.close();
});

const logger: EndpointLogger = {
  isDebugEnabled: false,
  debug: () => undefined,
  info: () => undefined,
  warn: () => undefined,
  vibe: () => undefined,
  error: () => undefined,
};

it("waits with a value that another component writes while it renders", async () => {
  const { act } = await import("react");
  const { createRoot } = await import("react-dom/client");
  const { QueryClient, QueryClientProvider, useQuery } = await import(
    "@tanstack/react-query"
  );
  const { useCachedEndpointValue } = await import(
    "./use-cached-endpoint-value"
  );
  const { success } = await import("../../core/route/response.schema");
  const { default: creditsDefinition } = await import(
    "../../../credits/definition"
  );
  const key = `query-${creditsDefinition.GET.path.join("-")}-${creditsDefinition.GET.method}`;

  function Balance(): JSX.Element {
    const total = useCachedEndpointValue({
      endpoint: creditsDefinition.GET,
      urlPathParams: {},
      requestData: {},
      logger,
      select: (data) => data.total,
    });
    return <span>{total ?? "-"}</span>;
  }
  function Reader(): null {
    useQuery({
      queryKey: [key],
      queryFn: () => new Promise<never>(() => undefined),
      staleTime: Infinity,
      initialData: success({ total: 1500 }),
    });
    return null;
  }

  const client = new QueryClient();
  const container = dom.window.document.createElement("div");
  const root = createRoot(container);
  const view = (reading: boolean): JSX.Element => (
    <QueryClientProvider client={client}>
      <Balance />
      {reading && <Reader />}
    </QueryClientProvider>
  );
  await act(async () => root.render(view(false)));
  expect(container.innerHTML).toBe("<span>-</span>");

  const complaints = spyOn(console, "error").mockImplementation(
    () => undefined,
  );
  await act(async () => {
    root.render(view(true));
    await new Promise((resolve) => {
      setTimeout(resolve, 10);
    });
  });
  const calls = complaints.mock.calls.length;
  complaints.mockRestore();

  expect(calls).toBe(0);
  expect(container.innerHTML).toBe("<span>1500</span>");
  await act(async () => root.unmount());
});

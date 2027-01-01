/// <reference path="./jsdom.d.ts" />

import { afterAll, beforeAll, expect, it } from "bun:test";
import { JSDOM } from "jsdom";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import type { JSX } from "react";

/**
 * Prod 2026-12-10 (#418 on /user/settings and the chat): a lazy widget's
 * boundary hydrates after its chunk loads. A read of the same key that an
 * already-hydrated sibling started can resolve first, so the widget used to
 * hydrate with data the server HTML never had. The first client render must
 * match the server; the fetched data shows right after hydration.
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

it("hydrates a read the client fetched meanwhile like the server rendered it", async () => {
  const { act } = await import("react");
  const { hydrateRoot } = await import("react-dom/client");
  const { renderToString } = await import("react-dom/server");
  const { QueryClient, QueryClientProvider } = await import(
    "@tanstack/react-query"
  );
  const { useApiQuery } = await import("./use-api-query");
  const { success } = await import("../../core/route/response.schema");
  const { default: creditsDefinition } = await import(
    "../../../credits/definition"
  );

  function Balance(): JSX.Element {
    const query = useApiQuery({
      endpoint: creditsDefinition.GET,
      logger,
      user,
      options: {},
    });
    return <span>{query.data ? String(query.data.total) : "-"}</span>;
  }

  // Server: a fresh per-request cache, nothing loaded yet.
  const serverClient = new QueryClient();
  const html = renderToString(
    <QueryClientProvider client={serverClient}>
      <Balance />
    </QueryClientProvider>,
  );
  expect(html).toBe("<span>-</span>");

  // Client: the same key was fetched before this part hydrated.
  const clientClient = new QueryClient();
  clientClient.setQueryData(
    // buildKey's form for a read without path params or cache-key fields
    [`query-${creditsDefinition.GET.path.join("-")}-${creditsDefinition.GET.method}`],
    success({
      total: 1500,
      expiring: 1000,
      permanent: 500,
      earned: 0,
      free: 0,
      expiresAt: "2026-12-31T00:00:00.000Z",
      capacity: 1820,
      freeStatus: "enums.freeStatus.active",
    }),
  );

  const container = dom.window.document.createElement("div");
  container.innerHTML = html;
  const recoverable: string[] = [];
  await act(async () => {
    hydrateRoot(
      container,
      <QueryClientProvider client={clientClient}>
        <Balance />
      </QueryClientProvider>,
      {
        onRecoverableError: (error) => {
          recoverable.push(String(error));
        },
      },
    );
  });

  expect(recoverable).toEqual([]);
  expect(container.innerHTML).toBe("<span>1500</span>");
});

it("hydrates a read the page came with like the server rendered it, though a newer answer is there", async () => {
  const { act, Suspense, use } = await import("react");
  const { hydrateRoot } = await import("react-dom/client");
  const { renderToString } = await import("react-dom/server");
  const { QueryClient, QueryClientProvider } = await import(
    "@tanstack/react-query"
  );
  const { useApiQuery } = await import("./use-api-query");
  const { success } = await import("../../core/route/response.schema");
  const { default: creditsDefinition } = await import(
    "../../../credits/definition"
  );
  const credits = {
    total: 300,
    expiring: 300,
    permanent: 0,
    earned: 0,
    free: 0,
    expiresAt: null,
    capacity: 1820,
    freeStatus: "enums.freeStatus.active",
  } as const;

  /** The side bar: the page gives it the balance. */
  function Account(): JSX.Element {
    const query = useApiQuery({
      endpoint: creditsDefinition.GET,
      logger,
      user,
      options: { initialData: credits, staleTime: 60_000 },
    });
    return <i>{query.data?.total ?? "-"}</i>;
  }
  /** A card in the chat: an action only while credits are left. */
  function Card({ loaded }: { loaded: Promise<void> | null }): JSX.Element {
    if (loaded) {
      use(loaded);
    }
    const query = useApiQuery({
      endpoint: creditsDefinition.GET,
      logger,
      user,
      options: { staleTime: 60_000 },
    });
    return <div>{query.data && <b>{`${query.data.total} ${query.status}`}</b>}</div>;
  }
  const page = (
    client: InstanceType<typeof QueryClient>,
    loaded: Promise<void> | null,
  ): JSX.Element => (
    <QueryClientProvider client={client}>
      <Account />
      <Suspense>
        <Card loaded={loaded} />
      </Suspense>
    </QueryClientProvider>
  );

  const html = renderToString(page(new QueryClient(), null));
  expect(html).toContain("<b>300 success</b>");

  const container = dom.window.document.createElement("div");
  container.innerHTML = html;
  const recoverable: string[] = [];
  const client = new QueryClient();
  let chunkArrives = (): void => undefined;
  const loaded = new Promise<void>((resolve) => {
    chunkArrives = resolve;
  });
  await act(async () => {
    hydrateRoot(container, page(client, loaded), {
      onRecoverableError: (error) => {
        recoverable.push(String(error));
      },
    });
  });
  // The side bar is live and hears a newer balance before the card hydrates.
  await act(async () => {
    client.setQueryData(
      client.getQueryCache().getAll()[0]?.queryKey ?? [],
      success({ ...credits, total: 120 }),
    );
    // The query library tells its readers in a timer.
    await new Promise((resolve) => {
      setTimeout(resolve, 5);
    });
  });
  expect(container.innerHTML).toContain("<i>120</i>");
  expect(container.innerHTML).toContain("<b>300 success</b>");
  await act(async () => {
    chunkArrives();
    await loaded;
  });

  expect(recoverable).toEqual([]);
  expect(container.innerHTML).toContain("<b>120 success</b>");
});

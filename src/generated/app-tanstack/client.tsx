// Must stay the first import - installs polyfills + DOM guard before app modules evaluate.
// oxlint-disable-next-line import/no-unassigned-import
import "./client-bootstrap";

import type { AnyRouter } from "@tanstack/react-router";
import { Await, RouterProvider } from "@tanstack/react-router";
import { hydrateStart } from "@tanstack/react-start/client";
import { TSR_DEFERRED_PROMISE } from "@tanstack/router-core";
import { getPageLocale } from "next-vibe/logger/browser-startup-error";
import { createClientLogger } from "next-vibe/logger/client";
import { reportRenderError } from "next-vibe/logger/report-render-error";
import { StrictMode } from "react";
import { hydrateRoot } from "react-dom/client";

hydrateStart()
  .then(async (router) => {
    // Load the matched route chunks, like Next loads the page's chunks before
    // hydrating. Lazy widgets load on demand: while hydrating, HmrWrapper
    // holds the server HTML around a widget until its chunk is in.
    // Preloading every registered widget here instead fetched the widgets of
    // every definition in the route's module graph, rendered or not.
    await Promise.all(
      router.state.matches.flatMap((match) => {
        const route =
          router.routesByPath[match.routeId] ??
          router.routesById[match.routeId];
        return [route?.lazyFn?.(), route?.options?.component?.preload?.()];
      }),
    );

    // A load that starts before this point (an edited file in dev, a refresh)
    // makes hydrateStart give up without a word, and the router has no page or
    // a pending one. React would accept that as an empty app, leave the
    // server's page standing, dead, and add a second one below it.
    if (
      router.state.matches.length === 0 ||
      router.state.status === "pending"
    ) {
      await router.load();
    }

    // React 19's trackUsedThenable checks thenable.status first:
    //   "fulfilled" → returns thenable.value synchronously (no suspend)
    //   anything else → suspends, causing a blank flash during hydration
    // Stamping status="fulfilled" + value on a real Promise makes React.use()
    // resolve instantly without suspending.
    const syncPromise: Promise<AnyRouter> = Object.assign(
      Promise.resolve(router),
      {
        status: "fulfilled" as const,
        value: router,
        [TSR_DEFERRED_PROMISE]: { status: "success" as const, data: router },
      },
    );

    hydrateRoot(
      document,
      <StrictMode>
        <Await promise={syncPromise}>
          {(r) => <RouterProvider router={r} />}
        </Await>
      </StrictMode>,
      {
        // Hydration mismatches React recovers from by re-rendering on the
        // client: invisible except for a console line, but they mean SSR and
        // client disagree (stale chunk, translator extension, Date/locale).
        onRecoverableError: (error, errorInfo): void => {
          if (error instanceof Error) {
            reportRenderError({
              logger: createClientLogger(false, getPageLocale()),
              boundary: "hydrateRoot.onRecoverableError",
              error,
              componentStack: errorInfo.componentStack ?? null,
            });
          }
          // eslint-disable-next-line no-console
          console.error(error);
        },
      },
    );
    return undefined;
  })
  .catch((err: Error) => {
    // eslint-disable-next-line no-console
    console.error("[client] hydration failed:", err);
    // The page stays as dead SSR HTML - nothing is interactive.
    reportRenderError({
      logger: createClientLogger(false, getPageLocale()),
      boundary: "hydrateStart",
      error: err instanceof Error ? err : new Error(String(err)),
    });
  });

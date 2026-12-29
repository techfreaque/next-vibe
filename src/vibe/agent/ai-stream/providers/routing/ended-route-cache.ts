import "server-only";

import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";

import type { EndedRoute } from "../../../availability/route-availability";

const REFRESH_INTERVAL_MS = 5_000;

interface EndedRouteCache {
  routes: ReadonlyMap<string, EndedRoute> | undefined;
  refreshAfter: number;
  refresh: Promise<void> | undefined;
  writesDuringRefresh: Map<string, EndedRoute>;
}

declare global {
  // eslint-disable-next-line no-var
  var __vibeEndedRouteCache: EndedRouteCache | undefined;
}

const cache = (globalThis.__vibeEndedRouteCache ??= {
  routes: undefined,
  refreshAfter: 0,
  refresh: undefined,
  writesDuringRefresh: new Map<string, EndedRoute>(),
});

function routeKey({ apiProvider, providerModel }: EndedRoute): string {
  return `${apiProvider}:${providerModel}`;
}

/** Publish a recorded retirement immediately, even during a refresh. */
export function rememberEndedRoute(route: EndedRoute): void {
  const key = routeKey(route);
  cache.routes = new Map(cache.routes).set(key, route);
  if (cache.refresh) {
    cache.writesDuringRefresh.set(key, route);
  }
}

async function refreshEndedRoutes(): Promise<void> {
  try {
    const { readEndedRoutes } = await import("./ended-route-state");
    const routes = new Map(
      (await readEndedRoutes()).map((route) => [routeKey(route), route]),
    );
    // A read already in flight may have missed a retirement we just wrote.
    for (const [key, route] of cache.writesDuringRefresh) {
      if (!routes.has(key)) {
        routes.set(key, route);
      }
    }
    cache.routes = routes;
  } catch (error) {
    cache.routes ??= new Map();
    createEndpointLogger(false, defaultLocale).error(
      "[Model routes] Could not read provider retirements",
      error instanceof Error ? error : String(error),
    );
  } finally {
    cache.refreshAfter = Date.now() + REFRESH_INTERVAL_MS;
    cache.writesDuringRefresh.clear();
    cache.refresh = undefined;
  }
}

/** The cold read is shared. After that, serve the snapshot while refreshing. */
export async function getCachedEndedRoutes(): Promise<readonly EndedRoute[]> {
  if (Date.now() >= cache.refreshAfter) {
    cache.refresh ??= refreshEndedRoutes();
  }
  if (!cache.routes) {
    await cache.refresh;
  }
  return cache.routes ? [...cache.routes.values()] : [];
}

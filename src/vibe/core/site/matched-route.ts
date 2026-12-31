import {
  API_ROUTE_INDEX,
  ROOT_ENDPOINT_PATHS,
} from "@/generated/routes/api-route-index";
import { SITE_PAGES } from "@/generated/site/pages";

import { matchesPagePath } from "./page-path";

const API_ROUTES = API_ROUTE_INDEX.map(([route]) => route);

const parameters = (pattern: string): number => pattern.split("[").length;

/** The most literal pattern wins, as in the router. */
function bestMatch(patterns: readonly string[], path: string): string | null {
  return (
    patterns
      .filter((pattern) => matchesPagePath(pattern, path))
      .toSorted((a, b) => parameters(a) - parameters(b))[0] ?? null
  );
}

/**
 * The route pattern of this installation that serves a public address
 * (`/en-US/models/x` → `/models/[modelId]`), or null when none does.
 */
export function matchedRoute(pathname: string): string | null {
  if (ROOT_ENDPOINT_PATHS.includes(pathname)) {
    return pathname;
  }
  const [, api, path] =
    /^(\/api)?\/[a-z]{2}-[A-Z]{2,6}(\/.*)?$/.exec(pathname) ?? [];
  if (api) {
    const route = bestMatch(API_ROUTES, path ?? "/");
    return route === null ? null : `/api/${route}`;
  }
  return /^\/[a-z]{2}-[A-Z]{2,6}(?:\/|$)/.test(pathname)
    ? bestMatch(SITE_PAGES, path ?? "/")
    : null;
}

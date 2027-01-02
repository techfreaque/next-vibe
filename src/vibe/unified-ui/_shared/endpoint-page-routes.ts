import { hasPage } from "../../core/site/has-page";

/**
 * Endpoint -> real page registry (web only).
 *
 * When a widget navigates (`navigation.push`) to an endpoint that already has
 * its own page, the web navigation stack opens that page instead of stacking
 * the widget inline. Keys are `path/METHOD` (the endpoint's canonical path, no
 * imports of definitions, so this file stays cycle-free). Values are the page
 * route below `/[locale]/`, with `[param]` placeholders named after the
 * endpoint's own url path params, and an optional `#anchor` that the link
 * jumps to (for pages where the endpoint's list sits below other content).
 *
 * Only list pages whose main content IS that endpoint, and only routes every
 * user who can call the endpoint can open. Pickers, modals and flows with
 * success callbacks always stay inline (see `isPlainNavigation`).
 */
const ENDPOINT_PAGE_ROUTES: Readonly<Record<string, string>> = {
  "vibe/agent/skills/GET": "skills#manage-skills",
  "vibe/agent/cortex/list/GET": "cortex",
  "api-keys/GET": "user/api-keys",
  "notifications/list/GET": "user/notifications",
  "credits/GET": "subscription/overview",
  "subscription/GET": "subscription/overview",
  "credits/history/GET": "subscription/history",
  "subscription/create/POST": "subscription/buy",
};

export function endpointPageKey(endpoint: {
  path: readonly string[];
  method: string;
}): string {
  return `${endpoint.path.join("/")}/${endpoint.method}`;
}

/**
 * Page route (below `/[locale]/`) for an endpoint, with path params filled in.
 * Null when the site has no page for the endpoint or a path param is missing.
 */
export function getEndpointPageRoute(
  endpoint: { path: readonly string[]; method: string },
  urlPathParams: Readonly<Record<string, string | number>> | undefined,
): string | null {
  const template = ENDPOINT_PAGE_ROUTES[endpointPageKey(endpoint)];
  if (!template || !hasPage(template)) {
    return null;
  }
  let missing = false;
  const route = template
    .split("/")
    .map((segment) => {
      if (!segment.startsWith("[") || !segment.endsWith("]")) {
        return segment;
      }
      const value = urlPathParams?.[segment.slice(1, -1)];
      if (value === undefined || value === "") {
        missing = true;
        return "";
      }
      return encodeURIComponent(String(value));
    })
    .join("/");
  return missing ? null : route;
}

/** Endpoint keys that open a real page on web (for docs/tests). */
export function listEndpointPageRoutes(): ReadonlyArray<
  readonly [string, string]
> {
  return Object.entries(ENDPOINT_PAGE_ROUTES);
}

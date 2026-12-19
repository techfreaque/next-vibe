/**
 * Which proxied writes run without a deadline.
 *
 * An endpoint definition that sets `timeoutMs: 0` says its handler has no
 * deadline: it waits on a vendor job, a model or a long tool run and stays
 * silent until it answers. The proxy must then not cut it either: no Bun idle
 * timer (255 s) and no proxy timeout. Each such path used to be listed here by
 * hand and every new one was forgotten (image generation 12-15, video
 * generation 12-19: cut at 253 s with a 503 while the paid job finished).
 * The list now comes from the definitions themselves (endpoints-meta generator).
 */

/** `/api/<locale>/` in front of an endpoint path. */
const API_LOCALE_PREFIX = /^\/api\/[^/]+\//;

type RouteMatcher = (method: string, pathname: string) => boolean;

export function createNoDeadlineMatcher(
  routes: readonly (readonly [string, string])[],
): RouteMatcher {
  const byMethod = new Map<string, string[][]>();
  for (const [method, path] of routes) {
    const list = byMethod.get(method) ?? [];
    list.push(path.split("/"));
    byMethod.set(method, list);
  }
  return (method, pathname) => {
    const candidates = byMethod.get(method.toUpperCase());
    if (!candidates) {
      return false;
    }
    const segments = pathname
      .replace(API_LOCALE_PREFIX, "/")
      .replace(/^\/+|\/+$/g, "")
      .split("/");
    return candidates.some(
      (route) =>
        route.length === segments.length &&
        route.every(
          (part, i) =>
            part === segments[i] ||
            (part.startsWith("[") && part.endsWith("]") && segments[i] !== ""),
        ),
    );
  };
}

/**
 * Loaded once, lazily: the generated list must not be a static import, or a
 * tree that has not run `vibe gen` yet (codegen itself imports routes that
 * reach this proxy) cannot load the module at all.
 */
let matcher: Promise<RouteMatcher | { loadError: string }> | null = null;

function loadMatcher(): Promise<RouteMatcher | { loadError: string }> {
  matcher ??= import("@/generated/endpoints/meta/no-deadline-routes").then(
    (generated) => createNoDeadlineMatcher(generated.NO_DEADLINE_ROUTES),
    (error: Error) => {
      // Retried on the next call instead of cached.
      matcher = null;
      return { loadError: error.message };
    },
  );
  return matcher;
}

/**
 * Whether the request targets a write whose definition has no deadline.
 * `loadError` is set when the generated list could not be loaded; the caller
 * logs it and keeps the normal limits.
 */
export async function isNoDeadlineCall(
  method: string,
  pathname: string,
): Promise<{ noDeadline: boolean; loadError?: string }> {
  if (method === "GET" || method === "HEAD") {
    return { noDeadline: false };
  }
  const loaded = await loadMatcher();
  return typeof loaded === "function"
    ? { noDeadline: loaded(method, pathname) }
    : { noDeadline: false, loadError: loaded.loadError };
}

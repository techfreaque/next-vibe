import "server-only";

import { setImmediate as yieldToEventLoop } from "node:timers/promises";

import type { EndpointMeta } from "../../core/definition/endpoints-meta";
import type { getLanguageFromLocale } from "../../core/i18n/core/language-utils";

export type EndpointsMetaLanguage = ReturnType<typeof getLanguageFromLocale>;

export const ENDPOINTS_META_LOADERS: Record<
  EndpointsMetaLanguage,
  () => Promise<{ endpointsMeta: EndpointMeta[] }>
> = {
  en: () => import("@/generated/endpoints/meta/en"),
  de: () => import("@/generated/endpoints/meta/de"),
  pl: () => import("@/generated/endpoints/meta/pl"),
  fr: () => import("@/generated/endpoints/meta/fr"),
  it: () => import("@/generated/endpoints/meta/it"),
  es: () => import("@/generated/endpoints/meta/es"),
  sk: () => import("@/generated/endpoints/meta/sk"),
  hi: () => import("@/generated/endpoints/meta/hi"),
  pt: () => import("@/generated/endpoints/meta/pt"),
  id: () => import("@/generated/endpoints/meta/id"),
};

export function loadEndpointsMeta(
  language: EndpointsMetaLanguage,
): Promise<{ endpointsMeta: EndpointMeta[] }> {
  return ENDPOINTS_META_LOADERS[language]();
}

let allEndpointsMetaWarmup: Promise<number> | null = null;

/**
 * Pre-load every language's generated `endpointsMeta` chunk before the node
 * admits traffic, yielding a macrotask between chunks. Each chunk is ~1.3-2 MB
 * of object literals:
 * - Without boot warm-up, the first request in a non-English locale pays ~1 s
 *   of synchronous webpack `require()` on the main thread, tripping the 850 ms
 *   `/_ha/ready` renderer deadline (prod `5WGz73wRrA91Ubyc`, 2026-12-22
 *   19:05:19Z on S2: 1,005 ms stall loading `meta/de`).
 * - Without yielding between chunks, webpack's synchronous server `require()`
 *   resolves every dynamic `import()` on the microtask queue, evaluating all
 *   10 locale chunks back-to-back in one turn and stalling the renderer event
 *   loop for >2 s (prod `ngVhp1k9PMzfJ6YM`, 2026-12-23 05:47:12Z on S2:
 *   2,335 ms stall, 2,069 ms main-thread CPU at 3% steal).
 */
export async function loadEndpointsMetaSequential(
  loaders: readonly (() => Promise<{ endpointsMeta: EndpointMeta[] }>)[],
  yieldTurn: () => Promise<void> = yieldToEventLoop,
): Promise<number> {
  let loaded = 0;
  for (const load of loaders) {
    await load();
    loaded++;
    await yieldTurn();
  }
  return loaded;
}

export function warmAllEndpointsMeta(): Promise<number> {
  if (allEndpointsMetaWarmup !== null) {
    return allEndpointsMetaWarmup;
  }
  const run = loadEndpointsMetaSequential(
    Object.values(ENDPOINTS_META_LOADERS),
  );
  allEndpointsMetaWarmup = run.catch(() => {
    allEndpointsMetaWarmup = null;
    return 0;
  });
  return allEndpointsMetaWarmup;
}

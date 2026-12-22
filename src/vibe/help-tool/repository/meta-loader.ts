import "server-only";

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
 * admits traffic. Each chunk is ~2 MB of object literals; without this, the
 * first request in any non-English locale after a deploy pays ~1 s of
 * synchronous webpack `require()` on the main thread, tripping the 850 ms
 * `/_ha/ready` renderer deadline (prod `5WGz73wRrA91Ubyc`, 2026-12-22
 * 19:05:19Z on S2: 1,005 ms stall loading `meta/de`).
 */
export function warmAllEndpointsMeta(): Promise<number> {
  if (allEndpointsMetaWarmup !== null) {
    return allEndpointsMetaWarmup;
  }
  const run = (async (): Promise<number> => {
    let loaded = 0;
    for (const load of Object.values(ENDPOINTS_META_LOADERS)) {
      await load();
      loaded++;
    }
    return loaded;
  })();
  allEndpointsMetaWarmup = run.catch(() => {
    allEndpointsMetaWarmup = null;
    return 0;
  });
  return allEndpointsMetaWarmup;
}

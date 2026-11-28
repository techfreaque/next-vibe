/**
 * Client-side language switch.
 *
 * Browser bundles only evaluate the page language's dictionaries
 * (`client-locale-loader.cjs`), but every scope registers its lazy per-language
 * chunks in `globalThis.__vibeI18nRegistry`. Switching language loads the new
 * language for every evaluated scope, then marks it active so chunks evaluated
 * later (lazily loaded routes) load it too. After that `scopedT(newLocale)`
 * resolves synchronously everywhere and the UI can re-render in place, without
 * a document reload.
 *
 * Server, native and CLI never run the loader: the registry stays undefined
 * and every language counts as loaded (sync `require`).
 */

import type { Languages } from "./config";
import type { NestedValue } from "./shared-translation-utils";

/** One lazily loaded dictionary of one scope (shape emitted by the loader). */
export interface ClientLocaleEntry {
  language: string;
  value: Record<string, NestedValue> | undefined;
  load: () => Promise<{ translations: Record<string, NestedValue> }>;
}

declare global {
  var __vibeI18nRegistry: ClientLocaleEntry[] | undefined;
  var __vibeI18nActiveLang: string | undefined;
}

function pendingEntries(language: Languages): ClientLocaleEntry[] {
  const registry = globalThis.__vibeI18nRegistry;
  if (!registry) {
    return [];
  }
  return registry.filter(
    (entry) => entry.language === language && entry.value === undefined,
  );
}

/** True when every evaluated scope has its `language` dictionary in memory. */
export function isClientLanguageLoaded(language: Languages): boolean {
  return pendingEntries(language).length === 0;
}

const inflight = new Map<Languages, Promise<boolean>>();

/**
 * Chunks fetched at once. A page holds ~80 scopes per language; firing them
 * all in one burst floods the dev server's module transforms (and HTTP/1.1
 * connection pools) for no gain, so a few workers drain the queue instead.
 */
const LOAD_CONCURRENCY = 6;

/** Load every entry; chunks that arrive stay in memory even when one fails. */
async function loadEntries(entries: ClientLocaleEntry[]): Promise<boolean> {
  const queue = [...entries];
  let failed = false;
  const worker = async (): Promise<void> => {
    for (let entry = queue.shift(); entry; entry = queue.shift()) {
      try {
        const loaded = await entry.load();
        entry.value = loaded.translations;
      } catch {
        failed = true;
      }
    }
  };
  await Promise.all(
    Array.from({ length: Math.min(LOAD_CONCURRENCY, queue.length) }, worker),
  );
  return !failed;
}

/**
 * Load `language` for every evaluated scope. Resolves `false` when a chunk
 * failed to load (offline, stale deploy): the caller falls back to a full
 * navigation, which loads the page language the classic way.
 */
export function loadClientLanguage(language: Languages): Promise<boolean> {
  const missing = pendingEntries(language);
  if (missing.length === 0) {
    return Promise.resolve(true);
  }
  const running = inflight.get(language);
  if (running) {
    // Scopes evaluated since the running load started are picked up by the
    // follow-up call below.
    return running.then((ok) => (ok ? loadClientLanguage(language) : false));
  }
  const load = loadEntries(missing);
  inflight.set(language, load);
  void load.finally(() => {
    inflight.delete(language);
  });
  return load;
}

/** Warm the chunks for a language the user is likely to pick (hover/focus). */
export function preloadClientLanguage(language: Languages): void {
  void loadClientLanguage(language);
}

/** Chunks evaluated from now on load `language` instead of the URL's. */
export function setActiveClientLanguage(language: Languages): void {
  if (globalThis.__vibeI18nRegistry) {
    globalThis.__vibeI18nActiveLang = language;
  }
}

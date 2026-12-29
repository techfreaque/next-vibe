/**
 * Which search engine(s) a request uses.
 *
 * - AI/MCP/cron callers pick an engine (or leave it unset for AUTO). A user's
 *   saved engine always wins over that pick, and also over diverse mode.
 * - Humans (web, CLI) choosing an engine in the form win over their saved one.
 */

import { SearchProvider, type SearchProviderValue } from "./enum";
import type { WebSearchResult } from "./provider";

export interface EngineSelectionInput {
  requested: SearchProviderValue | null | undefined;
  saved: SearchProviderValue | null | undefined;
  diverse: boolean;
  /** Caller is an agent (AI tool, MCP, cron) rather than a human form */
  agent: boolean;
}

export interface EngineSelection {
  provider: SearchProviderValue | null;
  diverse: boolean;
}

export function selectSearchEngine(
  input: EngineSelectionInput,
): EngineSelection {
  const saved =
    input.saved && input.saved !== SearchProvider.AUTO ? input.saved : null;
  if (input.agent) {
    if (saved) {
      return { provider: saved, diverse: false };
    }
    return { provider: input.requested ?? null, diverse: input.diverse };
  }
  if (input.diverse) {
    return { provider: input.requested ?? null, diverse: true };
  }
  return { provider: input.requested ?? input.saved ?? null, diverse: false };
}

function normalizeUrl(url: string): string {
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\./, "").toLowerCase();
    const path = parsed.pathname.replace(/\/+$/, "");
    return `${host}${path}${parsed.search}`;
  } catch {
    return url.trim().toLowerCase();
  }
}

/** Interleave result lists (a1, b1, a2, b2, ...) and drop repeated URLs. */
export function mergeDiverseResults(
  lists: readonly (readonly WebSearchResult[])[],
  limit: number,
): WebSearchResult[] {
  const seen = new Set<string>();
  const merged: WebSearchResult[] = [];
  const longest = Math.max(0, ...lists.map((list) => list.length));
  for (let i = 0; i < longest; i++) {
    for (const list of lists) {
      const item = list[i];
      if (!item) {
        continue;
      }
      const key = normalizeUrl(item.url);
      if (seen.has(key)) {
        continue;
      }
      seen.add(key);
      merged.push(item);
    }
  }
  return merged.slice(0, limit);
}

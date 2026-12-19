/**
 * Incognito Rename Cache (same turn only)
 *
 * Incognito threads have no DB row, so a rename performed mid-turn would be
 * invisible to the thread-rename system-prompt fragment's mid-loop refresh,
 * which still holds the title the client sent with the turn. The rename
 * repository records incognito renames here, keyed by stream run, so the
 * refresh of THAT run sees the new title and stops re-issuing the rename
 * instruction.
 *
 * Never read across turns: the client's localStorage is the only source of
 * truth and sends its stored title with every turn. A cross-turn read made a
 * turn depend on which node served the previous one and overrode titles the
 * user changed in the browser since.
 */

import "server-only";

const MAX_ENTRIES = 1000;

const cache = new Map<string, { title: string; description: string | null }>();

function cacheKey(streamRunId: string, threadId: string): string {
  return `${streamRunId}:${threadId}`;
}

export function recordIncognitoRename(
  streamRunId: string | undefined,
  threadId: string,
  title: string,
  description: string | null,
): void {
  if (!streamRunId) {
    // Not inside a stream run: no prompt refresh can read it.
    return;
  }
  const key = cacheKey(streamRunId, threadId);
  // Re-insert so Map iteration order doubles as LRU order.
  cache.delete(key);
  cache.set(key, { title, description });
  if (cache.size > MAX_ENTRIES) {
    const oldest = cache.keys().next().value;
    if (oldest !== undefined) {
      cache.delete(oldest);
    }
  }
}

export function getIncognitoRename(
  streamRunId: string | undefined,
  threadId: string,
): { title: string; description: string | null } | null {
  if (!streamRunId) {
    return null;
  }
  return cache.get(cacheKey(streamRunId, threadId)) ?? null;
}

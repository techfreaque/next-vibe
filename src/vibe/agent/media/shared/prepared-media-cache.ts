/**
 * Media that was already re-encoded for a model, keyed by its content.
 *
 * One chat turn needs the same large photo or video several times (history,
 * attachment description, compacting summary) and every later turn of the
 * thread needs it again. Each use used to encode it from scratch: prod
 * 2026-12-26 twyVzrdw4PRSv6QQ, a turn with two videos in an incognito thread
 * spent 93 s reading its history and 19 s deciding on compaction before the
 * provider was asked. The row does not name the encoder; the same encoder
 * took 28 s (gALz2J4yiZbs4hzq) and 393 s (PJopqvbxxZL9ly9g) where it is timed.
 *
 * Keyed by content hash, never by URL or attachment id, so client-supplied
 * history can never be served another file. Callers cache only results the
 * same bytes always give.
 */

import "server-only";

import { createHash } from "node:crypto";

/** Encoded bytes kept per kind of media on one server. */
export const PREPARED_MEDIA_CACHE_MAX_BYTES = 64 * 1024 * 1024;
/** Video preparations can keep a key and probe metadata without encoded bytes. */
const MAX_ENTRIES = 512;

interface Prepared<T> {
  value: T;
  /** Bytes the entry keeps in memory. */
  size: number;
}

export function mediaContentKey(bytes: Buffer, mimeType: string): string {
  return `${mimeType}:${createHash("sha256").update(bytes).digest("base64url")}`;
}

export class PreparedMediaCache<T> {
  private readonly entries = new Map<string, Prepared<T>>();
  private readonly inflight = new Map<string, Promise<T | null>>();
  private totalBytes = 0;

  /**
   * The prepared value of `key`. `prepare` returns null for a result that must
   * not be reused (a cancelled or failed run): the next caller, or one that
   * was waiting for this run, then prepares it itself.
   */
  async get(
    key: string,
    prepare: () => Promise<Prepared<T> | null>,
  ): Promise<T | null> {
    for (;;) {
      const hit = this.entries.get(key);
      if (hit) {
        // Map iteration is insertion order: the first key is the least recent.
        this.entries.delete(key);
        this.entries.set(key, hit);
        return hit.value;
      }
      const pending = this.inflight.get(key);
      if (!pending) {
        break;
      }
      const shared = await pending;
      if (shared !== null) {
        return shared;
      }
    }
    const run = (async (): Promise<T | null> => {
      try {
        const prepared = await prepare();
        if (!prepared) {
          return null;
        }
        this.remember(key, prepared);
        return prepared.value;
      } finally {
        this.inflight.delete(key);
      }
    })();
    this.inflight.set(key, run);
    return await run;
  }

  private remember(key: string, prepared: Prepared<T>): void {
    if (prepared.size > PREPARED_MEDIA_CACHE_MAX_BYTES) {
      return;
    }
    this.entries.set(key, prepared);
    this.totalBytes += prepared.size;
    for (const [oldKey, old] of this.entries) {
      if (
        this.totalBytes <= PREPARED_MEDIA_CACHE_MAX_BYTES &&
        this.entries.size <= MAX_ENTRIES
      ) {
        break;
      }
      this.entries.delete(oldKey);
      this.totalBytes -= old.size;
    }
  }
}

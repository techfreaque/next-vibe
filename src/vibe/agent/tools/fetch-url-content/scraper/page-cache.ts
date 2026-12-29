/** Pages read in the last minutes: in this process and in shared storage. */

import "server-only";

import { createHash } from "node:crypto";

import { getStorageAdapter } from "../../../chat/storage/index";
import { stripInlineImageData } from "../inline-image-data";
import type { CacheLookupEvidence, FetchResult, FetchUrlResult } from "./types";

/** Cache TTL in milliseconds (5 minutes) */
const CACHE_TTL_MS = 5 * 60 * 1000;

/** Keep an optional cache lookup from delaying the fetch lanes. */
const CACHE_LOOKUP_DEADLINE_MS = 2_000;

const HOT_CACHE_MAX_BYTES = 4 * 1024 * 1024;

const HOT_CACHE_MAX_ENTRIES = 128;

/** Virtual threadId namespace for URL cache - never a real chat thread */
const CACHE_THREAD_ID = "url-fetch-cache";

export const CACHE_READ_FAILED = Symbol("URL cache read failed");

export function cacheKey(url: string): string {
  return createHash("sha256").update(url).digest("hex").slice(0, 16);
}

function cacheFilename(url: string): string {
  return `${cacheKey(url)}.md`;
}

function cacheFileIdPrefix(url: string): string {
  const key = cacheKey(url);
  return `${key.slice(0, 8)}-${key.slice(8, 12)}-`;
}

async function readFromCache(
  url: string,
  signal: AbortSignal,
  setPhase: (phase: NonNullable<CacheLookupEvidence["phase"]>) => void,
): Promise<string | null | typeof CACHE_READ_FAILED> {
  try {
    const adapter = getStorageAdapter();
    const filename = cacheFilename(url);
    const now = Date.now();
    const files = await adapter.listFilesByThread(CACHE_THREAD_ID, {
      signal,
      strict: true,
      uploadedAfter: new Date(now - CACHE_TTL_MS),
      fileIdPrefix: cacheFileIdPrefix(url),
    });
    const metadata = files
      .filter((file) => file.originalFilename === filename)
      .toSorted((a, b) => b.uploadedAt.getTime() - a.uploadedAt.getTime())[0];
    if (signal.aborted || !metadata) {
      return null;
    }

    setPhase("content");
    const stored = await adapter.readFileBytes(metadata.id, CACHE_THREAD_ID);
    if (!stored?.bytes.byteLength) {
      return CACHE_READ_FAILED;
    }

    return stored.bytes.toString("utf-8");
  } catch {
    return CACHE_READ_FAILED;
  }
}

/** Undefined means the cache deadline expired and the scrape can start. */
export async function readFromCacheWithinBudget(url: string): Promise<{
  cached: string | null | typeof CACHE_READ_FAILED | undefined;
  phase: NonNullable<CacheLookupEvidence["phase"]>;
}> {
  const controller = new AbortController();
  let phase: NonNullable<CacheLookupEvidence["phase"]> = "prefix-list";
  let timer: ReturnType<typeof setTimeout> | undefined;
  const deadline = new Promise<undefined>((resolve) => {
    timer = setTimeout(() => {
      resolve(undefined);
      controller.abort();
    }, CACHE_LOOKUP_DEADLINE_MS);
  });
  try {
    const cached = await Promise.race([
      readFromCache(url, controller.signal, (nextPhase) => {
        phase = nextPhase;
      }),
      deadline,
    ]);
    return { cached, phase };
  } finally {
    clearTimeout(timer);
  }
}

export async function writeToCache(
  url: string,
  content: string,
): Promise<void> {
  try {
    const adapter = getStorageAdapter();
    const buffer = Buffer.from(content, "utf-8");
    await adapter.uploadFile(buffer, {
      filename: cacheFilename(url),
      mimeType: "text/markdown",
      threadId: CACHE_THREAD_ID,
      fileIdPrefix: cacheFileIdPrefix(url),
    });
  } catch {
    // Cache write failures are non-fatal
  }
}

export function cachedResult(
  url: string,
  content: string,
  cacheLookup: CacheLookupEvidence,
): FetchResult<FetchUrlResult> & { cacheLookup: CacheLookupEvidence } {
  return {
    ok: true,
    cacheLookup,
    data: {
      url,
      // Entries cached before inline images were stripped.
      content: stripInlineImageData(content),
      statusCode: 200,
      timeElapsed: 0,
      timestamp: Date.now(),
    },
  };
}

/** Bounded page cache of this process. */
export class HotPageCache {
  private readonly entries = new Map<
    string,
    { content: string; byteLength: number; expiresAt: number }
  >();
  private bytes = 0;

  /** The page, or undefined when it is unknown or expired. */
  read(urlKey: string): string | undefined {
    const hot = this.entries.get(urlKey);
    if (hot && hot.expiresAt > Date.now()) {
      return hot.content;
    }
    this.forget(urlKey);
    return undefined;
  }

  private forget(urlKey: string): void {
    const entry = this.entries.get(urlKey);
    if (entry) {
      this.entries.delete(urlKey);
      this.bytes -= entry.byteLength;
    }
  }

  remember(urlKey: string, content: string): void {
    const byteLength = Buffer.byteLength(content);
    if (byteLength > HOT_CACHE_MAX_BYTES) {
      return;
    }
    this.forget(urlKey);
    this.entries.set(urlKey, {
      content,
      byteLength,
      expiresAt: Date.now() + CACHE_TTL_MS,
    });
    this.bytes += byteLength;
    for (const key of this.entries.keys()) {
      if (
        this.bytes <= HOT_CACHE_MAX_BYTES &&
        this.entries.size <= HOT_CACHE_MAX_ENTRIES
      ) {
        break;
      }
      this.forget(key);
    }
  }
}

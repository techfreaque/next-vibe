/**
 * Buffered visit counters for known crawlers.
 *
 * These crawler requests bypass guest lead creation, so page views are tallied
 * in hourly (bucket_hour, bot_family) buckets in `crawler_visits`, and per
 * localized path in daily buckets in `crawler_page_visits` (the boot warm-up
 * reads those). Writes are coalesced in memory and flushed asynchronously so
 * middleware adds zero DB latency on the crawler request path.
 */

import "server-only";

import { clearTimeout, setTimeout } from "node:timers";

import { lt, sql } from "drizzle-orm";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { checkoutTimeoutEvidence } from "next-vibe/database/checkout-evidence";
import type { EndpointLogger } from "next-vibe/logger/types";

import type { BotFamily } from "../analytics/enum";
import { crawlerPageVisits, crawlerVisits } from "./db";

type BotFamilyValue = (typeof BotFamily)[keyof typeof BotFamily];

interface BufferedBucket {
  bucketHour: Date;
  botFamily: BotFamilyValue;
  count: number;
}

interface BufferedPageBucket {
  bucketDay: Date;
  path: string;
  count: number;
}

interface CrawlerVisitBufferState {
  pending: Map<string, BufferedBucket>;
  pendingPages: Map<string, BufferedPageBucket>;
  timer: ReturnType<typeof setTimeout> | null;
  flushing: Promise<void> | null;
  lastPrunedAt: number;
}

declare global {
  var __vibeCrawlerVisitBufferV2: CrawlerVisitBufferState | undefined;
}

const FLUSH_INTERVAL_MS = 5_000;
const FLUSH_BATCH_THRESHOLD = 50;
/** Days of per-path crawler views kept; the warm-up reads the last week. */
export const CRAWLER_PAGE_VISIT_RETENTION_DAYS = 14;
const PRUNE_INTERVAL_MS = 6 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;
/** Longest path stored; longer URLs are probes, not pages worth warming. */
const MAX_PAGE_PATH_LENGTH = 200;
const LOCALIZED_PAGE_PATH = /^\/[a-z]{2}-[A-Z]{2,6}(\/[^?#]*)?$/;

function allowProcessExit(timer: number | NodeJS.Timeout): void {
  if (typeof timer !== "number") {
    timer.unref();
  }
}

function bufferState(): CrawlerVisitBufferState {
  globalThis.__vibeCrawlerVisitBufferV2 ??= {
    pending: new Map(),
    pendingPages: new Map(),
    timer: null,
    flushing: null,
    lastPrunedAt: 0,
  };
  return globalThis.__vibeCrawlerVisitBufferV2;
}

/** Truncate a timestamp to its UTC hour start. */
export function truncateToUtcHour(date: Date): Date {
  return new Date(
    Date.UTC(
      date.getUTCFullYear(),
      date.getUTCMonth(),
      date.getUTCDate(),
      date.getUTCHours(),
      0,
      0,
      0,
    ),
  );
}

/** Truncate a timestamp to its UTC day start. */
export function truncateToUtcDay(date: Date): Date {
  return new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()),
  );
}

/** The path kept for per-path counts: a localized page path, else null. */
export function crawlerPagePath(pathname: string): string | null {
  if (pathname.length > MAX_PAGE_PATH_LENGTH) {
    return null;
  }
  const trimmed =
    pathname.length > 1 && pathname.endsWith("/")
      ? pathname.slice(0, -1)
      : pathname;
  return LOCALIZED_PAGE_PATH.test(trimmed) ? trimmed : null;
}

/** Record one crawler document view (non-blocking, buffered). */
export function recordVerifiedCrawlerVisit(
  botFamily: BotFamilyValue,
  logger: EndpointLogger,
  at: Date = new Date(),
  pathname?: string,
): void {
  const state = bufferState();
  const bucketHour = truncateToUtcHour(at);
  const key = `${bucketHour.toISOString()}|${botFamily}`;
  const existing = state.pending.get(key);
  if (existing) {
    existing.count += 1;
  } else {
    state.pending.set(key, { bucketHour, botFamily, count: 1 });
  }

  const path = pathname === undefined ? null : crawlerPagePath(pathname);
  if (path !== null) {
    const bucketDay = truncateToUtcDay(at);
    const pageKey = `${bucketDay.toISOString()}|${path}`;
    const page = state.pendingPages.get(pageKey);
    if (page) {
      page.count += 1;
    } else {
      state.pendingPages.set(pageKey, { bucketDay, path, count: 1 });
    }
  }

  if (state.pending.size + state.pendingPages.size >= FLUSH_BATCH_THRESHOLD) {
    void flushCrawlerVisits(logger);
    return;
  }

  if (state.timer === null) {
    state.timer = setTimeout(() => {
      state.timer = null;
      void flushCrawlerVisits(logger);
    }, FLUSH_INTERVAL_MS);
    allowProcessExit(state.timer);
  }
}

/** Flush buffered crawler increments into `crawler_visits` and `crawler_page_visits`. */
export async function flushCrawlerVisits(
  logger?: EndpointLogger,
): Promise<void> {
  const state = bufferState();
  if (state.timer !== null) {
    clearTimeout(state.timer);
    state.timer = null;
  }
  if (state.flushing) {
    await state.flushing;
  }
  if (state.pending.size === 0 && state.pendingPages.size === 0) {
    return;
  }

  const batch = [...state.pending.values()];
  state.pending.clear();
  const pages = [...state.pendingPages.values()];
  state.pendingPages.clear();
  const now = Date.now();
  const prune = now - state.lastPrunedAt >= PRUNE_INTERVAL_MS;
  if (prune) {
    state.lastPrunedAt = now;
  }

  const run = (async (): Promise<void> => {
    if (batch.length > 0) {
      await writeHourlyBuckets(batch, logger);
    }
    if (pages.length > 0) {
      await writePageBuckets(pages, logger);
    }
    if (prune) {
      await prunePageBuckets(now, logger);
    }
  })().finally(() => {
    if (state.flushing === run) {
      state.flushing = null;
    }
  });

  state.flushing = run;
  await run;
}

async function writeHourlyBuckets(
  batch: readonly BufferedBucket[],
  logger: EndpointLogger | undefined,
): Promise<void> {
  try {
    await db
      .insert(crawlerVisits)
      .values(
        batch.map((entry) => ({
          bucketHour: entry.bucketHour,
          botFamily: entry.botFamily,
          visitCount: entry.count,
        })),
      )
      .onConflictDoUpdate({
        target: [crawlerVisits.bucketHour, crawlerVisits.botFamily],
        set: {
          visitCount: sql`${crawlerVisits.visitCount} + excluded.visit_count`,
        },
      });
  } catch (error) {
    logger?.warn("Failed to flush verified crawler visits", {
      ...crawlerWriteFailure(parseError(error)),
      buckets: batch.length,
    });
  }
}

async function writePageBuckets(
  pages: readonly BufferedPageBucket[],
  logger: EndpointLogger | undefined,
): Promise<void> {
  try {
    await db
      .insert(crawlerPageVisits)
      .values(
        pages.map((entry) => ({
          bucketDay: entry.bucketDay,
          path: entry.path,
          visitCount: entry.count,
        })),
      )
      .onConflictDoUpdate({
        target: [crawlerPageVisits.bucketDay, crawlerPageVisits.path],
        set: {
          visitCount: sql`${crawlerPageVisits.visitCount} + excluded.visit_count`,
        },
      });
  } catch (error) {
    logger?.warn("Failed to flush verified crawler page visits", {
      ...crawlerWriteFailure(parseError(error)),
      buckets: pages.length,
    });
  }
}

async function prunePageBuckets(
  now: number,
  logger: EndpointLogger | undefined,
): Promise<void> {
  try {
    await db
      .delete(crawlerPageVisits)
      .where(
        lt(
          crawlerPageVisits.bucketDay,
          new Date(now - CRAWLER_PAGE_VISIT_RETENTION_DAYS * DAY_MS),
        ),
      );
  } catch (error) {
    logger?.warn(
      "Failed to prune verified crawler page visits",
      crawlerWriteFailure(parseError(error)),
    );
  }
}

function crawlerWriteFailure(error: Error): {
  error: string;
  refusalDetail: {
    pgCheckoutTimeout: ReturnType<typeof checkoutTimeoutEvidence>;
  };
} {
  return {
    error: error.message,
    refusalDetail: { pgCheckoutTimeout: checkoutTimeoutEvidence(error) },
  };
}

/** Clear buffered crawler visits without writing (for unit tests). */
export function resetCrawlerVisitBuffer(): void {
  const state = bufferState();
  if (state.timer !== null) {
    clearTimeout(state.timer);
    state.timer = null;
  }
  state.pending.clear();
  state.pendingPages.clear();
}

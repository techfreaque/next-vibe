/**
 * Pure IndexNow helpers: which sitemap URLs still need a ping, and batching.
 * A URL is fingerprinted with its lastmod, so a changed lastmod resubmits it.
 */

import { createHash } from "node:crypto";

import { SEO_LOCALES } from "next-vibe/core/i18n/core/seo-locales";
import { z } from "zod";

import type { SitemapUrl } from "@/_pages/_root/sitemap.xml/build-sitemap";

import { INDEXNOW_URL_SLICE } from "./constants";
import { contentRevisionForPath, sitemapPathFromUrl } from "./revisions";

/** Short, stable fingerprint of one sitemap entry (URL + lastmod + optional content revision). */
export function fingerprintUrl({ url, lastmod, revision }: SitemapUrl): string {
  const payload = revision
    ? `${url}\n${lastmod ?? ""}\n${revision}`
    : `${url}\n${lastmod ?? ""}`;
  return createHash("sha256").update(payload).digest("hex").slice(0, 16);
}

/** Attach deploy-time content revisions to sitemap URLs so changed pages resubmit on deploy. */
export function withContentRevisions(
  urls: readonly SitemapUrl[],
  revisions?: Readonly<Record<string, string>>,
): Promise<SitemapUrl[]> {
  return mapUrlSlices(urls, INDEXNOW_URL_SLICE, (entry) => {
    const revision =
      entry.revision !== undefined
        ? entry.revision
        : contentRevisionForPath(sitemapPathFromUrl(entry.url), revisions);
    return revision ? { ...entry, revision } : entry;
  });
}

const fingerprintsSchema = z.array(z.string());

/** Stored fingerprint list; anything malformed counts as "nothing sent yet". */
export function parseFingerprints(value: string | null): Set<string> {
  if (!value) {
    return new Set();
  }
  try {
    const parsed = fingerprintsSchema.safeParse(JSON.parse(value));
    return new Set(parsed.success ? parsed.data : []);
  } catch {
    return new Set();
  }
}

export function serializeFingerprints(fingerprints: Iterable<string>): string {
  return JSON.stringify([...fingerprints].toSorted());
}

/**
 * Fingerprints of all entries, in order. Yields to the event loop after every
 * `sliceSize` hashes so a large sitemap never blocks the server in one go.
 */
export function fingerprintUrls(
  urls: readonly SitemapUrl[],
  sliceSize: number,
): Promise<string[]> {
  return mapUrlSlices(urls, sliceSize, fingerprintUrl);
}

/** Give HTTP/WS I/O and timers a macrotask turn between chunks of sitemap work. */
async function mapUrlSlices<T>(
  urls: readonly SitemapUrl[],
  sliceSize: number,
  mapUrl: (entry: SitemapUrl) => T,
): Promise<T[]> {
  const mapped: T[] = [];
  for (let index = 0; index < urls.length; index++) {
    if (index > 0 && index % sliceSize === 0) {
      await new Promise<void>((resolve) => {
        setTimeout(resolve, 0);
      });
    }
    const entry = urls[index];
    if (entry) {
      mapped.push(mapUrl(entry));
    }
  }
  return mapped;
}

/**
 * Entries whose fingerprint was never submitted (all of them with `force`).
 * Pass `fingerprints` (same order as `urls`) to reuse precomputed hashes.
 */
export function pendingUrls(
  urls: readonly SitemapUrl[],
  submitted: ReadonlySet<string>,
  force: boolean,
  fingerprints?: readonly string[],
): SitemapUrl[] {
  if (force) {
    return [...urls];
  }
  return urls.filter(
    (entry, index) =>
      !submitted.has(fingerprints?.[index] ?? fingerprintUrl(entry)),
  );
}

export function chunk<T>(items: readonly T[], size: number): T[][] {
  const batches: T[][] = [];
  for (let index = 0; index < items.length; index += size) {
    batches.push(items.slice(index, index + size));
  }
  return batches;
}

function urlPriorityTier(entry: SitemapUrl): number {
  // 0: Dated content (blog posts, updated skills, model changelog) first.
  if (entry.lastmod !== null) {
    return 0;
  }
  // 2: Large combinatorial model-compare pages last so core pages stream first.
  if (entry.url.includes("/models/compare/")) {
    return 2;
  }
  // 1: Core marketing, skill, model, create and docs pages.
  return 1;
}

/**
 * Order pending URLs so freshly dated content (blog posts, published skills,
 * changelog) streams before undated core pages, and compare pairs trickle last.
 *
 * Partition in O(N) into the three priority tiers and sort only the small dated
 * tier-0 subset so a 5,000+ URL sitemap avoids O(N log N) comparisons over
 * undated URLs on the shared event loop while preserving stable order.
 */
export function prioritizePendingUrls(
  pending: readonly SitemapUrl[],
): SitemapUrl[] {
  const dated: SitemapUrl[] = [];
  const core: SitemapUrl[] = [];
  const compare: SitemapUrl[] = [];
  for (const entry of pending) {
    const tier = urlPriorityTier(entry);
    if (tier === 0) {
      dated.push(entry);
    } else if (tier === 2) {
      compare.push(entry);
    } else {
      core.push(entry);
    }
  }
  dated.sort((a, b) => {
    if (a.lastmod !== null && b.lastmod !== null && a.lastmod !== b.lastmod) {
      return b.lastmod.localeCompare(a.lastmod);
    }
    return 0;
  });
  return [...dated, ...core, ...compare];
}

/**
 * Expand locale-less site paths (e.g. "/skill/thea", "/skills") into absolute
 * sitemap URLs across every indexable SEO locale.
 */
export function expandPathsToSeoUrls(
  baseUrl: string,
  paths: readonly string[],
  lastmod: string | null = null,
  revisions?: Readonly<Record<string, string>>,
): SitemapUrl[] {
  const base = baseUrl.replace(/\/+$/, "");
  const seen = new Set<string>();
  const entries: SitemapUrl[] = [];
  for (const rawPath of paths) {
    const normalized = rawPath.startsWith("/") ? rawPath : `/${rawPath}`;
    if (normalized === "/" || seen.has(normalized)) {
      continue;
    }
    seen.add(normalized);
    const revision =
      revisions !== undefined
        ? contentRevisionForPath(normalized, revisions)
        : undefined;
    for (const locale of SEO_LOCALES) {
      entries.push({
        url: `${base}/${locale}${normalized}`,
        lastmod,
        ...(revision ? { revision } : {}),
      });
    }
  }
  return entries;
}

import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { z } from "zod";

import { RENDERER_WARMUP_LOCALE } from "../renderer-warmup-token";

/**
 * Public page entries real visitors open, warmed before the proxy opens.
 *
 * Next loads a page entry's server module graph on its first request
 * (`preloadEntriesOnStart: false`, next.config.ts: preloading all ~1200
 * entries cost 11-20 s of main-thread CPU and ~650 MB per boot). The fixed
 * warm-up list covers the chat; every other busy public page paid its cold
 * load under traffic, and readiness saw the renderer miss its probe (prod
 * 2026-12-19 11:28:57 S2: the first /story/business request 80 min after
 * boot held the renderer 701 ms, 5488 fs reads, 2% steal: groups 5WGz,
 * BPF0, 6JIg).
 *
 * The list comes from the last week's page loads (web vitals TTFB samples)
 * mapped onto the build's page entries (`app-paths-manifest.json`), one URL
 * per entry, busiest first. Verified-crawler views (`crawler_page_visits`)
 * fill only the slots real visitors' entries leave free, so a page only
 * crawlers open (/story/business had 0 user loads in the 2026-12-19 window)
 * is warm too, and a bot can never push out a page a person opened. It
 * follows traffic and new pages by itself.
 */

/**
 * Upper bound on page entries warmed from traffic, beyond the fixed list.
 * Every entry with a page load in the window is warmed up to this bound
 * (prod 2026-12-19: 51 of 186 page entries had loads in 7 days).
 */
export const TRAFFIC_WARMUP_ENTRY_LIMIT = 60;
/** Days of page loads that rank the entries. */
export const TRAFFIC_WARMUP_DAYS = 7;
/** Landing paths read; enough to reach the entry limit past per-id URLs. */
export const TRAFFIC_WARMUP_PATH_SAMPLE = 400;

const LOCALE_PREFIX = /^\/([a-z]{2}-[A-Z]{2,6})(\/.*)?$/;
const PAGE_ENTRY = /^\/\[locale\](\/.*)?\/page$/;

type Segment =
  | { kind: "static"; value: string }
  | { kind: "dynamic" }
  | { kind: "catchAll"; optional: boolean };

export interface PageEntry {
  /** Manifest key without `/[locale]` and `/page`, e.g. `/models/[modelId]`. */
  entry: string;
  segments: Segment[];
}

function parseSegment(part: string): Segment {
  if (part.startsWith("[[...") && part.endsWith("]]")) {
    return { kind: "catchAll", optional: true };
  }
  if (part.startsWith("[...") && part.endsWith("]")) {
    return { kind: "catchAll", optional: false };
  }
  if (part.startsWith("[") && part.endsWith("]")) {
    return { kind: "dynamic" };
  }
  return { kind: "static", value: part };
}

/** Localized page entries of a Next build manifest, most specific first. */
export function pageEntriesFromManifest(
  manifestKeys: readonly string[],
): PageEntry[] {
  const entries: PageEntry[] = [];
  for (const key of manifestKeys) {
    const match = PAGE_ENTRY.exec(key);
    // The localized 404 catches retired and misspelled URLs, which should not take a warm-up slot.
    if (!match || match[1] === "/[...notFound]") {
      continue;
    }
    const entry = match[1] ?? "";
    entries.push({
      entry,
      segments: entry
        .split("/")
        .filter((part) => part !== "" && !/^\(.*\)$/.test(part))
        .map(parseSegment),
    });
  }
  return entries.toSorted((a, b) => {
    const length = Math.max(a.segments.length, b.segments.length);
    for (let i = 0; i < length; i++) {
      const left = a.segments[i];
      const right = b.segments[i];
      if (!left || !right) {
        return left ? -1 : 1;
      }
      const diff = rank(left) - rank(right);
      if (diff !== 0) {
        return diff;
      }
    }
    return 0;
  });
}

/** A static segment beats a dynamic one, which beats a catch-all. */
function rank(segment: Segment): number {
  return segment.kind === "static" ? 0 : segment.kind === "dynamic" ? 1 : 2;
}

function matches(
  segments: readonly Segment[],
  parts: readonly string[],
): boolean {
  for (let i = 0; i < segments.length; i++) {
    const segment = segments[i];
    if (!segment) {
      return false;
    }
    if (segment.kind === "catchAll") {
      return segment.optional || parts.length > i;
    }
    const part = parts[i];
    if (part === undefined) {
      return false;
    }
    if (segment.kind === "static" && segment.value !== part) {
      return false;
    }
  }
  return parts.length === segments.length;
}

/** The page entry a localized URL path renders, if any. */
export function entryForPath(
  path: string,
  entries: readonly PageEntry[],
): string | null {
  const match = LOCALE_PREFIX.exec(path);
  if (!match) {
    return null;
  }
  const parts = (match[2] ?? "").split("/").filter((part) => part !== "");
  return entries.find((entry) => matches(entry.segments, parts))?.entry ?? null;
}

/**
 * One URL per page entry, busiest entry first, skipping entries the fixed
 * list already warms. `rows` must be ordered by views, descending. Each URL
 * is rewritten to `locale`: visitors' locales are not all routed for the
 * warm-up's loopback request (en-US answers 308 there), and the costly part
 * is the entry's module graph, not the locale.
 */
export function trafficWarmupPaths(options: {
  rows: readonly { path: string }[];
  /** Crawler-ranked paths; used only for slots `rows` leave free. */
  crawlerRows?: readonly { path: string }[];
  entries: readonly PageEntry[];
  alreadyWarmed: readonly string[];
  limit: number;
  locale: string;
}): string[] {
  const seen = new Set<string>();
  for (const path of options.alreadyWarmed) {
    const entry = entryForPath(path, options.entries);
    if (entry !== null) {
      seen.add(entry);
    }
  }
  const paths: string[] = [];
  for (const { path } of [...options.rows, ...(options.crawlerRows ?? [])]) {
    if (paths.length >= options.limit) {
      break;
    }
    const entry = entryForPath(path, options.entries);
    if (entry === null || seen.has(entry)) {
      continue;
    }
    seen.add(entry);
    paths.push(`/${options.locale}${LOCALE_PREFIX.exec(path)?.[2] ?? ""}`);
  }
  return paths;
}

const appPathsManifestSchema = z.record(z.string(), z.string());

/** Every page and route of the build, as Next names them. */
async function readManifestKeys(distDir: string): Promise<string[]> {
  const raw = await readFile(
    join(distDir, "server", "app-paths-manifest.json"),
    "utf8",
  );
  const manifest = appPathsManifestSchema.safeParse(JSON.parse(raw));
  return manifest.success ? Object.keys(manifest.data) : [];
}

/** The build's page entries from `<distDir>/server/app-paths-manifest.json`. */
export async function readPageEntries(distDir: string): Promise<PageEntry[]> {
  return pageEntriesFromManifest(await readManifestKeys(distDir));
}

const BUILD_ENTRY = /^(.*)\/(?:page|route)$/;
const ROUTE_SUFFIX = "/route";

/**
 * The fixed warm-up paths this build has, plus its public documents
 * (`/sitemap.xml`, `/llms.txt`). A site builds its own routes only, so the
 * rest would answer 404 and warm nothing. The documents are what crawlers, and
 * the node's own page copies, ask for the moment the proxy opens: a cold
 * sitemap held the renderer 778 ms then (prod a01CbUb 2027-01-02).
 */
export function servedWarmupPaths(
  manifestKeys: readonly string[],
  fixed: readonly string[],
): string[] {
  const served: Segment[][] = [];
  const documents: string[] = [];
  for (const key of manifestKeys) {
    const entry = BUILD_ENTRY.exec(key)?.[1];
    // The catch-all 404 answers every path, so it proves no path is served.
    if (entry === undefined || entry.includes("[...notFound]")) {
      continue;
    }
    served.push(
      entry
        .split("/")
        .filter((part) => part !== "" && !/^\(.*\)$/.test(part))
        .map(parseSegment),
    );
    if (
      key.endsWith(ROUTE_SUFFIX) &&
      !entry.startsWith("/api") &&
      !entry.includes("[")
    ) {
      documents.push(entry);
    }
  }
  const kept = fixed.filter((path) => {
    const parts = path.split("/").filter((part) => part !== "");
    return served.some((segments) => matches(segments, parts));
  });
  return [...new Set([...kept, ...documents.toSorted()])];
}

/** {@link servedWarmupPaths} for the build in `distDir`. */
export async function loadServedWarmupPaths(
  distDir: string,
  fixed: readonly string[],
): Promise<string[]> {
  return servedWarmupPaths(await readManifestKeys(distDir), fixed);
}

/** The paths visitors and verified crawlers opened most, each busiest first. */
export async function loadBusyPaths(): Promise<{
  rows: { path: string }[];
  crawlerRows: { path: string }[];
}> {
  const [{ topLandingPaths }, { topCrawlerPaths }] = await Promise.all([
    import("@/analytics/web-vitals/top-landing-paths"),
    import("@/leads/growth/top-crawler-paths"),
  ]);
  const [rows, crawlerRows] = await Promise.all([
    topLandingPaths(TRAFFIC_WARMUP_DAYS, TRAFFIC_WARMUP_PATH_SAMPLE),
    topCrawlerPaths(TRAFFIC_WARMUP_DAYS, TRAFFIC_WARMUP_PATH_SAMPLE),
  ]);
  return { rows, crawlerRows };
}

/** Traffic-ranked warm-up URLs for this build, beyond `alreadyWarmed`. */
export async function loadTrafficWarmupPaths(
  distDir: string,
  alreadyWarmed: readonly string[],
): Promise<string[]> {
  const [busy, entries] = await Promise.all([
    loadBusyPaths(),
    readPageEntries(distDir),
  ]);
  return trafficWarmupPaths({
    ...busy,
    entries,
    alreadyWarmed,
    limit: TRAFFIC_WARMUP_ENTRY_LIMIT,
    locale: RENDERER_WARMUP_LOCALE,
  });
}

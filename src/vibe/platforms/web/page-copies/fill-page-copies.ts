import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { z } from "zod";

import type { EndpointLogger } from "../../../logger/types";
import {
  RENDERER_WARMUP_USER_AGENT,
  warmRenderer,
} from "../start/renderer-warmup";
import { loadBusyPaths } from "../start/traffic-warmup";

const MIN_PAUSE_MS = 900;
/** Nine parts rest to one part work: a tenth of the renderer's thread at most. */
const PAUSE_PER_RENDER = 9;
const SITEMAP_TIMEOUT_MS = 30_000;

const prerenderManifestSchema = z.object({
  routes: z.record(z.string(), z.object({})),
  dynamicRoutes: z.record(z.string(), z.object({ routeRegex: z.string() })),
});

/** Whether the build keeps the page of a path. All others read the request. */
export async function readKeptRoutes(
  distDir: string,
): Promise<(path: string) => boolean> {
  const manifest = prerenderManifestSchema.parse(
    JSON.parse(
      await readFile(join(distDir, "prerender-manifest.json"), "utf8"),
    ),
  );
  const patterns = Object.values(manifest.dynamicRoutes).map(
    ({ routeRegex }) => new RegExp(routeRegex),
  );
  return (path) =>
    Object.hasOwn(manifest.routes, path) ||
    patterns.some((pattern) => pattern.test(path));
}

/** Paths with their query from the `<loc>` lines of a sitemap or its index. */
export function sitemapPaths(xml: string): string[] {
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, location = ""]) => {
    const { pathname, search } = new URL(location.replaceAll("&amp;", "&"));
    return pathname + search;
  });
}

/** The listed pages that are kept, those people and crawlers open most first. */
export function pagesToFill(
  listed: readonly string[],
  busiest: readonly { path: string }[],
  isKept: (path: string) => boolean,
): string[] {
  const kept = new Set(listed.filter(isKept));
  return [
    ...new Set([
      ...busiest.map(({ path }) => path).filter((path) => kept.has(path)),
      ...kept,
    ]),
  ];
}

const sleep = (ms: number): Promise<void> =>
  new Promise((resolve) => {
    setTimeout(resolve, ms);
  });

async function readSitemap(baseUrl: string, path: string): Promise<string[]> {
  // oxlint-disable-next-line restricted/no-raw-fetch -- loopback request of this node to its own renderer
  const response = await fetch(baseUrl + path, {
    headers: {
      "user-agent": RENDERER_WARMUP_USER_AGENT,
      "x-forwarded-proto": "https",
    },
    signal: AbortSignal.timeout(SITEMAP_TIMEOUT_MS),
  });
  return response.ok ? sitemapPaths(await response.text()) : [];
}

/**
 * Renders every page of the sitemap once in the background after a start, so
 * a crawl in all languages meets finished copies (prod 2026-12-31 06:59: 415
 * requests in 5 s, four minutes after a start, 310 of them answered with 503).
 */
export async function fillPageCopies(options: {
  baseUrl: string;
  distDir: string;
  token: string;
  logger: EndpointLogger;
  isStopping: () => boolean;
}): Promise<void> {
  const startedAt = Date.now();
  const [isKept, busy, index] = await Promise.all([
    readKeptRoutes(options.distDir),
    loadBusyPaths(),
    readSitemap(options.baseUrl, "/sitemap.xml"),
  ]);
  const listed: string[] = [];
  for (const part of index) {
    await sleep(MIN_PAUSE_MS);
    listed.push(...(await readSitemap(options.baseUrl, part)));
  }
  const paths = pagesToFill(
    listed,
    [...busy.rows, ...busy.crawlerRows],
    isKept,
  );
  let failed = 0;
  for (const path of paths) {
    if (options.isStopping()) {
      return;
    }
    const [step] = await warmRenderer({
      baseUrl: options.baseUrl,
      token: options.token,
      paths: [path],
    });
    if (!step?.status || step.status >= 500) {
      failed++;
    }
    await sleep(Math.max(MIN_PAUSE_MS, (step?.ms ?? 0) * PAUSE_PER_RENDER));
  }
  options.logger.info("Public pages are ready as copies", {
    pages: paths.length,
    failed,
    minutes: Math.round((Date.now() - startedAt) / 60_000),
  });
}

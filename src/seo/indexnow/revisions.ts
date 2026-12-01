/**
 * Maps any public sitemap URL or locale-less site path to its generated
 * deploy-time content revision hash (from src/generated/seo/page-revisions.ts).
 */

import { PAGE_CONTENT_REVISIONS } from "@/generated/seo/page-revisions";

const LOCALE_SEGMENT_REGEX = /^\/[a-z]{2}-(?:[A-Z]{2}|GLOBAL)(?=\/|$)/;

/** Normalize a locale-less path (leading slash, no trailing slash). */
export function normalizeSitePath(rawPath: string): string {
  const withSlash = rawPath.startsWith("/") ? rawPath : `/${rawPath}`;
  return withSlash.length > 1 ? withSlash.replace(/\/+$/, "") : withSlash;
}

/** Extract the locale-less site path from an absolute sitemap URL. */
export function sitemapPathFromUrl(url: string): string {
  try {
    const pathname = new URL(url).pathname;
    const stripped = pathname.replace(LOCALE_SEGMENT_REGEX, "");
    return normalizeSitePath(stripped || "/");
  } catch {
    return normalizeSitePath(url.replace(LOCALE_SEGMENT_REGEX, ""));
  }
}

/**
 * Return the deploy-time content revision hash for a locale-less path, falling
 * back from exact static/blog/compare routes to dynamic route templates.
 */
export function contentRevisionForPath(
  rawPath: string,
  revisions: Readonly<Record<string, string>> = PAGE_CONTENT_REVISIONS,
): string | null {
  const path = normalizeSitePath(rawPath);
  const direct = revisions[path];
  if (direct !== undefined) {
    return direct;
  }
  if (path.startsWith("/models/compare/")) {
    return revisions["/models/compare/[a]/[b]"] ?? null;
  }
  if (
    path.startsWith("/models/") &&
    path !== "/models/compare" &&
    path !== "/models/changelog"
  ) {
    return revisions["/models/[modelId]"] ?? null;
  }
  if (path.startsWith("/create/")) {
    return revisions["/create/[kind]"] ?? null;
  }
  if (path.startsWith("/skill/")) {
    return revisions["/skill/[skillId]"] ?? null;
  }
  return null;
}

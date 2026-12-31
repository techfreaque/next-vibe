import { SITE_PAGES } from "@/generated/site/pages";

import { matchesPagePath } from "./page-path";

/**
 * Whether the active site has a page at `path` (no locale; query and hash are
 * ignored). Ask before shared code links to a page that a site may leave out.
 */
export function hasPage(
  path: string,
  pages: readonly string[] = SITE_PAGES,
): boolean {
  const wanted = path.split(/[?#]/, 1)[0] ?? "";
  return pages.some((pattern) => matchesPagePath(pattern, wanted));
}

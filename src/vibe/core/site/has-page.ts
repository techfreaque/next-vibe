import { SITE_PAGES } from "@/generated/site/pages";

function matches(pattern: readonly string[], path: readonly string[]): boolean {
  const [segment, ...rest] = pattern;
  if (segment === undefined) {
    return path.length === 0;
  }
  if (segment.startsWith("[...")) {
    return path.length > 0;
  }
  return (
    path[0] !== undefined &&
    (segment.startsWith("[") || segment === path[0]) &&
    matches(rest, path.slice(1))
  );
}

function segmentsOf(path: string): string[] {
  return path.split("/").filter(Boolean);
}

/**
 * Whether the active site has a page at `path` (no locale; query and hash are
 * ignored). Ask before shared code links to a page that a site may leave out.
 */
export function hasPage(
  path: string,
  pages: readonly string[] = SITE_PAGES,
): boolean {
  const wanted = segmentsOf(path.split(/[?#]/, 1)[0] ?? "");
  return pages.some((pattern) => matches(segmentsOf(pattern), wanted));
}

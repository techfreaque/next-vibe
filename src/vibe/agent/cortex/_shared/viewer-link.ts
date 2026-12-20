import type { CountryLanguage } from "next-vibe/core/i18n/core/config";

import { CORTEX_MAX_PATH_LENGTH } from "../constants";
import { cortexReadUrlPath } from "./document-download";
import {
  getLocaleRootsSync,
  NATIVE_WRITABLE_PREFIXES,
  VIRTUAL_MOUNTS,
} from "./roots";

export function cortexViewerHref(
  locale: CountryLanguage,
  path: string,
): string {
  return `/${locale}/cortex?${new URLSearchParams({ path }).toString()}`;
}

/** File roots that can be resolved automatically from chat or a viewer link. */
export function cortexViewerRoots(
  locale: CountryLanguage,
): ReadonlySet<string> {
  const { documents, memories } = getLocaleRootsSync(locale);
  const roots = new Set<string>([
    ...NATIVE_WRITABLE_PREFIXES,
    ...VIRTUAL_MOUNTS,
    documents,
    memories,
  ]);
  // A chat answer must not trigger reads on a connected machine.
  roots.delete("/ssh");
  return roots;
}

export function cortexViewerPath(
  path: string,
  roots: ReadonlySet<string>,
): string | null {
  const rootEnd = path.indexOf("/", 1);
  if (
    !path.startsWith("/") ||
    rootEnd < 0 ||
    path.length > CORTEX_MAX_PATH_LENGTH
  ) {
    return null;
  }
  if (!roots.has(path.slice(0, rootEnd))) {
    return null;
  }
  // oxlint-disable-next-line no-control-regex -- filesystem paths reject control characters
  if (/[\u0000-\u001F\u007F]/.test(path)) {
    return null;
  }
  if (
    path.endsWith("/") ||
    path.includes("\\") ||
    path
      .split("/")
      .some(
        (part, index) =>
          index > 0 && (!part.trim() || part === "." || part === ".."),
      )
  ) {
    return null;
  }
  return path;
}

export function cortexLinkDestination(
  href: string,
  origin: string | undefined,
  roots: ReadonlySet<string>,
): string | null {
  const readPath =
    origin || href.startsWith("/api/")
      ? cortexReadUrlPath(href, origin ?? "https://cortex.invalid")
      : null;
  if (readPath) {
    return cortexViewerPath(readPath, roots);
  }
  // CommonMark percent-encodes spaces and Unicode in link destinations.
  try {
    return cortexViewerPath(decodeURIComponent(href), roots);
  } catch {
    return null;
  }
}

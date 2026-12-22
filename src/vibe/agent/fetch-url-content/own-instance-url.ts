import { parseUrl } from "next-vibe/core/utils/parse-url";

const bare = (host: string): string => host.replace(/^www\./i, "");

export type OwnInstancePathCategory =
  | "api"
  | "chat"
  | "cortex"
  | "create"
  | "creator"
  | "docs"
  | "documents"
  | "files"
  | "gens"
  | "help"
  | "media-studio"
  | "models"
  | "pricing"
  | "root"
  | "shared"
  | "skill"
  | "skills"
  | "status"
  | "story"
  | "subscription"
  | "threads"
  | "tools"
  | "uploads"
  | "user"
  | "other";

const LOCALE_SEGMENT_RE = /^[a-z]{2}(?:-[a-z]{2,6})?$/i;

/**
 * True when the URL points at this instance: its public origin or the same
 * host with or without `www.`. The fetch tool runs on an external scraper, so
 * such a URL could only come back as a login wall while leaking the private
 * path to a third party. Own routes are resolved in-process instead.
 */
export function isOwnInstanceUrl(value: string, appUrl: string): boolean {
  const app = parseUrl(appUrl);
  if (!app || (!value.startsWith("/") && !/^https?:\/\//i.test(value))) {
    return false;
  }
  const url = parseUrl(value, app.href);
  if (!url) {
    return false;
  }
  return (
    url.protocol === app.protocol &&
    url.port === app.port &&
    bare(url.hostname.toLowerCase()) === bare(app.hostname.toLowerCase())
  );
}

/**
 * Safe structural bucket for an own-instance URL (no IDs, slugs, or query
 * parameters) so refusal logs show which app route family models tried to fetch.
 */
export function ownInstancePathCategory(
  value: string,
  appUrl: string,
): OwnInstancePathCategory {
  const app = parseUrl(appUrl);
  const url = app ? parseUrl(value, app.href) : null;
  if (!url) {
    return "other";
  }
  const segments = url.pathname
    .split("/")
    .map((s) => s.trim().toLowerCase())
    .filter((s) => s.length > 0);
  const first = segments[0];
  if (!first) {
    return "root";
  }
  if (first === "api") {
    return "api";
  }
  const route =
    LOCALE_SEGMENT_RE.test(first) && segments.length > 1
      ? segments[1]
      : LOCALE_SEGMENT_RE.test(first)
        ? "root"
        : first;
  switch (route) {
    case "api":
    case "chat":
    case "cortex":
    case "create":
    case "creator":
    case "docs":
    case "documents":
    case "files":
    case "gens":
    case "help":
    case "media-studio":
    case "models":
    case "pricing":
    case "root":
    case "shared":
    case "skill":
    case "skills":
    case "status":
    case "story":
    case "subscription":
    case "threads":
    case "tools":
    case "uploads":
    case "user":
      return route;
    default:
      return "other";
  }
}

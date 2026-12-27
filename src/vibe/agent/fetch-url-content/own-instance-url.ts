import { parseUrl } from "next-vibe/core/utils/parse-url";
import { isPublicDocumentPath } from "next-vibe/platforms/web/middleware/public-document";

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
 * path to a third party. Own routes are resolved in-process instead, and
 * public pages (isOwnPublicPage) are fetched like any other site.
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

/** Pages anyone can read without an account: they show no account data. */
const PUBLIC_PAGE_CATEGORIES: ReadonlySet<OwnInstancePathCategory> = new Set([
  "docs",
  "help",
  "models",
  "pricing",
  "root",
  "story",
]);

/**
 * The plan and price pages. /pricing redirects to them; a fetch carries no
 * cookies, so it reads what every visitor reads. The credit history is empty
 * without an account and stays refused (prod RIcBi_2cDA7MEbD4 2026-12-27).
 */
const PUBLIC_PRICE_PAGE =
  /^(?:\/[a-z]{2}(?:-[a-z]{2,6})?)?\/subscription(?:\/(?:overview|buy|prices))?\/?$/i;

/**
 * A public page of this instance. People ask the assistant how the app works,
 * and it looked in the help, docs, pricing and blog pages (prod 2026-12-24
 * A2YDko13, 31 refusals). No query string: it could carry a private value.
 */
export function isOwnPublicPage(value: string, appUrl: string): boolean {
  const url = parseUrl(value);
  return (
    url !== null &&
    url.search === "" &&
    isOwnInstanceUrl(value, appUrl) &&
    (PUBLIC_PAGE_CATEGORIES.has(ownInstancePathCategory(value, appUrl)) ||
      PUBLIC_PRICE_PAGE.test(url.pathname) ||
      isPublicDocumentPath(url.pathname))
  );
}

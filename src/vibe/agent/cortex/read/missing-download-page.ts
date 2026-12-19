/**
 * Cortex download link opened by hand for a file that does not exist.
 *
 * A download link pasted into the address bar, edited by hand ("swap the
 * chapter name") or kept as a bookmark can name a file the owner never had
 * or has since renamed. The browser shows the response as the page, so a raw
 * JSON 404 leaves the reader stuck. This page names the missing path and
 * lists the files that do exist in that folder as one-click downloads.
 */

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";

import { cortexDownloadUrl } from "../_shared/document-download";
import type { CortexReadT } from "./i18n";

/** Most files listed on the page; a folder this large is rare. */
const MAX_LISTED_FILES = 200;

/**
 * A signed-in owner opened a download link directly: a user-activated
 * top-level navigation without a referer. That is a link typed, pasted,
 * bookmarked or opened from another app, and also a link clicked in a chat:
 * chat links open in a new tab with rel="noreferrer", so they arrive
 * same-origin with no referer. Those links are text a model wrote (prod
 * 9dvMLuD3ElzgPax2 2026-12-18: an incognito chat's answer named a
 * /documents file in a Cortex that holds no files, and the click showed raw
 * JSON). A same-origin navigation that carries a referer (a page of ours
 * that links without noreferrer) stays a warning: that link is ours.
 *
 * One referer is chat text too: a single chat thread page. "Save link as"
 * and other download navigations from the chat keep the referer even on a
 * noreferrer link and arrive with Sec-Fetch-Dest empty (prod 9dvMLuD3 again
 * 2026-12-19 12:58, Chrome: an incognito answer by a user created 19 min
 * earlier with an empty Cortex, referer the incognito thread).
 */
export function isDirectDownloadNavigation(request: Request): boolean {
  if (request.method !== "GET") {
    return false;
  }
  const fetchSite = request.headers.get("sec-fetch-site");
  if (request.headers.get("sec-fetch-mode") !== "navigate") {
    return false;
  }
  const referer = request.headers.get("referer");
  if (referer !== null) {
    const dest = request.headers.get("sec-fetch-dest");
    return (
      fetchSite === "same-origin" &&
      (dest === "document" || dest === "empty") &&
      // Same-origin: the browser vouches that the referer page is ours.
      isChatThreadPage(referer)
    );
  }
  if (request.headers.get("sec-fetch-dest") !== "document") {
    return false;
  }
  // Same-origin without a referer is a noreferrer chat link however it was
  // opened. An Android WebView that loads a tapped link itself carries no
  // user activation, so no Sec-Fetch-User (prod 9dvMLuD3ElzgPax2 2026-12-19
  // 18:42: in-app browser, navigate + same-origin + document, no referer,
  // got the raw JSON 404).
  if (fetchSite === "same-origin") {
    return true;
  }
  return (
    request.headers.get("sec-fetch-user") === "?1" &&
    (fetchSite === "none" || fetchSite === "cross-site")
  );
}

/** One chat thread of ours: /<locale>/threads/<folder>/<threadId>. */
function isChatThreadPage(referer: string): boolean {
  const page = URL.parse(referer);
  return (
    page !== null &&
    /^\/[a-z]{2}-[A-Z]{2,6}\/threads\/[^/]+\/[0-9a-f-]{36}\/?$/.test(
      page.pathname,
    )
  );
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function lastSegment(path: string): string {
  return path.slice(path.lastIndexOf("/") + 1);
}

/** Localized HTML 404 for a missing Cortex download, with the folder's files. */
export function buildMissingDownloadPage({
  locale,
  path,
  folder,
  filePaths,
  t,
}: {
  locale: CountryLanguage;
  /** Canonical path that was requested. */
  path: string;
  /** Canonical parent folder of `path`. */
  folder: string;
  /** Canonical paths of the files that exist in `folder`. */
  filePaths: readonly string[];
  t: CortexReadT;
}): Response {
  const lang = escapeHtml(locale.split("-")[0] ?? "en");
  const title = escapeHtml(t("get.missingDownload.title"));
  const description = escapeHtml(
    t("get.missingDownload.description", { path }),
  );
  const listed = filePaths.slice(0, MAX_LISTED_FILES);
  const files =
    listed.length > 0
      ? `<h2>${escapeHtml(t("get.missingDownload.filesHeading", { folder }))}</h2>
    <ul>
${listed
  .map(
    (filePath) =>
      `      <li><a href="${escapeHtml(cortexDownloadUrl("", locale, filePath))}">${escapeHtml(lastSegment(filePath))}</a></li>`,
  )
  .join("\n")}
    </ul>`
      : `<p>${escapeHtml(t("get.missingDownload.noFiles", { folder }))}</p>`;
  const cortexLabel = escapeHtml(t("get.missingDownload.openCortex"));
  const cortexHref = `/${escapeHtml(locale)}/cortex`;
  const html = `<!doctype html>
<html lang="${lang}">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${title}</title>
  <style>
    :root { color-scheme: light dark; }
    body { margin: 0; min-height: 100vh; display: grid; place-items: center; padding: 24px; font-family: system-ui, -apple-system, sans-serif; background: Canvas; color: CanvasText; }
    main { max-width: 520px; width: 100%; border: 1px solid color-mix(in srgb, CanvasText 15%, transparent); border-radius: 12px; padding: 24px; }
    h1 { margin: 0 0 8px; font-size: 1.125rem; }
    h2 { margin: 0 0 8px; font-size: 0.9375rem; }
    p { margin: 0 0 18px; line-height: 1.5; opacity: 0.8; font-size: 0.9375rem; overflow-wrap: anywhere; }
    ul { margin: 0 0 18px; padding-left: 20px; line-height: 1.8; }
    li a { color: LinkText; overflow-wrap: anywhere; }
    .cortex { display: inline-block; padding: 10px 16px; border-radius: 8px; text-decoration: none; font-weight: 500; background: CanvasText; color: Canvas; }
  </style>
</head>
<body>
  <main>
    <h1>${title}</h1>
    <p>${description}</p>
    ${files}
    <a class="cortex" href="${cortexHref}">${cortexLabel}</a>
  </main>
</body>
</html>`;
  return new Response(html, {
    status: 404,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "private, no-store",
      "Referrer-Policy": "no-referrer",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy":
        "default-src 'none'; style-src 'unsafe-inline'",
    },
  });
}

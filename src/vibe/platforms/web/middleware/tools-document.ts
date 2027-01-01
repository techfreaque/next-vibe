import { createHash } from "node:crypto";

import {
  type CountryLanguage,
  CountryLanguageValues,
  defaultLocale,
} from "../../../core/i18n/core/config";
import { getLanguageAndCountryFromLocale } from "../../../core/i18n/core/language-utils";
import { scopedTranslation } from "../../../identity/middleware/lead-id/i18n";

export function isToolsDocument(
  request: Pick<Request, "method" | "headers">,
  pathname: string,
): boolean {
  return (
    /^(?:\/(?:[a-z]{2}-[a-z]+))?\/tools(?:\/|$)/i.test(pathname) &&
    isPageRequest(request)
  );
}

/**
 * A browser asking for a page to show: never a submitted form, an API call or
 * a script's own request.
 */
export function isPageRequest(
  request: Pick<Request, "method" | "headers">,
): boolean {
  return (
    (request.headers.get("sec-fetch-mode") ?? "navigate") === "navigate" &&
    (request.method === "GET" || request.method === "HEAD") &&
    !request.headers.has("rsc") &&
    !request.headers.has("x-tsr-serverfn") &&
    !!request.headers.get("accept")?.includes("text/html")
  );
}

/** Safari before 16.4, and a browser behind a proxy that strips them. */
export function sendsNoFetchMetadata(
  request: Pick<Request, "headers">,
): boolean {
  return !["site", "mode", "dest"].some((part) =>
    request.headers.has(`sec-fetch-${part}`),
  );
}

export function toolsDocumentLocale(pathname: string): CountryLanguage {
  const requested = pathname.split("/")[1];
  return (
    Object.values(CountryLanguageValues).find(
      (locale) => locale === requested,
    ) ?? defaultLocale
  );
}

/**
 * Loads the address again after about 5, 10, 20 and 40 s, then every 36 to
 * 60 s. Each wait is spread by a quarter either way, and a tab in the
 * background waits until it is shown, so open pages do not reach a struggling
 * server in step. The count lives in the tab and starts over after 5 minutes.
 */
const RETRY_SCRIPT = `(function(){
var key="vibe-page-retry:"+location.pathname,count=0;
try{var last=JSON.parse(sessionStorage.getItem(key)||"null");
if(last&&Date.now()-last.at<300000)count=last.count+1;
sessionStorage.setItem(key,JSON.stringify({count:count,at:Date.now()}));}catch(e){count=4;}
function load(){if(document.hidden)document.addEventListener("visibilitychange",load,{once:true});else location.reload();}
setTimeout(load,Math.min(48,5*Math.pow(2,count))*(750+Math.random()*500));
})()`;
const RETRY_SCRIPT_HASH = createHash("sha256")
  .update(RETRY_SCRIPT)
  .digest("base64");

export const toolsDocumentHeaders = {
  "Cache-Control": "no-store",
  "Content-Type": "text/html; charset=utf-8",
  "Content-Security-Policy": `default-src 'none'; script-src 'sha256-${RETRY_SCRIPT_HASH}'; style-src 'unsafe-inline'; base-uri 'none'; frame-ancestors 'none'`,
};

/** A navigation failure can precede every app asset, including its style sheet. */
export function toolsDocumentHtml(locale: CountryLanguage): string {
  const { t } = scopedTranslation.scopedT(locale);
  return retryDocumentHtml(locale, t("toolsUnavailable.title"));
}

/** Any page the server could not prepare in time. */
export function pageRetryHtml(locale: CountryLanguage): string {
  const { t } = scopedTranslation.scopedT(locale);
  return retryDocumentHtml(locale, t("pageRetry.title"));
}

function retryDocumentHtml(locale: CountryLanguage, title: string): string {
  const { t } = scopedTranslation.scopedT(locale);
  return noticeDocumentHtml(locale, {
    title,
    description: t("pageRetry.description"),
    reload: t("pageRetry.reload"),
    loadsAgain: true,
  });
}

/** A self-contained page: one message and a link that reloads the address. */
export function noticeDocumentHtml(
  locale: CountryLanguage,
  {
    title,
    description,
    reload,
    loadsAgain = false,
  }: {
    title: string;
    description: string;
    reload: string;
    /** The page also loads its address again by itself. */
    loadsAgain?: boolean;
  },
): string {
  const { language } = getLanguageAndCountryFromLocale(locale);
  return `<!doctype html><html lang="${language}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${title}</title><style>
:root {
  color-scheme: light dark;
  font: 100%/1.5 "Inter Variable", Inter, ui-sans-serif, system-ui, sans-serif;
  --background: #f7f8fb;
  --foreground: #141a2b;
  --card: #fff;
  --muted-foreground: #5f6779;
  --border: #dfe3eb;
  --primary: #2251e0;
}
@media (prefers-color-scheme: dark) {
  :root {
    --background: #0c0f17;
    --foreground: #eef1f7;
    --card: #121723;
    --muted-foreground: #949db0;
    --border: #252d3f;
    --primary: #3565e9;
  }
}
* { box-sizing: border-box; }
body {
  margin: 0;
  padding: clamp(1rem, 5vw, 3rem);
  background: var(--background);
  color: var(--foreground);
}
main {
  max-width: 35rem;
  margin: clamp(2rem, 12vh, 7rem) auto;
  padding: clamp(1.25rem, 5vw, 2.5rem);
  border: 1px solid var(--border);
  border-radius: 1rem;
  background: var(--card);
  overflow-wrap: anywhere;
}
h1 { font-size: clamp(1.4rem, 5vw, 2rem); line-height: 1.2; margin: 0; }
p { color: var(--muted-foreground); margin: 0.75rem 0 1.5rem; }
a, a:visited {
  display: inline-flex;
  align-items: center;
  min-height: 2.75rem;
  padding: 0.5rem 1rem;
  border: 1px solid transparent;
  border-radius: 0.5rem;
  background: var(--primary);
  color: #fff;
  font-weight: 600;
  text-decoration: none;
}
a:hover { filter: brightness(0.94); }
a:focus-visible { outline: 3px solid var(--primary); outline-offset: 3px; }
@media (forced-colors: active) {
  a, a:visited { border-color: ButtonText; }
  a:focus-visible { outline-color: Highlight; }
}
</style></head><body><main><h1>${title}</h1><p>${description}</p><a href="">${reload}</a></main>${loadsAgain ? `<script>${RETRY_SCRIPT}</script>` : ""}</body></html>`;
}

export const CHROME_131_CRAWLER_UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
export const CHROME_131_CRAWLER_REFERRER_HOST = "google.com";
export const CHROME_131_CRAWLER_REFERRER_PATH = "/";

/** The crawler's only Fetch Metadata header is Sec-Fetch-Site. Chrome sends mode and destination too. */
export function matchesChrome131CrawlerHeaders(headers: Headers): boolean {
  if (
    headers.get("user-agent") !== CHROME_131_CRAWLER_UA ||
    !headers.get("accept")?.includes("text/html") ||
    headers.has("cookie") ||
    headers.has("sec-fetch-mode") ||
    headers.has("sec-fetch-dest") ||
    headers.has("sec-fetch-user") ||
    headers.has("sec-ch-ua") ||
    headers.has("rsc")
  ) {
    return false;
  }
  const referrer = headers.get("referer")?.replace(/\/$/, "");
  return (
    referrer === `https://${CHROME_131_CRAWLER_REFERRER_HOST}` ||
    referrer === `https://www.${CHROME_131_CRAWLER_REFERRER_HOST}`
  );
}

/** Postgres regex: reduced Mac Chrome UAs of the 2026-11 crawler cohort (majors 133/142/150/158). */
export const MAC_CHROME_CRAWLER_UA_PATTERN =
  "^Mozilla/5\\.0 \\(Macintosh; Intel Mac OS X [0-9_]+\\) AppleWebKit/537\\.36 \\(KHTML, like Gecko\\) Chrome/(133|142|150|158)\\.0\\.0\\.0 Safari/537\\.36$";

const macChromeCrawlerAgent = new RegExp(MAC_CHROME_CRAWLER_UA_PATTERN);

/** Match only the direct navigation shape without browser activation or hints. */
export function matchesMacChromeModelCrawlerHeaders(headers: Headers): boolean {
  const destination = headers.get("sec-fetch-dest");
  return (
    macChromeCrawlerAgent.test(headers.get("user-agent") ?? "") &&
    headers.get("sec-fetch-mode") === "navigate" &&
    (destination === "document" || destination === null) &&
    !headers.has("cookie") &&
    !headers.has("referer") &&
    !headers.has("sec-fetch-user") &&
    !headers.has("sec-ch-ua") &&
    !headers.has("sec-ch-ua-mobile") &&
    !headers.has("sec-ch-ua-platform") &&
    !headers.has("rsc") &&
    !headers.has("purpose") &&
    !headers.has("sec-purpose")
  );
}

/**
 * High-entropy User-Agent Client Hints. Chrome sends them only to a site that
 * asked for them with Accept-CH, and this site never does, so a browser never
 * sends them here. Prod 2026-12-19 02:01: a residential-proxy scraper (hundreds
 * of /16s, 2 s client timeout) sent the full set on cookieless /models/compare
 * navigations. In the previous 24 h of edge logs with request headers, none
 * of the 462 requests carrying a cookie had any of them, and all 67 requests
 * that had them were cookieless.
 */
const HIGH_ENTROPY_CLIENT_HINTS = [
  "sec-ch-ua-arch",
  "sec-ch-ua-bitness",
  "sec-ch-ua-full-version",
  "sec-ch-ua-full-version-list",
  "sec-ch-ua-model",
  "sec-ch-ua-platform-version",
  "sec-ch-ua-wow64",
] as const;

/** A cookieless request carrying client hints this site never asked for. */
export function hasUnsolicitedHighEntropyClientHints(
  headers: Headers,
): boolean {
  return (
    !headers.has("cookie") &&
    HIGH_ENTROPY_CLIENT_HINTS.some((name) => headers.has(name))
  );
}

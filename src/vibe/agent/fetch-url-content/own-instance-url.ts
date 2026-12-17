import { parseUrl } from "next-vibe/core/utils/parse-url";

const bare = (host: string): string => host.replace(/^www\./i, "");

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

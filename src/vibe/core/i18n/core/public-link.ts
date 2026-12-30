/**
 * Links that leave the site: mails, posts, share buttons, texts of the AI.
 *
 * They carry no locale, so whoever opens one gets the page in their own
 * language (detectLocale in platforms/web/middleware/language). Canonical,
 * hreflang, sitemap, feeds, structured data, API paths and links inside the
 * site keep their locale and do not belong here.
 */

import { coreClientEnv } from "../../env-client";
import type { CountryLanguage } from "./config";

/**
 * Language of the person a link was written for. The proxy reads it when the
 * device has no locale cookie and takes it out of the address.
 */
export const READER_LOCALE_PARAM = "lang";

const READER_LOCALE_PAIR = new RegExp(
  `^${READER_LOCALE_PARAM}=[a-z]{2}-[A-Z]{2,6}$`,
);
const LOCALE_PREFIX = /^\/[a-z]{2}-[A-Z]{2,6}(?=\/|$)/;

interface PublicLinkOptions {
  /** Another origin than this app's, such as a connected instance. */
  origin?: string;
  /** Only for a message to one person whose language we know. */
  reader?: CountryLanguage;
}

/** The absolute address of one of our pages, without a locale. */
export function publicLink(
  path: string,
  {
    origin = coreClientEnv.NEXT_PUBLIC_APP_URL,
    reader,
  }: PublicLinkOptions = {},
): string {
  const base = new URL(origin);
  const url = new URL(path, base);
  if (url.origin !== base.origin) {
    return path;
  }
  url.pathname = url.pathname.replace(LOCALE_PREFIX, "") || "/";
  if (reader) {
    url.search = withoutReaderLocale(url.search);
    // Appended as text: URLSearchParams would write the other values anew.
    url.search += `${url.search ? "&" : "?"}${READER_LOCALE_PARAM}=${reader}`;
  }
  return url.href;
}

/** A query string without the reader's language, every other value untouched. */
export function withoutReaderLocale(search: string): string {
  const kept = search
    .replace(/^\?/, "")
    .split("&")
    .filter((pair) => pair && !READER_LOCALE_PAIR.test(pair));
  return kept.length > 0 ? `?${kept.join("&")}` : "";
}

/**
 * The same page address with the locale in front, for a redirect that already
 * knows the reader's language. API paths, short links, files and other sites
 * stay as they are.
 */
export function withLocale(
  address: string,
  locale: CountryLanguage,
  origin: string = coreClientEnv.NEXT_PUBLIC_APP_URL,
): string {
  const base = new URL(origin);
  const url = new URL(address, base);
  if (
    url.origin !== base.origin ||
    LOCALE_PREFIX.test(url.pathname) ||
    /^\/(?:api|r)(?:\/|$)|\.[a-z0-9]{2,5}$/i.test(url.pathname)
  ) {
    return address;
  }
  const page = url.pathname === "/" ? "" : url.pathname;
  url.search = withoutReaderLocale(url.search);
  return `${address.startsWith("/") ? "" : base.origin}/${locale}${page}${url.search}${url.hash}`;
}

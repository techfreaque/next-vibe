/**
 * Post-auth return path ("callbackUrl") shared by the login and signup pages
 * and their widgets. Only same-site absolute paths pass: anything else would
 * be an open redirect (or a javascript: URL in assignUrl). A page this site
 * does not have is no way back either.
 */

import {
  type CountryLanguage,
  CountryLanguageValues,
} from "next-vibe/core/i18n/core/config";
import { hasPage } from "next-vibe/core/site/has-page";

export const CALLBACK_URL_PARAM = "callbackUrl";

/**
 * The signup and login definitions accept at most this many characters. A
 * longer path (a callback that nested earlier callbacks) used to reach the
 * hidden field and block every submit with an error the user could not see.
 */
export const CALLBACK_URL_MAX_LENGTH = 2048;

export function safeCallbackPath(
  value: string | null | undefined,
): string | null {
  if (
    !value ||
    value.length > CALLBACK_URL_MAX_LENGTH ||
    !value.startsWith("/") ||
    /[\t\r\n]/.test(value) ||
    value.startsWith("//") ||
    value.includes("\\") ||
    value.includes("://")
  ) {
    return null;
  }
  const [, locale = "", page = ""] = /^\/([^/?#]+)([^?#]*)/.exec(value) ?? [];
  return Object.hasOwn(CountryLanguageValues, locale) && !hasPage(page)
    ? null
    : value;
}

/**
 * Locale-prefixed link to another auth page that keeps the return path, so
 * "Already have an account? Sign in" (and the reverse) still lands the user
 * where they were headed, e.g. the referral dashboard.
 */
export function authPageHref(
  locale: CountryLanguage,
  page: "login" | "signup" | "reset-password",
  callbackUrl: string | null | undefined,
): string {
  const base = `/${locale}/user/${page}`;
  const safe = safeCallbackPath(callbackUrl);
  return safe
    ? `${base}?${CALLBACK_URL_PARAM}=${encodeURIComponent(safe)}`
    : base;
}

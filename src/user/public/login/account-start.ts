import { hasPage } from "next-vibe/core/site/has-page";

type OnSite = (path: string) => boolean;

/**
 * Where a signed-in person goes on when no page is named, without the locale.
 * The start page of a site with chat opens the chat by itself.
 */
export function signedInPath(onSite: OnSite = hasPage): string {
  return !onSite("/threads") && onSite("/user/settings")
    ? "/user/settings"
    : "";
}

/**
 * Where a mail leads an account, without the locale. Its reader may be signed
 * out: the sign-in page sends signed-in people on by itself.
 */
export function accountStartPath(onSite: OnSite = hasPage): string {
  return onSite("/threads") ? "/threads" : "/user/login";
}

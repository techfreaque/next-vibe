import type {
  DomEnvironmentHints,
  DomGuardEvent,
} from "next-vibe/ui/lib/dom-mutation-guard";

import { isBrowserTranslatedPage } from "../../../logger/global-error-listeners";

/**
 * Unverified repairs that are all `alreadyDetached` removals on a page a
 * browser translator rewrote (now, or earlier on this page load: "show
 * original" restores `<html lang>` but leaves the translator's nodes) are the
 * translator's own text replacements, counted as DOM_TRANSLATOR_DETACHED.
 * Prod 12-05..12-11: YaBrowser ru, Chrome/Google pl+ru, Edge zh-CN/zh-TW.
 * Any other unverified repair stays a warning.
 */
export function isTranslatorDetachedOnly(
  event: Pick<
    DomGuardEvent,
    "uncertainCount" | "uncertainDetachedCount" | "path"
  >,
  hints: Pick<
    DomEnvironmentHints,
    "translatedClass" | "fontWrapperCount" | "extensionMarkers" | "htmlLang"
  >,
  translatorSeenOnPage: boolean,
): boolean {
  return (
    event.uncertainCount > 0 &&
    event.uncertainDetachedCount === event.uncertainCount &&
    (translatorSeenOnPage ||
      isBrowserTranslatedPage({ ...hints, pathname: event.path }))
  );
}

import type {
  DomEnvironmentHints,
  DomGuardEvent,
} from "next-vibe/ui/lib/dom-mutation-guard";

import { isBrowserTranslatedPage } from "../../../logger/global-error-listeners";

/**
 * Unverified repairs that are all `alreadyDetached` removals, or insertions
 * whose reference node was already detached, on a page a browser translator
 * rewrote (now, or earlier on this page load: "show original" restores
 * `<html lang>` but leaves the translator's nodes) are the translator's own
 * text replacements, counted as DOM_TRANSLATOR_DETACHED. Prod 12-05..12-11:
 * YaBrowser ru, Chrome/Google pl+ru, Edge zh-CN/zh-TW; lnIdIAriioDtNlsK
 * (2026-12-17, iOS Safari, `<html lang>` zh-CN on an en-GLOBAL thread):
 * 3 `LI > #text` removals already detached and 3 insertions next to those
 * detached text nodes. Any other unverified repair stays a warning.
 */
export function isTranslatorDetachedOnly(
  event: Pick<
    DomGuardEvent,
    | "uncertainCount"
    | "uncertainDetachedCount"
    | "uncertainDetachedReferenceCount"
    | "path"
  >,
  hints: Pick<
    DomEnvironmentHints,
    "translatedClass" | "fontWrapperCount" | "extensionMarkers" | "htmlLang"
  >,
  translatorSeenOnPage: boolean,
): boolean {
  return (
    event.uncertainCount > 0 &&
    event.uncertainDetachedCount + event.uncertainDetachedReferenceCount ===
      event.uncertainCount &&
    (translatorSeenOnPage ||
      isBrowserTranslatedPage({ ...hints, pathname: event.path }))
  );
}

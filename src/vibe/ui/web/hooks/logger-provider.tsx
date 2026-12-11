"use client";

import {
  type DomEnvironmentHints,
  type DomGuardEvent,
  setDomGuardReporter,
} from "next-vibe/ui/lib/dom-mutation-guard";
import { getSessionItem, setSessionItem } from "next-vibe/ui/lib/storage";
import { type JSX, type ReactNode, useEffect, useMemo } from "react";
import { v4 as uuidv4 } from "uuid";

import type { CountryLanguage } from "../../../core/i18n/core/config";
import { createClientLogger } from "../../../logger/client";
import { LoggerContext } from "../../../logger/context";
import {
  installGlobalErrorListeners,
  isBrowserTranslatedPage,
} from "../../../logger/global-error-listeners";
import { OperationalOutcome } from "../../../logger/operational-outcomes";
import type { EndpointLogger } from "../../../logger/types";

export { LoggerContext } from "../../../logger/context";

/** Stable per-tab ID stored in sessionStorage - new tab = new ID, refresh = same ID */
function getOrCreateTabId(logger: EndpointLogger): string {
  try {
    const existing = getSessionItem("vibe-tab-id", logger);
    if (existing) {
      return existing;
    }
    const id = uuidv4();
    setSessionItem("vibe-tab-id", id, logger);
    return id;
  } catch {
    // SSR or storage unavailable - use a one-off ID (won't persist but won't crash)
    return uuidv4();
  }
}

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

export function LoggerProvider({
  locale,
  children,
}: {
  locale: CountryLanguage;
  children: ReactNode;
}): JSX.Element {
  const logger = useMemo(() => {
    // The WS client no longer takes a global logger — it threads an EndpointLogger
    // per subscribe/preWarm call (see websocket/client.ts), so nothing to set here.
    // Bootstrap logger (no tab id yet) so a sessionStorage failure while
    // reading the tab id is still reported.
    const bootstrapLogger = createClientLogger(false, locale);
    return createClientLogger(false, locale, getOrCreateTabId(bootstrapLogger));
    // locale changes are rare but must re-create so API calls use correct path
  }, [locale]);

  // window "error" / "unhandledrejection" / CSP violations -> error log.
  // Idempotent: a re-render or locale change only swaps the reporting logger.
  useEffect(() => {
    installGlobalErrorListeners(logger);
  }, [logger]);

  // Surface every DOM mutation the translator/extension guard had to tolerate
  // (see dom-mutation-guard.ts) - those used to crash React with
  // "Failed to execute 'insertBefore' on 'Node'".
  useEffect(() => {
    if (typeof document === "undefined") {
      return undefined;
    }
    let translatorSeenOnPage = false;
    return setDomGuardReporter((event, hints) => {
      const evidence = { ...event, ...hints, pageLocale: locale };
      if (event.outcomeCount > 0) {
        logger.info(OperationalOutcome.DOM_ADJUSTED, evidence);
      }
      const translatorDetached = isTranslatorDetachedOnly(
        event,
        hints,
        translatorSeenOnPage,
      );
      translatorSeenOnPage ||= isBrowserTranslatedPage({
        ...hints,
        pathname: event.path,
      });
      if (translatorDetached) {
        logger.info(OperationalOutcome.DOM_TRANSLATOR_DETACHED, evidence);
      } else if (event.uncertainCount > 0) {
        logger.warn(
          "[dom-guard] Foreign DOM mutation has an unverified repair",
          evidence,
        );
      }
    });
  }, [logger, locale]);

  return (
    <LoggerContext.Provider value={logger}>{children}</LoggerContext.Provider>
  );
}

"use client";

/**
 * The reader's time zone. A script in the root layout keeps it in a cookie, so
 * the server writes the same times as the browser and nothing moves when the
 * page starts to run. A page without the provider starts in UTC and changes to
 * the reader's zone after hydration, never during it.
 */

import {
  type Context,
  createContext,
  type JSX,
  type ReactNode,
  useContext,
  useSyncExternalStore,
} from "react";

import type { CountryLanguage } from "../../core/i18n/core/config";
import { toIntlLocale } from "../../core/i18n/core/language-utils";
import { formatSimpleDate } from "../../core/i18n/core/localization-utils";
import {
  FALLBACK_TIME_ZONE,
  getRuntimeTimeZone,
} from "../../core/utils/time-zone";

declare global {
  var __vibeViewerTimeZoneContext: Context<string | null> | undefined;
}

/** The zone the server used; null when the browser had not told it yet. */
const ViewerTimeZoneContext = (globalThis.__vibeViewerTimeZoneContext ??=
  createContext<string | null>(null));

const subscribeNever = (): (() => void) => () => undefined;

export function ViewerTimeZoneProvider({
  timeZone,
  children,
}: {
  timeZone: string | null;
  children: ReactNode;
}): JSX.Element {
  return (
    <ViewerTimeZoneContext.Provider value={timeZone}>
      {children}
    </ViewerTimeZoneContext.Provider>
  );
}

export function useViewerTimeZone(): {
  timeZone: string;
  /** False only while a first visit still shows the server's guess. */
  known: boolean;
} {
  const fromServer = useContext(ViewerTimeZoneContext);
  const timeZone = useSyncExternalStore(
    subscribeNever,
    getRuntimeTimeZone,
    () => fromServer ?? FALLBACK_TIME_ZONE,
  );
  const inBrowser = useSyncExternalStore(
    subscribeNever,
    () => true,
    () => false,
  );
  return { timeZone, known: inBrowser || fromServer !== null };
}

/** Writes a moment as the reader's calendar day. */
export function useViewerDay(locale: CountryLanguage): (date: Date) => string {
  const { timeZone } = useViewerTimeZone();
  return (date) => formatSimpleDate(date, locale, timeZone);
}

/** Writes a moment as day and clock time in the page's language and the reader's zone. */
export function useViewerDateTime(
  locale: CountryLanguage,
): (date: Date | string) => string {
  const { timeZone } = useViewerTimeZone();
  return (date) =>
    new Date(date).toLocaleString(toIntlLocale(locale), { timeZone });
}

"use client";

/**
 * The reader's time zone on the credits pages. A script in the root layout
 * keeps it in a cookie, so the server writes the same times as the browser
 * and nothing moves when the page starts to run.
 */

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { formatSimpleDate } from "next-vibe/core/i18n/core/localization-utils";
import {
  FALLBACK_TIME_ZONE,
  getRuntimeTimeZone,
} from "next-vibe/core/utils/time-zone";
import {
  type Context,
  createContext,
  useContext,
  useSyncExternalStore,
} from "react";

declare global {
  var __vibeViewerTimeZoneContext: Context<string | null> | undefined;
}

/** The zone the server used; null when the browser had not told it yet. */
export const ViewerTimeZoneContext = (globalThis.__vibeViewerTimeZoneContext ??=
  createContext<string | null>(null));

const subscribeNever = (): (() => void) => () => undefined;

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

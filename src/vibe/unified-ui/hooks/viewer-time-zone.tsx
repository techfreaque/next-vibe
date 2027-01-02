"use client";

/**
 * The reader's time zone and the moment of the render. A script in the root layout keeps it in a cookie, so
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
  useMemo,
  useSyncExternalStore,
} from "react";

import type { CountryLanguage } from "../../core/i18n/core/config";
import { toIntlLocale } from "../../core/i18n/core/language-utils";
import { formatSimpleDate } from "../../core/i18n/core/localization-utils";
import {
  FALLBACK_TIME_ZONE,
  getRuntimeTimeZone,
} from "../../core/utils/time-zone";

interface ServerClock {
  /** The zone the server used; null when the browser had not told it yet. */
  timeZone: string | null;
  /** When the server wrote the page, in ms; null where no layout says it. */
  renderedAt: number | null;
}

declare global {
  var __vibeViewerTimeZoneContext: Context<ServerClock> | undefined;
}

const ViewerTimeZoneContext = (globalThis.__vibeViewerTimeZoneContext ??=
  createContext<ServerClock>({ timeZone: null, renderedAt: null }));

const subscribeNever = (): (() => void) => () => undefined;

export function ViewerTimeZoneProvider({
  timeZone,
  renderedAt = null,
  children,
}: Pick<ServerClock, "timeZone"> &
  Partial<ServerClock> & { children: ReactNode }): JSX.Element {
  const clock = useMemo(
    () => ({ timeZone, renderedAt }),
    [timeZone, renderedAt],
  );
  return (
    <ViewerTimeZoneContext.Provider value={clock}>
      {children}
    </ViewerTimeZoneContext.Provider>
  );
}

export function useViewerTimeZone(): {
  timeZone: string;
  /** False only while a first visit still shows the server's guess. */
  known: boolean;
} {
  const { timeZone: fromServer } = useContext(ViewerTimeZoneContext);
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

/**
 * The moment the server wrote the page. A text that counts down starts from it,
 * so the browser takes over the same words and only then moves on.
 */
export function useRenderedAt(): number | null {
  return useContext(ViewerTimeZoneContext).renderedAt;
}

/** True during the server render and while the browser takes that HTML over. */
export function useIsHydrating(): boolean {
  return useSyncExternalStore(
    subscribeNever,
    () => false,
    () => true,
  );
}

/**
 * For words that depend on what time it is now. A page from the browser's
 * history can be days old, so it is taken over with the server's moment;
 * `now` is undefined afterwards and where no layout says when it was written.
 */
export function useHydrationClock(): {
  hydrating: boolean;
  now: Date | undefined;
} {
  const hydrating = useIsHydrating();
  const renderedAt = useRenderedAt();
  return useMemo(
    () => ({
      hydrating,
      now: hydrating && renderedAt !== null ? new Date(renderedAt) : undefined,
    }),
    [hydrating, renderedAt],
  );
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

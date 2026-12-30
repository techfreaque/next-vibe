/**
 * Times on the status page. The server does not know the visitor's zone, so
 * the first render writes UTC and says so; the browser then writes local time.
 */

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { formatTimestamp } from "next-vibe/core/i18n/core/localization-utils";
import { useSyncExternalStore } from "react";

const subscribeNever = (): (() => void) => () => undefined;

export function useShownTime(
  locale: CountryLanguage,
): (timestamp: string) => string {
  const local = useSyncExternalStore(
    subscribeNever,
    () => true,
    () => false,
  );
  return (timestamp) =>
    local
      ? formatTimestamp(timestamp, locale)
      : `${formatTimestamp(timestamp, locale, "UTC")} UTC`;
}

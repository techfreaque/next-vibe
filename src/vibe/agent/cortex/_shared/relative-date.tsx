"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  formatRelativeDate,
  stableIntlLocale,
} from "next-vibe/core/i18n/core/language-utils";
import { Span } from "next-vibe/ui/components/span";
import type { JSX } from "react";

/** "2 hours ago", or with who it was. The exact time shows on hover. */
export function RelativeDate({
  at,
  locale,
  say = (when): string => when,
  className,
}: {
  at: Date | string;
  locale: CountryLanguage;
  /** The sentence around the date. */
  say?: (when: string) => string;
  className?: string;
}): JSX.Element {
  return (
    <Span
      className={className}
      title={new Date(at).toLocaleString(stableIntlLocale(locale), {
        dateStyle: "medium",
        timeStyle: "short",
      })}
      suppressHydrationWarning
    >
      {say(formatRelativeDate(at, locale))}
    </Span>
  );
}

"use client";

/** Second line of a ledger entry: kind, where it was used, when. */

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { dayInTimeZone } from "next-vibe/core/utils/time-zone";
import { Span } from "next-vibe/ui/components/span";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import { useViewerTimeZone } from "next-vibe/unified-ui/hooks/viewer-time-zone";
import type { JSX } from "react";
import { useState } from "react";

import { CreditTransactionType } from "../enum";
import { scopedTranslation as creditsTranslation } from "../i18n";
import { CreditUsageChannel } from "../usage-channel";
import type { CreditsHistoryGetResponseOutput } from "./definition";

type Entry = CreditsHistoryGetResponseOutput["transactions"][number];

/** Belongs to the piece before it, so a new line never starts with it. */
const SEPARATOR = " ·";

export function EntryMeta({
  entry,
  locale,
}: {
  entry: Entry;
  locale: CountryLanguage;
}): JSX.Element {
  const { t } = creditsTranslation.scopedT(locale);
  const { timeZone, known } = useViewerTimeZone();
  const [now] = useState(() => new Date());
  const date = new Date(entry.createdAt);
  const yearOf = (moment: Date): string =>
    dayInTimeZone(moment, timeZone).slice(0, 4);
  const time = new Intl.DateTimeFormat(toIntlLocale(locale), {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    ...(yearOf(date) === yearOf(now) ? {} : { year: "numeric" }),
    timeZone,
  }).format(date);
  const about = [
    // A minus with a model says "used" already.
    // "Plus, $20 paid" needs no "Subscription" below it.
    ...((entry.detail || entry.paidFor?.amount === null) &&
    entry.label &&
    entry.typeKey !== CreditTransactionType.USAGE
      ? [entry.label]
      : []),
    ...(entry.channel && entry.channel !== CreditUsageChannel.UNKNOWN
      ? [t(entry.channel)]
      : []),
  ];
  const text = "text-[15px] leading-snug text-muted-foreground";
  // Pieces of their own: a narrow row breaks between them, never inside a date.
  return (
    <>
      {about.map((part) => (
        <Span key={part} className={text}>
          {part}
          <Span className={known ? undefined : "invisible"}>{SEPARATOR}</Span>
        </Span>
      ))}
      {/* On a first visit the place is kept until the browser says the zone. */}
      <Span className={cn(text, "whitespace-nowrap", !known && "invisible")}>
        {time}
      </Span>
    </>
  );
}

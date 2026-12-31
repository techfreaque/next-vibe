"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { P } from "next-vibe/ui/components/typography";
import { useViewerDay } from "next-vibe/unified-ui/hooks/viewer-time-zone";
import type { JSX } from "react";
import { useState } from "react";

import { formatCreditRounded } from "@/products/credit-money";

import type { CreditsGetResponseOutput } from "../definition";
import { scopedTranslation } from "./i18n";
import { startOfNextMonth } from "./start-of-next-month";

/** Guests come for the price: what they still have is one line above it. */
export function GuestBalanceLine({
  locale,
  credits,
}: {
  locale: CountryLanguage;
  credits: CreditsGetResponseOutput;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const viewerDay = useViewerDay(locale);
  const [nextMonth] = useState(startOfNextMonth);
  return (
    <P
      data-testid="guest-balance"
      className="m-0 pt-3 text-[15px] text-muted-foreground sm:pt-6 sm:text-base"
    >
      {t("guestLine", {
        count: formatCreditRounded(credits.total, locale),
        date: viewerDay(nextMonth),
      })}
    </P>
  );
}

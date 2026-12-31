"use client";

/** A plan paid once: when it ends, and shortly before that how to go on. */

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Link } from "next-vibe/ui/components/link";
import { Span } from "next-vibe/ui/components/span";
import { useViewerDay } from "next-vibe/unified-ui/hooks/viewer-time-zone";
import type { JSX } from "react";

import { scopedTranslation } from "./i18n";
import { ONE_TIME_PLAN_DAYS } from "./one-time-plan";

export function PaidOnceNotice({
  locale,
  endsAt,
  canPayAgain,
  endShown = false,
}: {
  locale: CountryLanguage;
  endsAt: string | Date | undefined;
  canPayAgain: boolean;
  /** The page has said when the plan ends. */
  endShown?: boolean;
}): JSX.Element | null {
  const viewerDay = useViewerDay(locale);
  const { t } = scopedTranslation.scopedT(locale);
  if (!endsAt || (endShown && !canPayAgain)) {
    return null;
  }
  const date = viewerDay(new Date(endsAt));
  return (
    <Div
      data-testid="paid-once-notice"
      className="mt-4 flex flex-col gap-3 text-sm text-muted-foreground"
    >
      {!endShown && <Span>{t("payOnce.status", { date })}</Span>}
      {canPayAgain && (
        <Div className="flex flex-col gap-2">
          <Button asChild className="h-11 w-full sm:w-fit">
            <Link href={`/${locale}/subscription/buy`}>
              {t("payOnce.payAgain", { days: ONE_TIME_PLAN_DAYS })}
            </Link>
          </Button>
          <Span className={endShown ? "text-[15px]" : "text-xs"}>
            {t("payOnce.payAgainHint", { days: ONE_TIME_PLAN_DAYS, date })}
          </Span>
        </Div>
      )}
    </Div>
  );
}

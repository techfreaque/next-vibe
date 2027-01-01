"use client";

import { P } from "next-vibe/ui/components/typography";
import { useWidgetLocale } from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX } from "react";

import { TimeOffUnit } from "../../../enum";
import { scopedTranslation } from "../../../i18n";
import { holidayCoverage, type Workplace } from "../../../shared/country-rules";
import { formatAmount, formatDayRange } from "../../../shared/format";

/** Which days the chosen dates cost, and which holidays cost nothing. */
export function LeaveDayCount({
  counted: { days, holidays },
  showDays,
  workplace,
}: {
  counted: { days: number; holidays: string[] };
  /** Types counted in hours have no number of days. */
  showDays: boolean;
  workplace: Workplace;
}): JSX.Element | null {
  const locale = useWidgetLocale();
  const { t } = scopedTranslation.scopedT(locale);
  const coverage = holidayCoverage(workplace);
  const lines = [
    ...(showDays && days > 0
      ? [
          t("holidays.counted", {
            amount: formatAmount(days, TimeOffUnit.DAYS, locale),
          }),
        ]
      : []),
    ...(holidays.length > 0
      ? [
          t("holidays.free", {
            days: holidays
              .map((day) => formatDayRange(day, day, locale))
              .join(", "),
          }),
        ]
      : []),
    ...(coverage === "REGION_UNKNOWN" ? [t("holidays.regionUnknown")] : []),
    ...(coverage === "NATIONAL" ? [t("holidays.national")] : []),
    ...(coverage === "MISSING" ? [t("holidays.missing")] : []),
  ];
  return lines.length > 0 ? (
    <P className="text-sm text-muted-foreground">{lines.join(" ")}</P>
  ) : null;
}

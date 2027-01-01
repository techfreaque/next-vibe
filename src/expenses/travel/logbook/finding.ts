import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";

import { LogbookIssue, type LogbookIssueDB } from "../enum";
import { scopedTranslation } from "../i18n";

/** Says which km are missing or claimed twice. */
export function odometerFindingText(
  finding: {
    kind: (typeof LogbookIssueDB)[number];
    fromKm: number;
    toKm: number;
  },
  locale: CountryLanguage,
): string {
  const { t } = scopedTranslation.scopedT(locale);
  const number = new Intl.NumberFormat(toIntlLocale(locale));
  return t(
    finding.kind === LogbookIssue.GAP
      ? "logbook.gapText"
      : "logbook.overlapText",
    { from: number.format(finding.fromKm), to: number.format(finding.toKm) },
  );
}

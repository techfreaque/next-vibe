import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { formatDocDate } from "next-vibe/unified-ui/_shared/format-money";

import type { filingHistoryColumns, StatutoryFiling } from "../db";
import type { FilingsReadOutput } from "../definition";
import { scopedTranslation } from "../i18n";
import { taxPeriodName } from "./period-name";

type FilingRow = Pick<StatutoryFiling, keyof typeof filingHistoryColumns>;

/** A stored filing as the list and its own page show it. */
export function filingEntry(
  row: FilingRow,
  successorId: string | null,
  locale: CountryLanguage,
): FilingsReadOutput["filings"][number] {
  const { t } = scopedTranslation.scopedT(locale);
  const period = row.period
    ? taxPeriodName(row.period, locale)
    : `${formatDocDate(row.periodFrom, locale)} – ${formatDocDate(row.periodTo, locale)}`;
  return {
    ...row,
    name: `${t(row.kind)} ${period}`,
    createdAt: row.createdAt.toISOString(),
    downloadedAt: row.downloadedAt?.toISOString() ?? null,
    resolvedAt: row.resolvedAt?.toISOString() ?? null,
    successorId,
  };
}

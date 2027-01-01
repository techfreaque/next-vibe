import type { CountryLanguage } from "next-vibe/core/i18n/core/config";

import { scopedTranslation } from "../../../i18n";
import { formatAmount } from "../../../shared/format";
import type { TimeOffBalance } from "../../../shared/time-off";

/**
 * The step that moves what is left of last year into `year`: its words and
 * what the form starts with. Nothing where nothing is left.
 */
export function carryOver(
  {
    employeeId,
    typeId,
    unit,
    lastYearLeft,
  }: Pick<TimeOffBalance, "employeeId" | "typeId" | "unit" | "lastYearLeft">,
  year: number,
  locale: CountryLanguage,
):
  | {
      label: string;
      data: {
        employeeId: string;
        typeId: string;
        year: number;
        amount: number;
        carryFromYear: number;
        note: string;
      };
    }
  | undefined {
  if (lastYearLeft <= 0) {
    return undefined;
  }
  const { t } = scopedTranslation.scopedT(locale);
  const years = { year: String(year - 1), next: String(year) };
  return {
    label: t("balance.takeOver", {
      amount: formatAmount(lastYearLeft, unit, locale),
      year: years.year,
    }),
    data: {
      employeeId,
      typeId,
      year,
      amount: lastYearLeft,
      carryFromYear: year - 1,
      note: t("allocationCreate.carry.note", years),
    },
  };
}

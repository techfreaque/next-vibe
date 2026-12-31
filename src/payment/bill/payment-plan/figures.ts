import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { collectionSummaryResult } from "next-vibe/dataflow/dashboard/collection-summary";
import {
  moneyColumns,
  numberColumn,
  textColumn,
} from "next-vibe/dataflow/dashboard/figures";
import { formatDocDate } from "next-vibe/unified-ui/_shared/format-money";

import type { PaymentPlanResponse } from "./definition";
import { scopedTranslation } from "./i18n";
import { PAYMENT_PLAN_ALIAS } from "./layout";

/** What leaves the account until the last planned day, and on which day. */
export function paymentPlanFigures(
  { scopeCompanyId, untilOut, totals, days }: PaymentPlanResponse,
  locale: CountryLanguage,
  linked = true,
): Pick<PaymentPlanResponse, "planTotals" | "planDays"> {
  const { t } = scopedTranslation.scopedT(locale);
  const link = linked
    ? {
        tool: PAYMENT_PLAN_ALIAS,
        label: t("plan.title"),
        data: { companyId: scopeCompanyId, until: untilOut },
      }
    : undefined;
  const labels = {
    due: t("plan.dueBy", { date: formatDocDate(untilOut, locale) }),
    overdue: t("fields.overdue"),
    discounts: t("fields.discounts"),
  };
  const kinds = ["due", "overdue", "discounts"] as const;
  return {
    planTotals: {
      ...collectionSummaryResult({
        locale,
        labels,
        amounts: {
          scope: "all",
          cells: Object.fromEntries(
            kinds.map((kind) => [
              kind,
              {
                scope: "all",
                sums: totals.map((total) => ({
                  currency: total.currency,
                  amount: total[kind],
                })),
              },
            ]),
          ),
        },
      }),
      link,
    },
    planDays: {
      kind: "records",
      columns: [
        // Text, so that the day heads its row on a phone.
        textColumn("date", t("fields.plannedDate")),
        numberColumn("bills", t("fields.billCount")),
        ...moneyColumns("amount", t("fields.amount")),
      ],
      rows: days.map(({ date, currency, amount, bills }) => ({
        key: `${date}-${currency}`,
        cells: { date: formatDocDate(date, locale), bills, amount, currency },
      })),
      filteredTotal: days.length,
      nextCursor: null,
      link,
    },
  };
}

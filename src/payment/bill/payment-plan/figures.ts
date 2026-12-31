import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { collectionSummaryResult } from "next-vibe/dataflow/dashboard/collection-summary";
import {
  moneyColumns,
  numberColumn,
  textColumn,
} from "next-vibe/dataflow/dashboard/figures";
import { formatDocDate } from "next-vibe/unified-ui/_shared/format-money";

import type { PaymentPlanResponse } from "./definition";
import { PlanStatus } from "./enum";
import { scopedTranslation } from "./i18n";
import { PAYMENT_PLAN_ALIAS } from "./layout";

/** What leaves the account until the last planned day, and on which day. */
export function paymentPlanFigures(
  { scopeCompanyId, today, untilOut, totals, days }: PaymentPlanResponse,
  locale: CountryLanguage,
): Pick<PaymentPlanResponse, "planTotals" | "planDays"> {
  const { t } = scopedTranslation.scopedT(locale);
  const link = {
    tool: PAYMENT_PLAN_ALIAS,
    label: t("plan.title"),
    data: { companyId: scopeCompanyId, until: untilOut },
  };
  const labels = {
    due: t("plan.dueBy", { date: formatDocDate(untilOut, locale) }),
    overdue: t("fields.overdue"),
    discounts: t("fields.discounts"),
    inBatch: t("fields.leftOut", { reason: t(PlanStatus.IN_BATCH) }),
    held: t("fields.leftOut", { reason: t(PlanStatus.HELD) }),
    awaitingBank: t("fields.leftOut", { reason: t(PlanStatus.AWAITING_BANK) }),
  };
  // What the amount to pay leaves out is named only when there is some.
  const kinds = [
    "due" as const,
    "overdue" as const,
    "discounts" as const,
    ...(["inBatch", "held", "awaitingBank"] as const).filter((kind) =>
      totals.some((total) => Number(total[kind]) > 0),
    ),
  ];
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
        cells: {
          // Bills whose day has passed can still go out today.
          date:
            date === today
              ? t("fields.untilDay", { date: formatDocDate(date, locale) })
              : formatDocDate(date, locale),
          bills,
          amount,
          currency,
        },
      })),
      filteredTotal: days.length,
      nextCursor: null,
      link,
    },
  };
}

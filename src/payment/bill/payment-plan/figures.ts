import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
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
    open: t("sums.open"),
    due: t("sums.due", { date: formatDocDate(untilOut, locale) }),
    blocked: t("sums.blocked"),
    inBatch: t("sums.inBatch"),
    held: t("sums.held"),
    awaitingBank: t("sums.awaitingBank"),
    later: t("sums.later"),
    discounts: t("sums.discounts"),
    overdue: t("sums.overdue"),
  };
  // The parts add up to the open amount; a part without money is not named.
  const kinds = [
    "open",
    "due",
    "blocked",
    "inBatch",
    "held",
    "awaitingBank",
    "later",
    "discounts",
    "overdue",
  ] as const;
  const parts = totals.flatMap((total) =>
    kinds
      .filter(
        (kind) => kind === "open" || kind === "due" || Number(total[kind]) > 0,
      )
      .map((kind) => ({
        key: `${kind}-${total.currency}`,
        cells: {
          part: labels[kind],
          amount: total[kind],
          currency: total.currency,
        },
      })),
  );
  return {
    // One sum per line, so the parts read as what the first line is made of.
    planTotals: {
      kind: "records",
      columns: [
        textColumn(
          "part",
          t("sums.asOf", { date: formatDocDate(today, locale) }),
        ),
        ...moneyColumns("amount", t("fields.amount")),
      ],
      rows: parts,
      filteredTotal: parts.length,
      nextCursor: null,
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

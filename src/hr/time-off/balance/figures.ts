import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { numberColumn, textColumn } from "next-vibe/dataflow/dashboard/figures";
import type { SenseResult } from "next-vibe/dataflow/views/contracts/schema";

import { scopedTranslation } from "../../i18n";
import type { TimeOffBalanceResponseOutput } from "./definition";
import { BALANCES_PAGE_SIZE } from "./layout";

export function leaveBalancePage(total: number, page: number): number {
  return Math.min(page, Math.max(1, Math.ceil(total / BALANCES_PAGE_SIZE)));
}

export function leaveBalanceFigure(
  { balances, yearApplied }: TimeOffBalanceResponseOutput,
  page: number,
  locale: CountryLanguage,
): Extract<SenseResult, { kind: "records" }> {
  const { t } = scopedTranslation.scopedT(locale);
  const start =
    (leaveBalancePage(balances.length, page) - 1) * BALANCES_PAGE_SIZE;
  const rows = balances
    .slice(start, start + BALANCES_PAGE_SIZE)
    .map((balance) => ({
      key: `${balance.employeeId}-${balance.typeId}`,
      cells: {
        employee: balance.employeeName,
        type: [
          balance.typeName,
          t(balance.unit),
          ...(balance.remaining === null ? [t("widget.unlimited")] : []),
        ].join(" · "),
        allocated: balance.remaining === null ? null : balance.allocated,
        taken: balance.taken,
        pending: balance.pending,
        remaining: balance.remaining,
      },
      link: {
        tool: "hr-employee",
        urlPathParams: { employeeId: balance.employeeId },
      },
    }));
  return {
    kind: "records",
    note: [
      t("widget.balanceSubtitle", { year: String(yearApplied) }),
      balances.length
        ? t("widget.holidaysHint")
        : t("widget.emptyAllocationsHint"),
    ].join(" · "),
    columns: [
      textColumn("employee", t("fields.employeeId.label")),
      textColumn("type", t("fields.typeId.label")),
      numberColumn("allocated", t("response.allocated")),
      numberColumn("taken", t("response.taken")),
      numberColumn("pending", t("response.pending")),
      numberColumn("remaining", t("response.remaining")),
    ],
    rows,
    filteredTotal: balances.length,
    nextCursor: null,
  };
}

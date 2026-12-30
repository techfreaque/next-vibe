import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { numberColumn, textColumn } from "next-vibe/dataflow/dashboard/figures";
import type {
  SenseLink,
  SenseResult,
} from "next-vibe/dataflow/views/contracts/schema";

import { TimeOffRequestStatus } from "../../enum";
import { scopedTranslation } from "../../i18n";
import { HR_ALLOCATIONS_ALIAS } from "../allocation/list/constants";
import { HR_TIME_OFF_ALIAS } from "../request/list/constants";
import type { TimeOffBalanceResponseOutput } from "./definition";
import { BALANCES_PAGE_SIZE } from "./layout";

export function leaveBalancePage(total: number, page: number): number {
  return Math.min(page, Math.max(1, Math.ceil(total / BALANCES_PAGE_SIZE)));
}

export function leaveBalanceFigure(
  { balances, yearApplied, selectedCompanyId }: TimeOffBalanceResponseOutput,
  page: number,
  locale: CountryLanguage,
): Extract<SenseResult, { kind: "records" }> {
  const { t } = scopedTranslation.scopedT(locale);
  const start =
    (leaveBalancePage(balances.length, page) - 1) * BALANCES_PAGE_SIZE;
  const rows = balances
    .slice(start, start + BALANCES_PAGE_SIZE)
    .map((balance) => {
      const actions: SenseLink[] = [];
      if (selectedCompanyId) {
        const data = {
          companyId: selectedCompanyId,
          employeeId: balance.employeeId,
          typeId: balance.typeId,
          year: yearApplied,
        };
        if (balance.remaining !== null) {
          actions.push({
            tool: HR_ALLOCATIONS_ALIAS,
            label: t("balance.grants"),
            data,
          });
        }
        if (balance.taken > 0) {
          actions.push({
            tool: HR_TIME_OFF_ALIAS,
            label: t("balance.approvedRequests"),
            data: {
              ...data,
              year: String(yearApplied),
              status: TimeOffRequestStatus.APPROVED,
            },
          });
        }
      }
      return {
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
        actions: actions.length > 0 ? actions : undefined,
        link: {
          tool: "hr-employee",
          urlPathParams: { employeeId: balance.employeeId },
        },
      };
    });
  return {
    kind: "records",
    note: [
      t("widget.balanceSubtitle", { year: String(yearApplied) }),
      t("balance.calculation"),
    ].join(" · "),
    columns: [
      textColumn("employee", t("fields.employeeId.label")),
      textColumn("type", t("fields.typeId.label")),
      numberColumn("allocated", t("response.allocated")),
      numberColumn("taken", t("enums.timeOffStatus.approved")),
      numberColumn("pending", t("response.pending")),
      numberColumn("remaining", t("response.remaining")),
    ],
    rows,
    filteredTotal: balances.length,
    nextCursor: null,
  };
}

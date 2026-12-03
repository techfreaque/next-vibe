import { reportDay, reportPeriodRange } from "@/finance/report-period";
import {
  ListSortOrder,
  PayerFilter,
  UserListSortField,
} from "@/users/list/enum";

import { AnalyticsRange } from "../unified-ui/analytics/enum";
import type { AdminTask } from "./admin-task-types";

export function getAdminTaskInputs(
  preset: AdminTask["preset"],
  company?: { id: string; currency: string | null },
  now = new Date(),
): Record<string, string> | undefined {
  if (preset === "topCustomers") {
    return {
      payer: PayerFilter.PAID,
      sortBy: UserListSortField.TOTAL_PAID,
      sortOrder: ListSortOrder.DESC,
    };
  }
  if (preset === "today") {
    const day = reportDay(now);
    return { range: AnalyticsRange.CUSTOM, from: day, to: day };
  }
  if (preset) {
    const month = reportPeriodRange("thisMonth", now);
    const from = reportDay(month.from);
    const to = reportDay(month.to);
    if (preset === "month") {
      return { range: AnalyticsRange.CUSTOM, from, to };
    }
    if (preset === "companyMonth") {
      return { from, to };
    }
    return {
      dateFrom: from,
      dateTo: to,
      ...(company && { companyId: company.id }),
      ...(company?.currency && { currency: company.currency }),
    };
  }
  return undefined;
}

"use client";

import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import {
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetUser,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useApiQuery } from "next-vibe/unified-ui/hooks/use-api-query";
import type { JSX } from "react";

import { useToolCompanyId } from "@/companies/_shared/workspace-company-context";

import { TimeOffRequestScope, TimeOffRequestStatus } from "../../enum";
import { scopedTranslation } from "../../i18n";
import { formatAmount, formatDayRange } from "../../shared/format";
import balance from "../balance/definition";
import requestList, {
  type TimeOffRequestListResponseOutput,
} from "../request/list/definition";

type TimeOffRequest = TimeOffRequestListResponseOutput["requests"][number];

/** What somebody has to know before they say yes or no to a request. */
export function TimeOffDecisionFacts({
  request,
}: {
  request: TimeOffRequest;
}): JSX.Element {
  const locale = useWidgetLocale();
  const { t } = scopedTranslation.scopedT(locale);
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const companyId = useToolCompanyId();
  const enabled = useWidgetIsInteractive();
  const { employeeId, startDate, endDate, typeName, unit } = request;
  const balances = useApiQuery({
    endpoint: balance.GET,
    requestData: {
      companyId,
      employeeId,
      year: Number(startDate.slice(0, 4)),
    },
    options: { enabled },
    logger,
    user,
  }).data;
  // The days of an open request are already taken off what remains.
  const left = balances?.balances.find(
    (row) => row.employeeId === employeeId && row.typeName === typeName,
  )?.remaining;
  const approved = useApiQuery({
    endpoint: requestList.GET,
    requestData: {
      companyId,
      fromDate: new Date(startDate),
      status: TimeOffRequestStatus.APPROVED,
      scope: TimeOffRequestScope.ALL,
      page: 1,
      pageSize: 50,
    },
    options: { enabled },
    logger,
    user,
  }).data;
  const away = approved?.requests.filter(
    (other) => other.employeeId !== employeeId && other.startDate <= endDate,
  );

  return (
    <DetailGrid columns={2}>
      {typeof left === "number" ? (
        <DetailField
          label={t("requestApprove.widget.leftAfter")}
          value={formatAmount(left, unit, locale)}
        />
      ) : null}
      {away ? (
        <DetailField
          label={t("requestApprove.widget.alsoAway")}
          value={
            away.length > 0
              ? away
                  .map(
                    (other) =>
                      `${other.employeeName} (${formatDayRange(
                        other.startDate,
                        other.endDate,
                        locale,
                      )})`,
                  )
                  .join(", ")
              : t("requestApprove.widget.nobodyAway")
          }
        />
      ) : null}
    </DetailGrid>
  );
}

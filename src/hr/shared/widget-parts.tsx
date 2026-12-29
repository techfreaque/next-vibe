"use client";

import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Button } from "next-vibe/ui/components/button";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { Span } from "next-vibe/ui/components/span";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import { formatDocDate } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetUser,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useApiQuery } from "next-vibe/unified-ui/hooks/use-api-query";
import type { CollectionSlotsProps } from "next-vibe/unified-ui/templates/collection/slots";
import { CollectionSlots } from "next-vibe/unified-ui/templates/collection/slots";
import { type JSX, type ReactNode, useMemo } from "react";

import { useToolCompanyId } from "@/companies/_shared/workspace-company-context";

import {
  TimeOffRequestScope,
  TimeOffRequestStatus,
  type TimeOffRequestStatusValue,
  TimeOffUnit,
} from "../enum";
import { scopedTranslation } from "../i18n";
import requestList from "../time-off/request/list/definition";

/** Back to the previous page, when there is one. */
export function HrBackButton(): JSX.Element | null {
  const navigation = useWidgetNavigation();
  const locale = useWidgetLocale();
  const { t } = scopedTranslation.scopedT(locale);
  if (!navigation.canGoBack) {
    return null;
  }
  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      onClick={() => navigation.pop()}
      className="-ml-1 gap-1.5 self-start"
    >
      <ChevronLeft className="h-4 w-4" />
      {t("widget.back")}
    </Button>
  );
}

const STATUS_VARIANT = {
  [TimeOffRequestStatus.DRAFT]: "muted",
  [TimeOffRequestStatus.SUBMITTED]: "warning",
  [TimeOffRequestStatus.APPROVED]: "success",
  [TimeOffRequestStatus.REFUSED]: "danger",
  [TimeOffRequestStatus.CANCELLED]: "muted",
} as const;

export function TimeOffStatusPill({
  status,
}: {
  status: typeof TimeOffRequestStatusValue;
}): JSX.Element {
  const locale = useWidgetLocale();
  const { t } = scopedTranslation.scopedT(locale);
  return (
    <StatusPill
      status={status}
      label={t(status)}
      variant={STATUS_VARIANT[status]}
    />
  );
}

/** "5 days" / "7.5 hours" in the viewer's language. */
export function useAmountLabel(): (amount: number, unit: string) => string {
  const locale = useWidgetLocale();
  const counts = useMemo(() => {
    const intlLocale = stableIntlLocale(locale);
    return {
      days: new Intl.NumberFormat(intlLocale, {
        style: "unit",
        unit: "day",
        unitDisplay: "long",
        maximumFractionDigits: 2,
      }),
      hours: new Intl.NumberFormat(intlLocale, {
        style: "unit",
        unit: "hour",
        unitDisplay: "long",
        maximumFractionDigits: 2,
      }),
    };
  }, [locale]);
  return (amount, unit) =>
    (unit === TimeOffUnit.HOURS ? counts.hours : counts.days).format(amount);
}

export function TimeOffColumns({
  children,
  header,
  rowDetail,
  calendarRange,
}: {
  children: ReactNode;
  header?: ReactNode;
  rowDetail?: CollectionSlotsProps["rowDetail"];
  calendarRange?: CollectionSlotsProps["calendarRange"];
}): JSX.Element {
  const formatAmount = useAmountLabel();
  const locale = useWidgetLocale();
  const formatYear = useMemo(
    () =>
      new Intl.NumberFormat(stableIntlLocale(locale), { useGrouping: false }),
    [locale],
  );
  return (
    <CollectionSlots
      header={header}
      rowDetail={rowDetail}
      calendarRange={calendarRange}
      compactRowDetail={rowDetail ? true : undefined}
      wrapPresetTabs
      renderCell={(column, value, row) => {
        if (typeof value !== "number") {
          return undefined;
        }
        if (column === "year") {
          return (
            <Span className="tabular-nums">{formatYear.format(value)}</Span>
          );
        }
        if (
          column === "amount" &&
          (row.unit === TimeOffUnit.DAYS || row.unit === TimeOffUnit.HOURS)
        ) {
          return (
            <Span className="tabular-nums">
              {formatAmount(value, row.unit)}
            </Span>
          );
        }
        return undefined;
      }}
    >
      {children}
    </CollectionSlots>
  );
}

export function useTimeOffResult(requestId: string | undefined): {
  current: ReturnType<typeof useTimeOffRequest>;
  describe: (request: {
    employeeName: string;
    typeName: string;
    startDate: string;
    endDate: string;
    amount: number;
    unit: string;
    status: typeof TimeOffRequestStatusValue;
  }) => string;
  open: (request: {
    companyId: string;
    employeeId: string;
    status: typeof TimeOffRequestStatusValue;
  }) => void;
} {
  const locale = useWidgetLocale();
  const navigation = useWidgetNavigation();
  const { t } = scopedTranslation.scopedT(locale);
  const amount = useAmountLabel();
  const current = useTimeOffRequest(requestId);
  return {
    current,
    describe: (request) => {
      const period = formatTimeOffPeriod(
        request.startDate,
        request.endDate,
        locale,
      );
      return [
        request.employeeName,
        request.typeName,
        period,
        amount(request.amount, request.unit),
        t(request.status),
      ].join(" · ");
    },
    open: (request) => {
      void import("../time-off/request/list/definition").then(
        ({ default: list }) =>
          navigation.push(list.GET, {
            data: {
              companyId: request.companyId,
              employeeId: request.employeeId,
              status: request.status,
            },
          }),
      );
    },
  };
}

function useTimeOffRequest(
  requestId: string | undefined,
):
  | (typeof requestList.GET)["types"]["ResponseOutput"]["requests"][number]
  | undefined {
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const companyId = useToolCompanyId();
  const interactive = useWidgetIsInteractive();
  const { data } = useApiQuery({
    endpoint: requestList.GET,
    requestData: {
      companyId,
      requestId,
      page: 1,
      pageSize: 1,
      scope: TimeOffRequestScope.ALL,
    },
    options: {
      enabled: interactive && Boolean(requestId),
    },
    logger,
    user,
  });
  return data?.requests.find((request) => request.id === requestId);
}

export function formatTimeOffPeriod(
  start: string,
  end: string,
  locale: ReturnType<typeof useWidgetLocale>,
): string {
  const first = formatDocDate(start, locale);
  return start === end ? first : `${first} – ${formatDocDate(end, locale)}`;
}

/** A stored "YYYY-MM-DD" as the local-midnight Date the date picker uses. */
export function pickerDay(iso: string | null): Date | undefined {
  if (!iso) {
    return undefined;
  }
  const [year, month, day] = iso.split("-").map(Number);
  return new Date(year, month - 1, day);
}

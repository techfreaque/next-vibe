"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { MetricCard } from "next-vibe/ui/components/metric-card";
import { H2, P } from "next-vibe/ui/components/typography";
import { type JSX, type ReactNode, useMemo, useState } from "react";

import businessOverview from "@/analytics/business/overview/definition";
import { reportDay } from "@/finance/report-period";
import posDashboard from "@/pos/dashboard/definition";

import type { CountryLanguage } from "../core/i18n/core/config";
import { toIntlLocale } from "../core/i18n/core/language-utils";
import { ErrorResponseTypes } from "../core/route/response.schema";
import type { JwtPayloadType } from "../identity/auth/types";
import type { EndpointLogger } from "../logger/types";
import { formatMoney } from "../unified-ui/_shared/format-money";
import { AnalyticsRange } from "../unified-ui/analytics/enum";
import { useEndpoint } from "../unified-ui/hooks/use-endpoint";
import type { AdminTask } from "./admin-task-types";
import type { HelpT } from "./i18n";

interface TodayProps {
  task: AdminTask;
  locale: CountryLanguage;
  logger: EndpointLogger;
  user: JwtPayloadType;
  t: HelpT;
  onOpen: (task: AdminTask) => void;
}

function TodayHeader({
  heading,
  date,
  scope,
  locale,
  action,
  onOpen,
}: {
  heading: string;
  date?: string;
  scope: string;
  locale: CountryLanguage;
  action: string;
  onOpen: () => void;
}): JSX.Element {
  return (
    <Div className="flex min-w-0 flex-wrap items-start justify-between gap-2">
      <Div className="min-w-0">
        <H2 className="border-0 text-base font-semibold">{heading}</H2>
        <P className="break-words text-sm text-muted-foreground">
          {scope}
          {date &&
            ` · ${new Intl.DateTimeFormat(toIntlLocale(locale), {
              dateStyle: "medium",
              timeZone: "UTC",
            }).format(new Date(date))}`}
        </P>
      </Div>
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="h-auto min-h-10 max-w-full whitespace-normal text-start"
        onClick={onOpen}
      >
        {action}
      </Button>
    </Div>
  );
}

function TodayBody({
  t,
  denied,
  failure,
  retry,
  children,
}: {
  t: HelpT;
  denied?: string;
  failure?: string;
  retry: () => void;
  children?: ReactNode;
}): JSX.Element {
  if (denied) {
    return <EmptyBlock title={denied} />;
  }
  if (failure) {
    return (
      <EmptyBlock
        title={failure}
        action={{ label: t("catalog.retry"), onClick: retry }}
      />
    );
  }
  return children ? (
    <Div className="grid min-w-0 grid-cols-2 gap-2 @xl:grid-cols-3">
      {children}
    </Div>
  ) : (
    <LoadingBlock announce message={t("aiTools.modal.loading")} />
  );
}

export function AdminTillToday({
  task,
  company,
  locale,
  logger,
  user,
  t,
  onOpen,
}: TodayProps & { company: { id: string; name: string } }): JSX.Element {
  const userId = user.isPublic ? user.leadId : user.id;
  const options = useMemo(
    () => ({
      read: {
        initialState: { companyId: company.id },
        formOptions: { autoSubmit: false, persistForm: false },
        queryOptions: {
          queryKey: JSON.stringify([
            "admin-home-till",
            userId,
            company.id,
            locale,
          ]),
        },
      },
    }),
    [company.id, locale, userId],
  );
  const { read } = useEndpoint(posDashboard, options, logger, user);
  const response = read?.response;
  const data = response?.success ? response.data : undefined;
  const error = response?.success === false ? response : undefined;
  const denied =
    error?.errorType.errorKey === ErrorResponseTypes.FORBIDDEN.errorKey;
  const intlLocale = toIntlLocale(locale);
  const number = new Intl.NumberFormat(intlLocale);

  return (
    <Div className="flex min-w-0 flex-col gap-2">
      <TodayHeader
        heading={t("taskHome.today")}
        date={data?.salesDay}
        scope={company.name}
        locale={locale}
        action={task.title}
        onOpen={() => onOpen(task)}
      />
      <TodayBody
        t={t}
        denied={denied ? error?.message : undefined}
        failure={error || read?.error ? t("taskHome.todayError") : undefined}
        retry={() => void read?.refetch()}
      >
        {data && (
          <>
            <MetricCard
              label={t("taskHome.orders")}
              value={number.format(data.todayOrderCount)}
            />
            <MetricCard
              label={t("taskHome.refunds")}
              value={number.format(data.refundsToday.count)}
            />
            {!!data.salesByCurrency?.length && (
              <MetricCard
                className="col-span-2 @xl:col-span-1"
                label={t("taskHome.sales")}
                value={data.salesByCurrency
                  .map(({ amount, currency }) =>
                    formatMoney(amount, currency, intlLocale),
                  )
                  .join(" · ")}
              />
            )}
          </>
        )}
      </TodayBody>
    </Div>
  );
}

export function AdminBusinessToday({
  task,
  locale,
  logger,
  user,
  t,
  onOpen,
}: TodayProps): JSX.Element {
  const [day] = useState(() => reportDay(new Date()));
  const userId = user.isPublic ? user.leadId : user.id;
  const options = useMemo(
    () => ({
      read: {
        initialState: { range: AnalyticsRange.CUSTOM, from: day, to: day },
        formOptions: { autoSubmit: false, persistForm: false },
        queryOptions: {
          queryKey: JSON.stringify([
            "admin-home-business",
            userId,
            day,
            locale,
          ]),
        },
      },
    }),
    [day, locale, userId],
  );
  const { read } = useEndpoint(businessOverview, options, logger, user);
  const response = read?.response;
  const data =
    response?.success &&
    response.data.window.from === day &&
    response.data.window.to === day
      ? response.data
      : undefined;
  const acquisition = data?.acquisition;
  const money = data?.money;
  const error = response?.success === false ? response : undefined;
  const denied =
    error?.errorType.errorKey === ErrorResponseTypes.FORBIDDEN.errorKey;
  const failed =
    error ||
    read?.error ||
    (response?.success && !read?.isFetching && !acquisition && !money);
  const intlLocale = toIntlLocale(locale);
  const number = new Intl.NumberFormat(intlLocale);
  const unavailable = t("taskHome.metricUnavailable");

  return (
    <Div className="flex min-w-0 flex-col gap-2">
      <TodayHeader
        heading={t("taskHome.platformToday")}
        date={day}
        scope={t("taskHome.platformScope")}
        locale={locale}
        action={task.title}
        onOpen={() => onOpen(task)}
      />
      <TodayBody
        t={t}
        denied={denied ? error?.message : undefined}
        failure={failed ? t("taskHome.platformTodayError") : undefined}
        retry={() => void read?.refetch()}
      >
        {(acquisition || money) && (
          <>
            <MetricCard
              label={t("taskHome.collections")}
              className="col-span-2 @xl:col-span-1"
              value={
                money
                  ? formatMoney(money.kpis.revenueUsd.value, "USD", intlLocale)
                  : unavailable
              }
            />
            <MetricCard
              label={t("taskHome.signups")}
              value={
                acquisition
                  ? number.format(acquisition.kpis.signups.value)
                  : unavailable
              }
            />
            <MetricCard
              label={t("taskHome.firstChats")}
              value={
                acquisition
                  ? number.format(acquisition.kpis.firstChats.value)
                  : unavailable
              }
            />
          </>
        )}
      </TodayBody>
    </Div>
  );
}

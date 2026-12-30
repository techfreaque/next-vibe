"use client";

import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { SenseDashboardWidget } from "next-vibe/dataflow/dashboard/widget/dashboard";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { H2, P } from "next-vibe/ui/components/typography";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import { formatDocDate } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetOnSubmit,
  useWidgetResponse,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useState } from "react";

import { accountingCalendarDay } from "@/chart-of-accounts/shared/calendar-date";
import { useToolCompanyId } from "@/companies/_shared/workspace-company-context";

import {
  monthRange,
  type ReportDateRange,
  reportDay,
  reportMonth,
} from "../report-period";
import { MonthPicker, ReportRangeControl } from "../report-period-control";
import { evidenceMonth } from "../supplier-evidence/rules";
import type definition from "./definition";

export function MonthlyProfitWidget({
  field,
}: {
  field: (typeof definition.GET)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const locale = useWidgetLocale();
  const t = useWidgetTranslation<typeof definition.GET>();
  const responseOnly = useWidgetResponseOnly();
  const response = useWidgetResponse();
  const interactive = useWidgetIsInteractive() && !responseOnly;
  const navigation = useWidgetNavigation();
  const form = useWidgetForm<typeof definition.GET>();
  const onSubmit = useWidgetOnSubmit();
  const toolCompanyId = useToolCompanyId();
  const companyId = form.watch("companyId") ?? toolCompanyId;
  const report = data?.report;

  const monthResult = evidenceMonth.safeParse(form.watch("month"));
  const month = monthResult.success ? monthResult.data : undefined;
  const from = form.watch("from");
  const to = form.watch("to");
  const [currentMonth] = useState(() => reportMonth(new Date()));
  const bounds =
    month && month !== currentMonth ? monthRange(month) : undefined;
  const selectedFrom = from ?? (bounds ? reportDay(bounds.start) : undefined);
  const selectedTo =
    to ??
    (bounds
      ? reportDay(new Date(bounds.end.getTime() - 86_400_000))
      : undefined);
  const reportBounds = report ? monthRange(report.month) : undefined;
  const reportFrom =
    report?.periodFrom ??
    (reportBounds ? reportDay(reportBounds.start) : selectedFrom);
  const reportTo =
    report?.periodTo ??
    (reportBounds
      ? reportDay(new Date(reportBounds.end.getTime() - 86_400_000))
      : selectedTo);
  const openProfitLoss = (): void => {
    void import("@/chart-of-accounts/reports/profit-loss/definition").then(
      ({ default: routes }) =>
        navigation.push(routes.GET, {
          data: companyId
            ? {
                companyId,
                from: reportFrom
                  ? accountingCalendarDay(reportFrom)
                  : undefined,
                to: reportTo ? accountingCalendarDay(reportTo) : undefined,
              }
            : undefined,
        }),
    );
  };

  const openJournal = (): void => {
    void import("@/chart-of-accounts/journal/list/definition").then(
      ({ default: routes }) =>
        navigation.push(routes.GET, {
          data: companyId
            ? {
                companyId,
                dateFrom: reportFrom,
                dateTo: reportTo,
              }
            : undefined,
        }),
    );
  };

  const selectRange = (range: ReportDateRange): void => {
    form.setValue("month", undefined, { shouldDirty: true });
    form.setValue("from", reportDay(range.from), { shouldDirty: true });
    form.setValue("to", reportDay(range.to), { shouldDirty: true });
    onSubmit?.();
  };

  return (
    <WidgetShell layout="page">
      <WidgetHeader
        title={t("profit.title")}
        subtitle={t("profit.description")}
        size="page"
        backButton={
          interactive && navigation.canGoBack ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => navigation.pop()}
            >
              <ChevronLeft className="h-4 w-4" />
              {t("profit.back")}
            </Button>
          ) : undefined
        }
        actions={
          interactive ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={openProfitLoss}
            >
              {t("profit.openFullPl")}
            </Button>
          ) : undefined
        }
      />
      {interactive && (
        <Div className="flex flex-wrap items-end gap-3">
          {!toolCompanyId && (
            <EntityPickerFieldWidget
              fieldName="companyId"
              field={field.children.companyId}
            />
          )}
          <ReportRangeControl
            from={selectedFrom}
            to={selectedTo}
            fromLabel={t("profit.periodFrom")}
            toLabel={t("profit.periodTo")}
            onChange={selectRange}
            customControl={
              <MonthPicker
                month={month ?? from?.slice(0, 7)}
                label={t("suppliers.month")}
                onChange={(value) => {
                  const { start, end } = monthRange(value);
                  selectRange({
                    from: start,
                    to: new Date(end.getTime() - 86_400_000),
                  });
                }}
              />
            }
          />
          <SubmitButtonWidget<typeof definition.GET>
            field={{ text: "profit.run", variant: "outline" }}
          />
        </Div>
      )}
      <FormAlertWidget field={{}} />
      {!report &&
        response?.success !== false &&
        interactive &&
        (companyId ? (
          <LoadingBlock message={t("profit.loading")} />
        ) : (
          <EmptyBlock
            size="compact"
            className="rounded-lg border border-dashed"
            title={t("profit.selectCompany")}
          />
        ))}
      {report && (
        <>
          <Div className="flex flex-wrap justify-between gap-2">
            <H2 className="border-0 pb-0 text-2xl">{report.companyName}</H2>
            <P className="text-sm text-muted-foreground">
              {report.periodFrom && report.periodTo
                ? `${formatDocDate(report.periodFrom, locale)} – ${formatDocDate(report.periodTo, locale)}`
                : new Intl.DateTimeFormat(toIntlLocale(locale), {
                    month: "long",
                    year: "numeric",
                    timeZone: "UTC",
                  }).format(new Date(`${report.month}-01T00:00:00.000Z`))}
            </P>
          </Div>
          {report.currencies.length === 0 && (
            <EmptyBlock
              size="compact"
              className="rounded-lg border border-dashed"
              title={t("profit.empty")}
              action={
                interactive
                  ? {
                      label: t("suppliers.openJournal"),
                      onClick: openJournal,
                      variant: "outline",
                    }
                  : undefined
              }
            />
          )}
          {data?.view && <SenseDashboardWidget inline />}
        </>
      )}
    </WidgetShell>
  );
}

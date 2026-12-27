"use client";

import { formatCountryDisplayName } from "next-vibe/core/i18n/core/display-names";
import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "next-vibe/ui/components/alert";
import { Badge } from "next-vibe/ui/components/badge";
import { Button } from "next-vibe/ui/components/button";
import { DatePicker } from "next-vibe/ui/components/date-picker";
import { Div } from "next-vibe/ui/components/div";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { Label } from "next-vibe/ui/components/label";
import { Span } from "next-vibe/ui/components/span";
import {
  StatusPill,
  type StatusPillVariant,
} from "next-vibe/ui/components/status-pill";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "next-vibe/ui/components/table";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import { formatDocDate } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetResponse,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { ReportControls } from "next-vibe/unified-ui/templates/report/controls";
import {
  pickerDateFromUtcDay,
  utcDayFromPickerDate,
} from "next-vibe/unified-ui/widgets/form-fields/date-field/calendar-date";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { type JSX, useId, useMemo, useState } from "react";

import {
  ReportCompanyPicker,
  ReportReadState,
} from "@/chart-of-accounts/reports/balance-sheet/report-controls";
import { DocumentTextExportButton } from "@/finance/document-text-export";
import { reportDay } from "@/finance/report-period";

import { scopedTranslation as regimeTranslation } from "../regime/i18n";
import type definition from "./definition";
import {
  buildTaxCalendarCsv,
  DEFAULT_HORIZON_DAYS,
  type ObligationKind,
  type ObligationStatus,
  type TaxCalendarObligation,
} from "./model";

type StatusFilter = "all" | "action" | "filed";

const HORIZON_PRESETS = [60, 90, 120, 180, 365] as const;

function statusVariant(status: ObligationStatus): StatusPillVariant {
  if (status === "OVERDUE") {
    return "danger";
  }
  if (status === "DUE_SOON") {
    return "warning";
  }
  if (status === "PREPARED") {
    return "info";
  }
  if (status === "FILED") {
    return "success";
  }
  return "muted";
}

function SummaryCountCard({
  label,
  count,
  tone,
}: {
  label: string;
  count: number;
  tone?: "danger" | "warning" | "success" | "info" | "default";
}): JSX.Element {
  const valueClass =
    tone === "danger" && count > 0
      ? "text-destructive"
      : tone === "warning" && count > 0
        ? "text-warning"
        : tone === "success" && count > 0
          ? "text-success"
          : tone === "info" && count > 0
            ? "text-info"
            : "text-foreground";
  return (
    <Div className="rounded-md border bg-card px-3.5 py-2.5 flex flex-col gap-1">
      <Span className="text-xs text-muted-foreground">{label}</Span>
      <Span className={`text-lg font-semibold tabular-nums ${valueClass}`}>
        {count}
      </Span>
    </Div>
  );
}

export function TaxCalendarWidget(): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const navigation = useWidgetNavigation();
  const form = useWidgetForm<typeof definition.GET>();
  const locale = useWidgetLocale();
  const response = useWidgetResponse();
  const interactive = useWidgetIsInteractive();
  const responseOnly = useWidgetResponseOnly();
  const showInputs = interactive && !responseOnly;

  const { t: regimeT } = regimeTranslation.scopedT(locale);
  const [filter, setFilter] = useState<StatusFilter>("all");
  const dateInputId = useId();
  const dayFormat = useMemo(() => {
    const intlLocale = stableIntlLocale(locale);
    return {
      count: new Intl.NumberFormat(intlLocale, {
        style: "unit",
        unit: "day",
        unitDisplay: "long",
      }),
      relative: new Intl.RelativeTimeFormat(intlLocale),
    };
  }, [locale]);

  const companyId = form.watch("companyId");
  const watchedAsOf = form.watch("asOfDate");
  const watchedHorizon = form.watch("horizonDays");
  const activeCompanyId = companyId || data?.reportCompanyId;
  const hasCompany = Boolean(activeCompanyId);

  const ready =
    response?.success !== false &&
    data !== undefined &&
    (!showInputs ||
      ((!companyId || data.reportCompanyId === companyId) &&
        (!watchedAsOf || data.asOfDateResponse === watchedAsOf)));

  const kindLabels: Record<ObligationKind, string> = useMemo(
    () => ({
      VAT_RETURN: t("kinds.VAT_RETURN"),
      VAT_CONTROL_STATEMENT: t("kinds.VAT_CONTROL_STATEMENT"),
      EC_SALES_LIST: t("kinds.EC_SALES_LIST"),
      ANNUAL_INCOME_TAX: t("kinds.ANNUAL_INCOME_TAX"),
      FINANCIAL_STATEMENTS: t("kinds.FINANCIAL_STATEMENTS"),
      QUARTERLY_TAX_ADVANCE: t("kinds.QUARTERLY_TAX_ADVANCE"),
    }),
    [t],
  );

  const statusLabels: Record<ObligationStatus, string> = useMemo(
    () => ({
      OVERDUE: t("statuses.OVERDUE"),
      DUE_SOON: t("statuses.DUE_SOON"),
      PREPARED: t("statuses.PREPARED"),
      UPCOMING: t("statuses.UPCOMING"),
      FILED: t("statuses.FILED"),
    }),
    [t],
  );

  const allObligations = data?.obligations ?? [];
  const filteredObligations =
    filter === "filed"
      ? allObligations.filter((item) => item.status === "FILED")
      : filter === "action"
        ? allObligations.filter((item) => item.status !== "FILED")
        : allObligations;

  const handleOpenObligation = (item: TaxCalendarObligation): (() => void) => {
    return (): void => {
      void (async (): Promise<void> => {
        if (item.toolAlias === "tax-vat-return") {
          const mod = await import("../vat-return/definition");
          navigation.push(mod.default.GET, {
            data: {
              companyId: activeCompanyId,
              period: item.periodLabel,
            },
          });
          return;
        }
        if (item.toolAlias === "tax-ec-sales") {
          const mod = await import("../ec-sales/definition");
          navigation.push(mod.default.GET, {
            data: {
              companyId: activeCompanyId,
              period: item.periodLabel,
            },
          });
          return;
        }
        if (item.toolAlias === "tax-income-return") {
          const mod = await import("../income-return/definition");
          navigation.push(mod.default.POST, {
            data: {
              companyId: activeCompanyId,
              year: Number(item.periodLabel) || undefined,
            },
          });
          return;
        }
        if (item.toolAlias === "coa-statutory-statements") {
          const mod =
            await import("@/chart-of-accounts/reports/statutory-statements/definition");
          navigation.push(mod.default.GET, {
            data: {
              companyId: activeCompanyId,
            },
          });
          return;
        }
        const mod = await import("../filings/definition");
        navigation.push(mod.default.GET, {
          data: {
            companyId: activeCompanyId,
          },
        });
      })();
    };
  };

  const countryLabel =
    data?.country === "XX"
      ? t("response.genericProfile")
      : data?.country
        ? formatCountryDisplayName(data.country, locale)
        : "";

  const csvExport = useMemo(() => {
    if (!ready || !data) {
      return null;
    }
    return buildTaxCalendarCsv({
      companyName: data.reportCompanyName,
      country: countryLabel,
      asOfDate: data.asOfDateResponse,
      headers: {
        company: t("response.company"),
        country: t("response.country"),
        obligation: t("response.kind"),
        period: t("response.periodLabel"),
        dueDate: t("response.dueDate"),
        statutoryDate: t("response.statutoryDate"),
        status: t("response.status"),
        daysUntilDue: t("response.daysUntilDue"),
        formCode: t("response.formCode"),
        rule: t("response.ruleNote"),
      },
      kindLabels,
      statusLabels,
      obligations: data.obligations,
    });
  }, [countryLabel, data, kindLabels, ready, statusLabels, t]);

  const activeHorizon =
    typeof watchedHorizon === "number" && Number.isFinite(watchedHorizon)
      ? watchedHorizon
      : (data?.horizonDaysResponse ?? DEFAULT_HORIZON_DAYS);

  const actionNeededCount =
    (data?.summary.total ?? 0) - (data?.summary.filedCount ?? 0);

  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={t("title")}
        subtitle={t("description")}
        backButton={
          interactive && navigation.canGoBack ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => navigation.pop()}
            >
              <ChevronLeft className="h-4 w-4" />
              {t("widget.back")}
            </Button>
          ) : undefined
        }
        actions={
          interactive && csvExport ? (
            <DocumentTextExportButton
              variant="outline"
              filename={csvExport.filename}
              content={csvExport.content}
              mimeType="text/csv;charset=utf-8"
              downloadLabel={t("widget.downloadCsv")}
              copyLabel={t("widget.copyCsv")}
              copiedLabel={t("widget.copiedCsv")}
              copyErrorLabel={t("widget.copyFailed")}
            />
          ) : undefined
        }
      />

      {showInputs && (
        <ReportControls collapsible={false}>
          <ReportCompanyPicker
            selectedId={companyId}
            reportId={data?.reportCompanyId}
            reportName={data?.reportCompanyName}
            onChange={(id) =>
              form.setValue("companyId", id, { shouldDirty: true })
            }
          />
          <Div className="flex flex-col gap-1.5">
            <Label htmlFor={dateInputId} className="text-xs">
              {t("asOfDate.label")}
            </Label>
            <DatePicker
              id={dateInputId}
              locale={locale}
              value={pickerDateFromUtcDay(
                watchedAsOf ?? data?.asOfDateResponse,
              )}
              onChange={(picked) => {
                const day = utcDayFromPickerDate(picked);
                form.setValue("asOfDate", day ? reportDay(day) : undefined, {
                  shouldDirty: true,
                });
              }}
              className="w-44"
              inputClassName="h-9"
            />
          </Div>
          <Div className="flex flex-col gap-1.5">
            <Span className="text-xs font-medium text-foreground">
              {t("horizonDays.label")}
            </Span>
            <Div className="flex flex-wrap items-center gap-1">
              {HORIZON_PRESETS.map((days) => (
                <Button
                  key={days}
                  type="button"
                  size="sm"
                  variant={activeHorizon === days ? "default" : "outline"}
                  onClick={() =>
                    form.setValue("horizonDays", days, { shouldDirty: true })
                  }
                >
                  {t("widget.horizonPreset", { days })}
                </Button>
              ))}
            </Div>
          </Div>
        </ReportControls>
      )}

      {hasCompany && response?.success !== false && (
        <FormAlertWidget field={{}} />
      )}

      {ready && data ? (
        <Div className="flex flex-col gap-4">
          {/* Context strip */}
          <Div className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted-foreground">
            <Div className="flex flex-wrap items-center gap-2">
              <Span className="font-medium text-foreground">
                {data.reportCompanyName}
              </Span>
              <Badge variant="outline">{countryLabel}</Badge>
              <Badge variant="secondary">{regimeT(data.taxRegime)}</Badge>
            </Div>
            <Span className="tabular-nums text-xs">
              {t("widget.windowRange", {
                from: formatDocDate(data.windowFrom, locale),
                to: formatDocDate(data.windowTo, locale),
              })}
            </Span>
          </Div>

          {/* Mandatory statutory disclaimer */}
          <Alert>
            <AlertTitle>{t("widget.disclaimerTitle")}</AlertTitle>
            <AlertDescription>{data.disclaimer}</AlertDescription>
          </Alert>

          {/* KPI summary strip */}
          <Div className="grid grid-cols-2 gap-3 @xl:grid-cols-5">
            <SummaryCountCard
              label={t("response.overdueCount")}
              count={data.summary.overdueCount}
              tone="danger"
            />
            <SummaryCountCard
              label={t("response.dueSoonCount")}
              count={data.summary.dueSoonCount}
              tone="warning"
            />
            <SummaryCountCard
              label={t("response.preparedCount")}
              count={data.summary.preparedCount}
              tone="info"
            />
            <SummaryCountCard
              label={t("response.upcomingCount")}
              count={data.summary.upcomingCount}
            />
            <SummaryCountCard
              label={t("response.filedCount")}
              count={data.summary.filedCount}
              tone="success"
            />
          </Div>

          {/* Filter pills */}
          <Div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              size="sm"
              variant={filter === "all" ? "default" : "outline"}
              onClick={() => setFilter("all")}
            >
              {t("widget.filterAll", { count: data.summary.total })}
            </Button>
            <Button
              type="button"
              size="sm"
              variant={filter === "action" ? "default" : "outline"}
              onClick={() => setFilter("action")}
            >
              {t("widget.filterAction", { count: actionNeededCount })}
            </Button>
            <Button
              type="button"
              size="sm"
              variant={filter === "filed" ? "default" : "outline"}
              onClick={() => setFilter("filed")}
            >
              {t("widget.filterFiled", { count: data.summary.filedCount })}
            </Button>
          </Div>

          {/* Obligations table */}
          <Div className="rounded-md border overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("widget.colObligation")}</TableHead>
                  <TableHead>{t("widget.colPeriod")}</TableHead>
                  <TableHead>{t("widget.colDueDate")}</TableHead>
                  <TableHead>{t("widget.colStatus")}</TableHead>
                  {interactive && (
                    <TableHead className="text-right">
                      {t("widget.colAction")}
                    </TableHead>
                  )}
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredObligations.length > 0 ? (
                  filteredObligations.map((item) => (
                    <TableRow key={item.id} className="hover:bg-muted/20">
                      <TableCell className="py-2 font-medium">
                        {kindLabels[item.kind]}
                      </TableCell>
                      <TableCell className="py-2 font-mono text-xs tabular-nums">
                        {item.periodLabel}
                      </TableCell>
                      <TableCell className="py-2">
                        <Div className="flex flex-col gap-0.5">
                          <Span className="tabular-nums font-medium">
                            {formatDocDate(item.dueDate, locale)}
                          </Span>
                          {item.shiftedFromWeekend && (
                            <Span className="text-xs text-muted-foreground">
                              {t("widget.weekendShifted", {
                                statutory: formatDocDate(
                                  item.statutoryDate,
                                  locale,
                                ),
                              })}
                            </Span>
                          )}
                          {item.status !== "FILED" && (
                            <Span className="text-xs text-muted-foreground tabular-nums">
                              {item.daysUntilDue < 0
                                ? t("widget.daysOverdue", {
                                    days: dayFormat.count.format(
                                      Math.abs(item.daysUntilDue),
                                    ),
                                  })
                                : item.daysUntilDue === 0
                                  ? t("widget.dueToday")
                                  : dayFormat.relative.format(
                                      item.daysUntilDue,
                                      "day",
                                    )}
                            </Span>
                          )}
                        </Div>
                      </TableCell>
                      <TableCell className="py-2">
                        <Div className="flex flex-col items-start gap-1">
                          <StatusPill
                            status={item.status}
                            variant={statusVariant(item.status)}
                            label={statusLabels[item.status]}
                          />
                          {item.status === "FILED" && item.submittedAt && (
                            <Span className="text-xs text-muted-foreground tabular-nums">
                              {t("widget.filedOn", {
                                date: formatDocDate(item.submittedAt, locale),
                              })}
                            </Span>
                          )}
                        </Div>
                      </TableCell>
                      {interactive && (
                        <TableCell className="py-2 text-right">
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={handleOpenObligation(item)}
                          >
                            {item.toolAlias === "tax-filings"
                              ? t("widget.openFilings")
                              : t("widget.openDraft")}
                          </Button>
                        </TableCell>
                      )}
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell
                      colSpan={interactive ? 5 : 4}
                      className="py-6 text-center text-sm text-muted-foreground"
                    >
                      {t("widget.emptyFiltered")}
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </Div>
        </Div>
      ) : (
        <ReportReadState
          hasCompany={hasCompany}
          companyPrompt={t("widget.selectCompany")}
          companyHint={t("widget.selectCompanyHint")}
        />
      )}
    </WidgetShell>
  );
}

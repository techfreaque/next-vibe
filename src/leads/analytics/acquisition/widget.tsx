"use client";

/**
 * Acquisition report widget (web, CLI, MCP: the analytics components render
 * per platform).
 */

import { formatDate } from "next-vibe/core/i18n/core/localization-utils";
import { SENSE_TABLE_PAGE_SIZE } from "next-vibe/dataflow/views/table/schema";
import {
  AnalyticsToolbar,
  BreakdownTable,
  KpiGrid,
  KpiTile,
  TimeSeriesChart,
} from "next-vibe/ui/components/analytics";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { Span } from "next-vibe/ui/components/span";
import { H2 } from "next-vibe/ui/components/typography";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import { useRelatedEntityNavigation } from "next-vibe/unified-ui/_shared/related-entities";
import {
  useWidgetContext,
  useWidgetForm,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetOnSubmit,
  useWidgetResponse,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import {
  ANALYTICS_BUCKET_KEY,
  AnalyticsRange,
} from "next-vibe/unified-ui/analytics/enum";
import {
  formatAnalyticsValue,
  formatPeriod,
} from "next-vibe/unified-ui/analytics/format";
import { scopedTranslation as chartTranslation } from "next-vibe/unified-ui/analytics/i18n";
import { toDayKey } from "next-vibe/unified-ui/analytics/window";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import { useDashboardTemplate } from "next-vibe/unified-ui/templates/dashboard/context";
import {
  AnalyticsEvidenceRows,
  AnalyticsEvidenceSheet,
} from "next-vibe/unified-ui/templates/dashboard/evidence";
import { DashboardLayout } from "next-vibe/unified-ui/templates/dashboard/layout";
import { formatSenseCountAnswer } from "next-vibe/unified-ui/templates/dashboard/metric-answer";
import { scopedTranslation as analyticsTemplateTranslation } from "next-vibe/unified-ui/templates/states/i18n";
import { type JSX, useState } from "react";

import { FunnelReach, LeadDimension, TrafficFilter } from "../enum";
import {
  DIMENSION_LABEL,
  type LeadDrillFilters,
  type LeadSegmentFilters,
  pickSegmentFilters,
  SEGMENT_KEYS,
  type SegmentFilterKey,
} from "../filters";
import {
  bucketDays,
  dimensionFilter,
  DimensionTabs,
  dimensionValueLabel,
  noneRowHint,
  segmentChips,
  SegmentFilterPanel,
  useLeadAnalyticsT,
  useLeadDrill,
} from "../widget-parts";
import definition, {
  type AcquisitionReportRequestOutput,
  type AcquisitionReportResponseOutput,
} from "./definition";

type AcquisitionMetric = "signups" | "payers";

interface AcquisitionEvidenceTarget {
  metric: AcquisitionMetric;
  source?: string | null;
  sourceLabel?: string;
  bucket?: string;
}

function appliedSegment(
  report: AcquisitionReportResponseOutput,
): LeadSegmentFilters | undefined {
  const filters = report.sense?.context.filters;
  if (!filters || filters.some((filter) => filter.operator !== "equals")) {
    return undefined;
  }
  const parsed = definition.GET.requestSchema.safeParse(
    Object.fromEntries(
      filters.flatMap((filter) =>
        filter.operator === "equals" ? [[filter.column, filter.value]] : [],
      ),
    ),
  );
  return parsed.success ? pickSegmentFilters(parsed.data) : undefined;
}

function AcquisitionEvidence({
  report,
  target,
  applied,
  title,
  scope,
  onClose,
}: {
  report: AcquisitionReportResponseOutput;
  target: AcquisitionEvidenceTarget;
  applied: LeadSegmentFilters;
  title: string;
  scope: string;
  onClose: () => void;
}): JSX.Element {
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const locale = useWidgetLocale();
  const related = useRelatedEntityNavigation();
  const { t } = analyticsTemplateTranslation.scopedT(locale);
  const [page, onPage] = useState(1);
  const period = report.window;
  const evidence: AcquisitionReportRequestOutput["evidence"] = {
    metric: target.metric,
    page,
    bucket: target.bucket,
    breakdown:
      target.source !== undefined &&
      (target.metric === "payers" || !report.sourceTable),
    sourceKey: target.source ?? undefined,
    sourceMissing: target.source === null,
  };
  const key = JSON.stringify([
    "acquisition-evidence",
    user.id,
    period,
    report.dimensionUsed,
    applied,
    evidence,
  ]);
  const { read } = useEndpoint(
    definition,
    {
      read: {
        formOptions: {
          persistForm: false,
          persistenceKey: key,
          autoSubmit: false,
        },
        queryOptions: { queryKey: key, gcTime: 0 },
        initialState: {
          ...applied,
          granularity: ANALYTICS_BUCKET_KEY[period.bucket],
          range: AnalyticsRange.CUSTOM,
          from: period.from,
          to: period.to,
          compare: "none",
          dimension: report.dimensionUsed,
          evidence,
        },
      },
    },
    logger,
    user,
  );
  const response = read?.response;
  const result = response?.success ? response.data.signupEvidence : undefined;
  const code =
    response?.success === false ? response.errorType.errorCode : undefined;

  return (
    <AnalyticsEvidenceSheet title={title} scope={scope} onClose={onClose}>
      <AnalyticsEvidenceRows
        locale={locale}
        pending={read?.isFetching ?? false}
        failed={read?.isError ?? false}
        denied={code === 401 || code === 403 || code === 404}
        result={
          result
            ? {
                page: result.page,
                pageSize: SENSE_TABLE_PAGE_SIZE,
                total: result.result.total,
              }
            : undefined
        }
        onRetry={() => void read?.refetch()}
        onPage={onPage}
      >
        {result?.result.rows.map((row) => {
          const occurredAt =
            row.cells[
              target.metric === "signups" ? "signedUpAt" : "firstPaidAt"
            ];
          const accountId = row.key;
          return (
            <Div
              key={accountId}
              className="flex flex-wrap items-center justify-between gap-2 border-b px-3 py-2 last:border-b-0"
            >
              <Button
                type="button"
                variant="link"
                className="h-auto min-h-11 min-w-0 flex-col items-start p-0 text-left"
                onClick={() => {
                  onClose();
                  related(
                    () =>
                      import("@/users/user/[id]/definition").then(
                        ({ default: detail }) => detail.GET,
                      ),
                    { urlPathParams: { id: accountId } },
                  );
                }}
              >
                {t("evidence.account", { id: accountId.slice(0, 8) })}
              </Button>
              {typeof occurredAt === "string" && (
                <Span className="text-sm text-muted-foreground">
                  {formatDate(new Date(occurredAt), locale, "PP")}
                </Span>
              )}
            </Div>
          );
        })}
      </AnalyticsEvidenceRows>
    </AnalyticsEvidenceSheet>
  );
}

export function AcquisitionReportWidget(): JSX.Element {
  const value = useWidgetValue<typeof definition.GET>();
  const response = useWidgetResponse();
  const form = useWidgetForm<typeof definition.GET>();
  const locale = useWidgetLocale();
  const t = useWidgetTranslation<typeof definition.GET>();
  const st = useLeadAnalyticsT(locale);
  const onSubmit = useWidgetOnSubmit();
  const { endpointMutations } = useWidgetContext();
  const drill = useLeadDrill();
  const isLoading = endpointMutations?.read?.isFetching ?? false;
  const dashboard = useDashboardTemplate();
  const { t: dashboardT } = analyticsTemplateTranslation.scopedT(locale);
  const [evidenceSelection, setEvidenceSelection] = useState<{
    target: AcquisitionEvidenceTarget;
    report: AcquisitionReportResponseOutput;
    applied: LeadSegmentFilters;
  }>();
  const [expandedSources, setExpandedSources] = useState(false);
  const [openedDay] = useState(() => toDayKey(new Date()));
  const { t: chartT } = chartTranslation.scopedT(locale);

  const filters: LeadSegmentFilters = {
    traffic: form.watch("traffic"),
    botFamily: form.watch("botFamily"),
    channelType: form.watch("channelType"),
    channel: form.watch("channel"),
    source: form.watch("source"),
    medium: form.watch("medium"),
    campaign: form.watch("campaign"),
    referrerHost: form.watch("referrerHost"),
    landingPath: form.watch("landingPath"),
    refCode: form.watch("refCode"),
    country: form.watch("country"),
    localeCountry: form.watch("localeCountry"),
    device: form.watch("device"),
    browser: form.watch("browser"),
    os: form.watch("os"),
    browserLanguage: form.watch("browserLanguage"),
    ipPrefix: form.watch("ipPrefix"),
    uaFingerprint: form.watch("uaFingerprint"),
  };
  const dimension =
    form.watch("dimension") ?? value?.dimensionUsed ?? LeadDimension.CHANNEL;

  const submit = (): void => {
    onSubmit?.();
  };
  const removeFilter = (key: SegmentFilterKey): void => {
    form.setValue(key, undefined, { shouldDirty: true });
    submit();
  };
  const clearFilters = (): void => {
    for (const key of SEGMENT_KEYS) {
      form.setValue(key, undefined, { shouldDirty: true });
    }
    submit();
  };
  const period = value?.window;
  const inWindow: LeadDrillFilters = period
    ? { createdFrom: period.from, createdTo: period.to }
    : {};
  const stepInWindow = (
    reached: (typeof FunnelReach)[keyof typeof FunnelReach],
  ): LeadDrillFilters =>
    period
      ? { reached, reachedFrom: period.from, reachedTo: period.to }
      : { reached };

  const chips = segmentChips(filters, st, removeFilter);
  const toolbar = (
    <AnalyticsToolbar
      locale={locale}
      period={dashboard ? undefined : period}
      isLoading={isLoading}
      onRefresh={() => endpointMutations?.read?.refetch?.()}
      value={{
        range: form.watch("range"),
        granularity: form.watch("granularity"),
        from: form.watch("from"),
        to: form.watch("to"),
      }}
      onChange={(patch) => {
        if (patch.range !== undefined) {
          form.setValue("range", patch.range, { shouldDirty: true });
        }
        if (patch.granularity !== undefined) {
          form.setValue("granularity", patch.granularity, {
            shouldDirty: true,
          });
        }
        if (patch.from !== undefined) {
          form.setValue("from", patch.from, { shouldDirty: true });
        }
        if (patch.to !== undefined) {
          form.setValue("to", patch.to, { shouldDirty: true });
        }
        submit();
      }}
      filters={chips}
      onClearFilters={clearFilters}
    />
  );

  if (!value) {
    return (
      <WidgetShell layout="page">
        <WidgetHeader
          size="page"
          title={t("get.title")}
          subtitle={t("widget.pageSubtitle")}
        />
        {toolbar}
        {response?.success === false ? (
          <EmptyBlock
            title={t("get.errors.server.title")}
            message={t("get.errors.server.description")}
            action={{
              label: t("widget.retry"),
              onClick: (): void => {
                void endpointMutations?.read?.refetch();
              },
            }}
          />
        ) : (
          <LoadingBlock message={t("widget.loading")} />
        )}
      </WidgetShell>
    );
  }

  const { kpis, trend, coverage } = value;
  const humanVisitMetric = value.sense?.metrics.find(
    ({ key }) => key === "humanVisits",
  );
  const answer =
    value.sense && humanVisitMetric
      ? formatSenseCountAnswer({
          metric: humanVisitMetric.id,
          label: t("widget.humanVisits"),
          current: kpis.humanVisits.value,
          previous: kpis.humanVisits.previous,
          context: value.sense.context,
          locale,
        })
      : undefined;
  const series = (key: string): number[] =>
    trend.series.find((entry) => entry.key === key)?.values ?? [];
  // Bot share of ALL leads: unknown (no user agent) is neither human nor bot.
  const leadsTotal =
    kpis.humanLeads.value + kpis.botLeads.value + kpis.unknownLeads.value;
  const botShare = leadsTotal > 0 ? kpis.botLeads.value / leadsTotal : 0;
  const metricLabel = {
    visits: t("widget.humanVisits"),
    visitors: st("leadAnalytics.metrics.visitors"),
    leads: st("leadAnalytics.metrics.leads"),
    humanLeads: st("leadAnalytics.metrics.humanLeads"),
    botLeads: st("leadAnalytics.metrics.botLeads"),
    botShare: st("leadAnalytics.metrics.botShare"),
    signups: st("leadAnalytics.metrics.signups"),
    firstChats: st("leadAnalytics.metrics.firstChats"),
    payers: t("widget.firstPayments"),
  };
  const breakdownColumns = [
    { key: "payers", label: metricLabel.payers },
    { key: "leads", label: metricLabel.leads },
    {
      key: "botShare",
      label: metricLabel.botShare,
      format: "percent" as const,
      secondary: true,
    },
    {
      key: "visits",
      label: st("leadAnalytics.metrics.visits"),
      secondary: true,
    },
    { key: "signups", label: metricLabel.signups },
    {
      key: "revenueUsd",
      label: t("widget.revenue"),
      format: "currency" as const,
      currency: "USD",
      secondary: true,
    },
  ];

  const segmentControls = (
    <SectionGroup
      title={t("widget.filtersTitle")}
      subtitle={t("widget.filtersSubtitle")}
      collapsible
      defaultOpen={false}
    >
      <SegmentFilterPanel onApply={submit} applyLabel={t("widget.apply")} />
    </SectionGroup>
  );
  const visibleCoverage = coverage.visitsSince ? (
    <Span className="text-xs text-muted-foreground">
      {t("widget.coverage", {
        date: formatDate(
          new Date(`${coverage.visitsSince}T12:00:00`),
          locale,
          "PP",
        ),
      })}
    </Span>
  ) : null;
  const applied = appliedSegment(value);
  const evidenceEnabled = dashboard && !!applied && !isLoading;
  const openEvidence = (target: AcquisitionEvidenceTarget): void => {
    if (evidenceEnabled && applied) {
      setEvidenceSelection({ target, applied, report: value });
    }
  };
  const evidenceWindow = evidenceSelection?.report.window;
  const evidenceBucket = evidenceSelection?.target.bucket;
  const evidenceDays =
    evidenceWindow && evidenceBucket
      ? bucketDays(evidenceBucket, evidenceWindow.bucket)
      : undefined;
  const hasActivity =
    leadsTotal > 0 ||
    kpis.visits.value > 0 ||
    kpis.signups.value > 0 ||
    kpis.firstChats.value > 0 ||
    kpis.payers.value > 0;
  const visitCoverage = humanVisitMetric
    ? value.sense?.context.coverage[humanVisitMetric.id]
    : undefined;
  const priorVisits = kpis.humanVisits.previous;
  const priorSignups = kpis.signups.previous;
  const signupChange =
    typeof priorSignups !== "number"
      ? undefined
      : kpis.signups.value - priorSignups;
  const comparableVisits =
    visitCoverage?.state === "ready" &&
    coverage.visitsSince &&
    value.window.previousFrom &&
    coverage.visitsSince <= value.window.previousFrom;
  const volumeImpact =
    comparableVisits &&
    typeof priorVisits === "number" &&
    priorVisits > 0 &&
    typeof priorSignups === "number" &&
    kpis.humanVisits.value > 0 &&
    value.window.to < openedDay
      ? Math.round(
          ((kpis.humanVisits.value - priorVisits) * priorSignups) / priorVisits,
        )
      : undefined;
  const sources = value.breakdown.toSorted(
    (left, right) =>
      (right.metrics.payers ?? 0) - (left.metrics.payers ?? 0) ||
      (right.metrics.signups ?? 0) - (left.metrics.signups ?? 0),
  );
  const signedCount = new Intl.NumberFormat(locale, {
    signDisplay: "exceptZero",
  });
  const summary = (
    <KpiGrid columns={dashboard ? 3 : 2}>
      {dashboard && (
        <KpiTile
          label={metricLabel.visits}
          value={
            visitCoverage?.state === "ready" ||
            visitCoverage?.state === "partial"
              ? kpis.humanVisits.value
              : null
          }
          previous={comparableVisits ? priorVisits : undefined}
          sparkline={series("humanVisits")}
          sparklineWideOnly
          locale={locale}
        />
      )}
      <KpiTile
        wrapLabel
        label={metricLabel.signups}
        value={kpis.signups.value}
        previous={kpis.signups.previous}
        sparkline={series("signups")}
        sparklineWideOnly
        locale={locale}
        onClick={
          dashboard
            ? evidenceEnabled
              ? (): void => openEvidence({ metric: "signups" })
              : undefined
            : (): void =>
                drill({ ...filters, ...stepInWindow(FunnelReach.SIGNED_UP) })
        }
      />
      <KpiTile
        wrapLabel
        label={metricLabel.payers}
        value={kpis.payers.value}
        previous={kpis.payers.previous}
        tone="positive"
        sparkline={series("payers")}
        sparklineWideOnly
        locale={locale}
        onClick={
          dashboard
            ? evidenceEnabled
              ? (): void => openEvidence({ metric: "payers" })
              : undefined
            : (): void =>
                drill({ ...filters, ...stepInWindow(FunnelReach.PAID) })
        }
      />
    </KpiGrid>
  );
  const sourceDetails = (
    <BreakdownTable
      title={t("widget.breakdownTitle")}
      footer={t("widget.breakdownSubtitle")}
      fitOnNarrow
      dimensionLabel={st(DIMENSION_LABEL[value.dimensionUsed])}
      columns={breakdownColumns}
      locale={locale}
      emptyLabel={t("widget.empty")}
      rows={value.breakdown.map((row) => ({
        id: row.key ?? "(none)",
        label: dimensionValueLabel(row.key, st),
        sublabel: noneRowHint(row.key, st),
        values: row.metrics,
        onClick: dashboard
          ? undefined
          : (): void =>
              drill({
                ...filters,
                ...dimensionFilter(value.dimensionUsed, row.key),
                ...inWindow,
              }),
      }))}
    />
  );
  const body = (
    <>
      {dashboard && evidenceSelection && evidenceWindow && (
        <AcquisitionEvidence
          {...evidenceSelection}
          title={
            evidenceSelection.target.metric === "signups"
              ? metricLabel.signups
              : metricLabel.payers
          }
          scope={[
            formatPeriod(
              evidenceDays && evidenceDays.from > evidenceWindow.from
                ? evidenceDays.from
                : evidenceWindow.from,
              evidenceDays && evidenceDays.to < evidenceWindow.to
                ? evidenceDays.to
                : evidenceWindow.to,
              locale,
            ),
            evidenceSelection.report.sense?.context.timezone,
            evidenceSelection.target.sourceLabel,
            ...segmentChips(evidenceSelection.applied, st, removeFilter).map(
              ({ label, value: filterValue }) => `${label}: ${filterValue}`,
            ),
          ]
            .filter(Boolean)
            .join(" · ")}
          onClose={() => setEvidenceSelection(undefined)}
        />
      )}
      {!hasActivity && (
        <EmptyBlock
          title={t("widget.noActivity")}
          message={t("widget.emptyHint")}
          action={
            chips.length
              ? { label: t("widget.clearFilters"), onClick: clearFilters }
              : form.watch("range") !== AnalyticsRange.LAST_90_DAYS
                ? {
                    label: t("widget.showLast90Days"),
                    onClick: (): void => {
                      form.setValue("range", AnalyticsRange.LAST_90_DAYS, {
                        shouldDirty: true,
                      });
                      submit();
                    },
                  }
                : undefined
          }
        />
      )}

      {dashboard &&
        volumeImpact !== undefined &&
        signupChange !== undefined && (
          <Div className="rounded-xl border bg-card p-4">
            <H2 className="mb-3 text-sm font-semibold">
              {dashboardT("evidence.signupChange")}
            </H2>
            <Div className="grid gap-3 sm:grid-cols-3">
              {[
                {
                  label: dashboardT("evidence.volumeImpact"),
                  value: volumeImpact,
                },
                {
                  label: dashboardT("evidence.rateImpact"),
                  value: signupChange - volumeImpact,
                },
                { label: metricLabel.signups, value: signupChange },
              ].map(({ label, value: impact }) => (
                <Div
                  key={label}
                  className="flex items-center justify-between gap-2 border-b pb-2 sm:block sm:border-b-0 sm:pb-0"
                >
                  <Span className="block text-xs text-muted-foreground">
                    {label}
                  </Span>
                  <Span className="block text-lg font-semibold tabular-nums">
                    {signedCount.format(impact)}
                  </Span>
                </Div>
              ))}
            </Div>
          </Div>
        )}

      {(!dashboard || hasActivity) && (
        <>
          <Div className="flex min-w-0 flex-col gap-2">
            <DimensionTabs
              value={dimension}
              t={st}
              ariaLabel={st("leadAnalytics.dimension.label")}
              onChange={(next) => {
                form.setValue("dimension", next, { shouldDirty: true });
                submit();
              }}
            />
            {dashboard ? (
              <Div className="min-w-0 overflow-hidden rounded-xl border bg-card">
                <H2 className="border-b px-4 py-3 text-sm font-semibold">
                  {t("widget.breakdownTitle")}
                </H2>
                {value.breakdown.length === 0 && (
                  <Span className="block p-4 text-sm text-muted-foreground">
                    {t("widget.empty")}
                  </Span>
                )}
                {(expandedSources ? sources : sources.slice(0, 8)).map(
                  (row) => {
                    const sourceLabel = dimensionValueLabel(row.key, st);
                    const signupCount = formatAnalyticsValue(
                      row.metrics.signups,
                      { locale },
                    );
                    const payerCount = formatAnalyticsValue(
                      row.metrics.payers,
                      { locale },
                    );
                    return (
                      <Div
                        key={row.key ?? "(none)"}
                        className="grid min-w-0 gap-x-3 border-b px-4 py-2 last:border-b-0 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center"
                      >
                        <Span className="break-words text-sm font-medium">
                          {sourceLabel}
                        </Span>
                        <Div className="flex min-w-0 flex-wrap gap-1">
                          <Button
                            type="button"
                            variant="ghost"
                            className="min-h-11 min-w-0 whitespace-normal px-2 text-left tabular-nums"
                            disabled={!evidenceEnabled}
                            onClick={() =>
                              openEvidence({
                                metric: "payers",
                                source: row.key,
                                sourceLabel,
                              })
                            }
                          >
                            {dashboardT("evidence.payerCount", {
                              count: payerCount,
                            })}
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            className="min-h-11 min-w-0 whitespace-normal px-2 text-left tabular-nums"
                            disabled={!evidenceEnabled}
                            onClick={() =>
                              openEvidence({
                                metric: "signups",
                                source: row.key,
                                sourceLabel,
                              })
                            }
                          >
                            {dashboardT("evidence.signupCount", {
                              count: signupCount,
                            })}
                          </Button>
                        </Div>
                      </Div>
                    );
                  },
                )}
                {sources.length > 8 && (
                  <Button
                    type="button"
                    variant="ghost"
                    className="min-h-11 w-full rounded-none border-t"
                    aria-expanded={expandedSources}
                    onClick={() => setExpandedSources(!expandedSources)}
                  >
                    {chartT(
                      expandedSources
                        ? "analytics.chart.showLess"
                        : "analytics.chart.showAll",
                    )}
                  </Button>
                )}
              </Div>
            ) : null}
            {dashboard ? (
              <SectionGroup
                title={dashboardT("evidence.sourceDetails")}
                collapsible
                defaultOpen={false}
              >
                {sourceDetails}
              </SectionGroup>
            ) : (
              sourceDetails
            )}
          </Div>

          <KpiGrid columns={4}>
            {!dashboard && (
              <KpiTile
                label={metricLabel.visits}
                value={kpis.humanVisits.value}
                previous={kpis.humanVisits.previous}
                hint={t("widget.botVisitsHint", {
                  count: formatAnalyticsValue(kpis.botVisits.value, { locale }),
                })}
                sparkline={series("humanVisits")}
                locale={locale}
                onClick={() =>
                  drill({
                    ...filters,
                    traffic: TrafficFilter.HUMANS,
                    ...stepInWindow(FunnelReach.VISITED),
                  })
                }
              />
            )}
            <KpiTile
              label={metricLabel.humanLeads}
              value={kpis.humanLeads.value}
              previous={kpis.humanLeads.previous}
              hint={
                kpis.unknownLeads.value > 0
                  ? t("widget.unknownLeadsHint", {
                      count: formatAnalyticsValue(kpis.unknownLeads.value, {
                        locale,
                      }),
                    })
                  : undefined
              }
              sparkline={series("humanLeads")}
              locale={locale}
              onClick={() =>
                drill({
                  ...filters,
                  ...inWindow,
                  traffic: TrafficFilter.HUMANS,
                })
              }
            />
            <KpiTile
              label={metricLabel.botLeads}
              value={kpis.botLeads.value}
              previous={kpis.botLeads.previous}
              invertDelta
              tone={botShare > 0.5 ? "warning" : undefined}
              hint={t("widget.botShareHint", {
                percent: formatAnalyticsValue(botShare, {
                  format: "percent",
                  locale,
                }),
              })}
              sparkline={series("botLeads")}
              locale={locale}
              onClick={() =>
                drill({ ...filters, ...inWindow, traffic: TrafficFilter.BOTS })
              }
            />
            <KpiTile
              label={metricLabel.firstChats}
              value={kpis.firstChats.value}
              previous={kpis.firstChats.previous}
              sparkline={series("firstChats")}
              locale={locale}
              onClick={() =>
                drill({ ...filters, ...stepInWindow(FunnelReach.FIRST_CHAT) })
              }
            />
          </KpiGrid>

          <Div className="grid min-w-0 grid-cols-1 gap-4 @3xl:grid-cols-2">
            <TimeSeriesChart
              title={t("widget.leadsTitle")}
              subtitle={t("widget.leadsSubtitle")}
              buckets={trend.buckets}
              bucket={value.window.bucket}
              variant="bar"
              locale={locale}
              height={200}
              series={[
                {
                  key: "humanLeads",
                  label: metricLabel.humanLeads,
                  values: series("humanLeads"),
                  color: 1,
                },
              ]}
              onBucketClick={(bucketKey) => {
                const days = bucketDays(bucketKey, value.window.bucket);
                drill({
                  ...filters,
                  traffic: TrafficFilter.HUMANS,
                  createdFrom: days.from,
                  createdTo: days.to,
                });
              }}
            />
            <TimeSeriesChart
              title={t("widget.conversionsTitle")}
              subtitle={t("widget.conversionsSubtitle")}
              buckets={trend.buckets}
              bucket={value.window.bucket}
              variant="line"
              locale={locale}
              height={200}
              series={[
                {
                  key: "signups",
                  label: metricLabel.signups,
                  values: series("signups"),
                  color: 2,
                },
                {
                  key: "payers",
                  label: metricLabel.payers,
                  values: series("payers"),
                  color: 5,
                },
              ]}
              onBucketClick={
                dashboard
                  ? evidenceEnabled
                    ? (bucket: string): void =>
                        openEvidence({ metric: "signups", bucket })
                    : undefined
                  : (bucketKey: string): void => {
                      const days = bucketDays(bucketKey, value.window.bucket);
                      drill({
                        ...filters,
                        reached: FunnelReach.SIGNED_UP,
                        reachedFrom: days.from,
                        reachedTo: days.to,
                      });
                    }
              }
            />
            <TimeSeriesChart
              title={t("widget.visitsTitle")}
              subtitle={t("widget.visitsSubtitle")}
              buckets={trend.buckets}
              bucket={value.window.bucket}
              variant="line"
              locale={locale}
              height={180}
              series={[
                {
                  key: "humanVisits",
                  label: metricLabel.visits,
                  values: series("humanVisits"),
                  color: 1,
                },
                {
                  key: "botVisits",
                  label: t("widget.botVisits"),
                  values: series("botVisits"),
                  color: "muted",
                },
              ]}
              onBucketClick={(bucketKey) => {
                const days = bucketDays(bucketKey, value.window.bucket);
                drill({
                  ...filters,
                  reached: FunnelReach.VISITED,
                  reachedFrom: days.from,
                  reachedTo: days.to,
                });
              }}
            />
            <TimeSeriesChart
              title={t("widget.botsTitle")}
              subtitle={t("widget.botsSubtitle")}
              buckets={trend.buckets}
              bucket={value.window.bucket}
              variant="bar"
              locale={locale}
              height={180}
              series={[
                {
                  key: "botLeads",
                  label: metricLabel.botLeads,
                  values: series("botLeads"),
                  color: "muted",
                },
              ]}
              onBucketClick={(bucketKey) => {
                const days = bucketDays(bucketKey, value.window.bucket);
                drill({
                  ...filters,
                  traffic: TrafficFilter.BOTS,
                  createdFrom: days.from,
                  createdTo: days.to,
                });
              }}
            />
          </Div>

          <Div className="grid min-w-0 grid-cols-1 gap-4 @3xl:grid-cols-2">
            <BreakdownTable
              title={t("widget.agentsTitle")}
              subtitle={t("widget.agentsSubtitle")}
              dimensionLabel={st("leadAnalytics.dimension.botFamily")}
              columns={[
                { key: "leads", label: metricLabel.leads },
                { key: "signups", label: metricLabel.signups },
              ]}
              locale={locale}
              emptyLabel={t("widget.empty")}
              rows={value.agents.map((row) => ({
                id: row.key ?? "(none)",
                label: dimensionValueLabel(row.key, st),
                sublabel: noneRowHint(row.key, st),
                values: row.metrics,
                onClick: (): void =>
                  drill({
                    ...filters,
                    ...dimensionFilter(LeadDimension.BOT_FAMILY, row.key),
                    ...inWindow,
                  }),
              }))}
            />
            <BreakdownTable
              title={t("widget.browserLanguagesTitle")}
              subtitle={t("widget.browserLanguagesSubtitle")}
              dimensionLabel={st("leadAnalytics.dimension.browserLanguage")}
              columns={[{ key: "leads", label: metricLabel.leads }]}
              locale={locale}
              emptyLabel={t("widget.empty")}
              rows={value.browserLanguagesLast30Days.map((row) => ({
                id: row.language,
                label: row.language,
                values: { leads: row.count },
                onClick: (): void => {
                  const today = new Date();
                  const from = new Date(
                    today.getTime() - 30 * 24 * 60 * 60 * 1000,
                  );
                  drill({
                    traffic: TrafficFilter.NOT_BOTS,
                    browserLanguage: row.language,
                    createdFrom: toDayKey(from),
                    createdTo: toDayKey(today),
                  });
                },
              }))}
            />
          </Div>
        </>
      )}
    </>
  );

  if (dashboard) {
    return (
      <DashboardLayout
        title={t("get.title")}
        answer={dashboardT(
          typeof kpis.payers.previous !== "number"
            ? "evidence.acquisitionAnswer"
            : "evidence.acquisitionCompared",
          {
            payers: formatAnalyticsValue(kpis.payers.value, { locale }),
            signups: formatAnalyticsValue(kpis.signups.value, { locale }),
            prior: formatAnalyticsValue(kpis.payers.previous, { locale }),
          },
        )}
        measures={summary}
        scopeDetail={
          value.window.to >= openedDay ? dashboardT("scope.openDay") : undefined
        }
        controls={
          <>
            {toolbar}
            {segmentControls}
            {visibleCoverage}
          </>
        }
      >
        {body}
      </DashboardLayout>
    );
  }
  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={t("get.title")}
        subtitle={answer ?? t("widget.pageSubtitle")}
      />
      {toolbar}
      {segmentControls}
      {visibleCoverage}
      {summary}
      {body}
    </WidgetShell>
  );
}

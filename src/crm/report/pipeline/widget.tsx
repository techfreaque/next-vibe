"use client";

import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { MetricCard } from "next-vibe/ui/components/metric-card";
import { MetricGrid } from "next-vibe/ui/components/metric-grid";
import { RecordTable } from "next-vibe/ui/components/record-table";
import { Span } from "next-vibe/ui/components/span";
import { H2 } from "next-vibe/ui/components/typography";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetLocale,
  useWidgetResponse,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { DateFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/date-field/widget";
import type { JSX } from "react";

import type definition from "./definition";

type Amounts = { currency: string; amount: number }[];

export function CrmPipelineReportWidget({
  field,
}: {
  field: (typeof definition.GET)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const response = useWidgetResponse();
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const amounts = (list: Amounts): string =>
    list.length
      ? list
          .map((entry) => formatMoney(entry.amount, entry.currency, locale))
          .join(" · ")
      : "0";
  const percent = (value: number | null): string =>
    value === null ? t("widget.noValue") : `${value} %`;
  const title = t("pipelineReport.title");

  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={title}
        subtitle={
          data
            ? new Intl.DateTimeFormat(toIntlLocale(locale), {
                dateStyle: "medium",
                timeZone: "UTC",
              }).formatRange(
                new Date(`${data.periodFrom}T00:00:00.000Z`),
                new Date(`${data.periodTo}T00:00:00.000Z`),
              )
            : undefined
        }
      />
      <Div className="grid max-w-xl grid-cols-1 gap-3 @sm:grid-cols-2">
        <DateFieldWidget fieldName="from" field={field.children.from} />
        <DateFieldWidget fieldName="to" field={field.children.to} />
      </Div>
      {response?.success === false ? (
        <EmptyBlock title={response.message} />
      ) : data === undefined ? (
        <LoadingBlock />
      ) : data.selectedCompanyId === null ? (
        <EmptyBlock title={t("errors.noCompany")} />
      ) : (
        <Div className="flex flex-col gap-4">
          {data.platform ? (
            <>
              <H2 className="border-0 pb-0 text-sm font-semibold">
                {t("pipelineReport.widget.platformTitle")}
              </H2>
              <Span className="text-sm text-muted-foreground">
                {t("pipelineReport.widget.platformHint")}
              </Span>
              <MetricGrid columns={4}>
                <MetricCard
                  label={t("pipelineReport.widget.platformStarted")}
                  value={data.platform.checkoutsStarted}
                />
                <MetricCard
                  label={t("pipelineReport.widget.platformNewCustomers")}
                  value={data.platform.newCustomers}
                  variant="success"
                />
                <MetricCard
                  label={t("pipelineReport.widget.platformOpen")}
                  value={data.platform.openCheckouts}
                />
                <MetricCard
                  label={t("pipelineReport.widget.platformAbandoned")}
                  value={data.platform.abandonedCheckouts}
                  variant={
                    data.platform.abandonedCheckouts ? "warning" : "default"
                  }
                />
              </MetricGrid>
              <MetricCard
                label={t("pipelineReport.widget.platformRevenue")}
                value={amounts(data.platform.websiteRevenue)}
              />
            </>
          ) : null}
          <H2 className="border-0 pb-0 text-sm font-semibold">
            {t("pipelineReport.widget.openPipeline")}
          </H2>
          <MetricGrid columns={3}>
            <MetricCard
              label={t("response.openCount")}
              value={data.openCount}
            />
            <MetricCard
              label={t("response.expectedRevenue")}
              value={amounts(data.openRevenue)}
            />
            <MetricCard
              label={t("response.weightedRevenue")}
              value={amounts(data.openWeighted)}
            />
          </MetricGrid>
          <RecordTable
            label={t("response.byStage")}
            columns={[
              { id: "stage", label: t("response.stageName") },
              { id: "count", label: t("response.count"), numeric: true },
              {
                id: "expected",
                label: t("response.expectedRevenue"),
                numeric: true,
              },
              {
                id: "weighted",
                label: t("response.weightedRevenue"),
                numeric: true,
              },
            ]}
            rows={data.byStage.map((row) => ({
              id: `${row.stageId}-${row.currency ?? ""}`,
              cells: {
                stage: row.stageName,
                count: String(row.count),
                expected: row.currency
                  ? formatMoney(row.expectedRevenue, row.currency, locale)
                  : "\u2013",
                weighted: row.currency
                  ? formatMoney(row.weightedRevenue, row.currency, locale)
                  : "\u2013",
              },
            }))}
            compact={
              <Div className="divide-y rounded-sm border">
                {data.byStage.map((row) => (
                  <Div
                    key={`${row.stageId}-${row.currency ?? ""}`}
                    className="flex flex-row justify-between gap-2 px-3 py-2 text-sm"
                  >
                    <Span>
                      {row.stageName} ({row.count})
                    </Span>
                    <Span className="tabular-nums">
                      {row.currency
                        ? formatMoney(row.weightedRevenue, row.currency, locale)
                        : ""}
                    </Span>
                  </Div>
                ))}
              </Div>
            }
          />
          <H2 className="border-0 pb-0 text-sm font-semibold">
            {t("pipelineReport.widget.closed")}
          </H2>
          <MetricGrid columns={4}>
            <MetricCard
              label={t("response.wonCount")}
              value={data.wonCount}
              variant="success"
            />
            <MetricCard
              label={t("response.lostCount")}
              value={data.lostCount}
            />
            <MetricCard
              label={t("response.winRate")}
              value={percent(data.winRate)}
            />
            <MetricCard
              label={t("response.avgDaysToWin")}
              value={
                data.avgDaysToWin === null
                  ? t("widget.noValue")
                  : t("pipelineReport.widget.days", {
                      days: data.avgDaysToWin,
                    })
              }
            />
          </MetricGrid>
          <RecordTable
            label={t("response.byOwner")}
            columns={[
              { id: "owner", label: t("response.ownerName") },
              { id: "open", label: t("response.openCount"), numeric: true },
              {
                id: "weighted",
                label: t("response.weightedRevenue"),
                numeric: true,
              },
              { id: "won", label: t("response.wonCount"), numeric: true },
              { id: "lost", label: t("response.lostCount"), numeric: true },
              { id: "rate", label: t("response.winRate"), numeric: true },
              {
                id: "wonRevenue",
                label: t("response.wonRevenue"),
                numeric: true,
              },
            ]}
            rows={data.byOwner.map((row) => ({
              id: row.ownerUserId ?? "none",
              cells: {
                owner: row.ownerName ?? t("pipelineReport.widget.noOwner"),
                open: String(row.openCount),
                weighted: amounts(row.openWeighted),
                won: String(row.wonCount),
                lost: String(row.lostCount),
                rate: percent(row.winRate),
                wonRevenue: amounts(row.wonRevenue),
              },
            }))}
            compact={
              <Div className="divide-y rounded-sm border">
                {data.byOwner.map((row) => (
                  <Div
                    key={row.ownerUserId ?? "none"}
                    className="flex flex-col gap-1 px-3 py-2 text-sm"
                  >
                    <Span className="font-medium">
                      {row.ownerName ?? t("pipelineReport.widget.noOwner")}
                    </Span>
                    <Span className="text-muted-foreground">
                      {`${row.openCount} · ${amounts(row.openWeighted)} · ${percent(row.winRate)}`}
                    </Span>
                  </Div>
                ))}
              </Div>
            }
            empty={{ title: t("pipelineReport.widget.empty") }}
          />
        </Div>
      )}
    </WidgetShell>
  );
}

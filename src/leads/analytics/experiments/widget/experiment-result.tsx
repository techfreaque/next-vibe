"use client";

import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { SectionGroup } from "next-vibe/ui/components/section-group";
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
import { useWidgetTranslation } from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX } from "react";

import { GROWTH_EXPERIMENTS } from "../constants";
import type definition from "../definition";
import type { ExperimentsReportResponseOutput } from "../definition";
import { ExperimentFilterById, ExperimentGateStatus } from "../enum";

type Experiment = ExperimentsReportResponseOutput["experiments"][number];

const GATE_TONE: Record<
  (typeof ExperimentGateStatus)[keyof typeof ExperimentGateStatus],
  StatusPillVariant
> = {
  [ExperimentGateStatus.WINNER]: "success",
  [ExperimentGateStatus.RETIRE]: "danger",
  [ExperimentGateStatus.INSTRUMENTATION_ALERT]: "danger",
  [ExperimentGateStatus.KEEP_RUNNING]: "info",
  [ExperimentGateStatus.UNDERPOWERED]: "warning",
};

type ArmRow = { label: string; control: string; treatment: string };

function ArmComparison({ rows }: { rows: ArmRow[] }): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  return (
    <Table className="table-fixed [overflow-wrap:anywhere]">
      <TableHeader>
        <TableRow>
          <TableHead className="w-2/5 @xl:w-1/2">
            {t("widget.metric")}
          </TableHead>
          <TableHead className="w-[30%] text-right @xl:w-1/4">
            {t("widget.arm.control")}
          </TableHead>
          <TableHead className="w-[30%] text-right @xl:w-1/4">
            {t("widget.arm.treatment")}
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map(({ label, control, treatment }) => (
          <TableRow key={label}>
            <TableHead className="h-auto py-2 text-foreground">
              {label}
            </TableHead>
            <TableCell className="text-right tabular-nums">{control}</TableCell>
            <TableCell className="text-right tabular-nums">
              {treatment}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

export function ExperimentResult({
  entry,
  locale,
}: {
  entry: Experiment;
  locale: string;
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const { comparison, control, treatment, experiment } = entry;
  const { status } = GROWTH_EXPERIMENTS[experiment];
  const isRevenue = comparison.primaryMetric === "netPackRevenue7dUsd";
  const count = new Intl.NumberFormat(locale);
  const percent = new Intl.NumberFormat(locale, {
    style: "percent",
    maximumFractionDigits: 1,
  });
  const decimal = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 });
  const money = new Intl.NumberFormat(locale, {
    style: "currency",
    currency: "USD",
    currencyDisplay: "narrowSymbol",
  });
  const probability = new Intl.NumberFormat(locale, {
    maximumSignificantDigits: 3,
  });

  const nullable = (
    value: number | null,
    format: (n: number) => string,
  ): string => (value === null ? t("widget.unavailable") : format(value));
  const formatScore = (value: number): string =>
    isRevenue ? money.format(value) : percent.format(value);
  const formatLift = isRevenue
    ? (value: number): string => money.format(value)
    : (value: number): string =>
        t("widget.percentagePoints", { value: decimal.format(value * 100) });
  const pair = (label: string, c: number, tr: number): ArmRow => ({
    label,
    control: count.format(c),
    treatment: count.format(tr),
  });
  const interval =
    comparison.ci95Low === null || comparison.ci95High === null
      ? t("widget.noInterval")
      : t("widget.intervalRange", {
          low: formatLift(comparison.ci95Low),
          high: formatLift(comparison.ci95High),
        });

  return (
    <SectionGroup
      title={t(ExperimentFilterById[experiment])}
      subtitle={
        <StatusPill
          status={status}
          variant={status === "active" ? "info" : "muted"}
          label={t(`widget.lifecycle.${status}`)}
        />
      }
      className="min-w-0 [&>div:first-child>div>span:first-child]:shrink [&>div:first-child>div>span:first-child]:[overflow-wrap:anywhere]"
    >
      <Div className="grid gap-4">
        <ArmComparison
          rows={[
            {
              label: t(`widget.primaryMetric.${comparison.primaryMetric}`),
              control: nullable(comparison.controlRate, formatScore),
              treatment: nullable(comparison.treatmentRate, formatScore),
            },
            pair(
              t("widget.sampleSize"),
              comparison.controlDenominator,
              comparison.treatmentDenominator,
            ),
            pair(
              t("widget.colHuman"),
              control.humanExposed,
              treatment.humanExposed,
            ),
            pair(t("widget.colRaw"), control.rawExposed, treatment.rawExposed),
          ]}
        />
        <DetailGrid columns={3}>
          <DetailField
            label={t("widget.gate")}
            value={
              <StatusPill
                className="whitespace-normal"
                status={comparison.gateStatus}
                variant={GATE_TONE[comparison.gateStatus]}
                label={t(comparison.gateStatus)}
              />
            }
          />
          <DetailField
            label={t("widget.liftLabel")}
            value={nullable(comparison.absoluteLift, formatLift)}
          />
          <DetailField label={t("widget.intervalLabel")} value={interval} />
        </DetailGrid>
        <SectionGroup
          title={t("widget.armDetails")}
          collapsible
          defaultOpen={false}
        >
          <Div className="grid gap-3">
            <ArmComparison
              rows={[
                pair(
                  t("widget.colCrossovers"),
                  control.humanCrossovers,
                  treatment.humanCrossovers,
                ),
                pair(
                  t("widget.colClicks"),
                  control.clickedCtaObs,
                  treatment.clickedCtaObs,
                ),
                pair(
                  t("widget.colMature24h"),
                  control.humanMature24h,
                  treatment.humanMature24h,
                ),
                pair(
                  t("widget.colModelUse24h"),
                  control.usedModel24h,
                  treatment.usedModel24h,
                ),
                pair(
                  t("widget.colChat24h"),
                  control.stampedChat24h,
                  treatment.stampedChat24h,
                ),
                pair(
                  t("widget.colMature7d"),
                  control.humanMature7d,
                  treatment.humanMature7d,
                ),
                {
                  label: t("widget.colSignups7d"),
                  control: `${count.format(control.signedUp7d)} / ${count.format(control.signedUpObs)}`,
                  treatment: `${count.format(treatment.signedUp7d)} / ${count.format(treatment.signedUpObs)}`,
                },
                pair(
                  t("widget.colPaidObs"),
                  control.paidObs,
                  treatment.paidObs,
                ),
                {
                  label: t("widget.colPackBuyers"),
                  control: `${count.format(control.packBuyers7d)} / ${count.format(control.packBuyersObs)}`,
                  treatment: `${count.format(treatment.packBuyers7d)} / ${count.format(treatment.packBuyersObs)}`,
                },
                {
                  label: t("widget.colPackNetUsd"),
                  control: money.format(control.packNetRevenueUsd),
                  treatment: money.format(treatment.packNetRevenueUsd),
                },
                pair(
                  t("widget.colPackRefunds"),
                  control.packRefundedObs,
                  treatment.packRefundedObs,
                ),
              ]}
            />
            <DetailField
              label={t("widget.srmLabel")}
              value={
                control.humanExposed + treatment.humanExposed === 0
                  ? t("widget.unavailable")
                  : probability.format(comparison.humanSrmPValue)
              }
            />
          </Div>
        </SectionGroup>
      </Div>
    </SectionGroup>
  );
}

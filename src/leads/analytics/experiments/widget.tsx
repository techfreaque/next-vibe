"use client";

import { Div } from "next-vibe/ui/components/div";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { SectionGroup } from "next-vibe/ui/components/section-group";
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
import {
  useWidgetForm,
  useWidgetOnSubmit,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX } from "react";

import { CompactSelect } from "../widget-parts";
import type definition from "./definition";
import { ExperimentFilter, ExperimentGateStatus } from "./enum";

function formatPct(value: number | null): string {
  if (value === null) {
    return "n/a";
  }
  return `${(value * 100).toFixed(1)}%`;
}

function gatePillVariant(
  status: (typeof ExperimentGateStatus)[keyof typeof ExperimentGateStatus],
): StatusPillVariant {
  switch (status) {
    case ExperimentGateStatus.WINNER:
      return "success";
    case ExperimentGateStatus.RETIRE:
    case ExperimentGateStatus.INSTRUMENTATION_ALERT:
      return "danger";
    case ExperimentGateStatus.KEEP_RUNNING:
      return "info";
    case ExperimentGateStatus.UNDERPOWERED:
      return "warning";
  }
}

export function ExperimentsReportWidget(): JSX.Element {
  const value = useWidgetValue<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const onSubmit = useWidgetOnSubmit();

  const filterControl = (
    <Div className="flex flex-wrap items-center gap-3">
      <CompactSelect
        label={t("get.fields.experiment.label")}
        value={form.watch("experiment") ?? ExperimentFilter.ALL}
        options={[
          { value: ExperimentFilter.ALL, label: t("enums.experiment.all") },
          {
            value: ExperimentFilter.MODEL_STARTER_V1,
            label: t("enums.experiment.modelStarterV1"),
          },
          {
            value: ExperimentFilter.PRICING_GUEST_SIGNUP_V1,
            label: t("enums.experiment.pricingGuestSignupV1"),
          },
        ]}
        onChange={(next) => {
          form.setValue("experiment", next, { shouldDirty: true });
          onSubmit?.();
        }}
      />
    </Div>
  );

  if (!value) {
    return (
      <WidgetShell layout="page">
        <WidgetHeader size="page" title={t("get.title")} />
        {filterControl}
        <LoadingBlock message={t("widget.loading")} />
      </WidgetShell>
    );
  }

  const totalExposures = value.experiments.reduce(
    (sum, item) => sum + item.control.rawExposed + item.treatment.rawExposed,
    0,
  );

  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={t("get.title")}
        subtitle={`${value.startedAtUsed} -> ${value.queriedAt}`}
      />
      {filterControl}

      {totalExposures === 0 ? (
        <Div className="rounded-lg border border-border bg-card p-6 text-sm text-muted-foreground">
          {t("widget.empty", { startedAt: value.startedAtUsed })}
        </Div>
      ) : (
        <>
          <SectionGroup title={t("widget.summaryTitle")}>
            <Div className="flex flex-col gap-4">
              {value.experiments.map((entry) => {
                const { comparison } = entry;
                const arms = [
                  { name: "control", metrics: entry.control },
                  { name: "treatment", metrics: entry.treatment },
                ] as const;
                return (
                  <Div
                    key={entry.experiment}
                    className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4"
                  >
                    <Div className="flex flex-wrap items-center justify-between gap-2">
                      <Span className="font-semibold text-foreground">
                        {entry.experiment}
                      </Span>
                      <Div className="flex flex-wrap items-center gap-2">
                        <StatusPill
                          status={comparison.gateStatus}
                          variant={gatePillVariant(comparison.gateStatus)}
                          label={t(comparison.gateStatus)}
                        />
                        <Span className="text-xs text-muted-foreground">
                          {t("widget.srmLabel", {
                            p: comparison.humanSrmPValue.toFixed(3),
                          })}
                        </Span>
                        <Span className="text-xs text-muted-foreground">
                          {comparison.absoluteLift !== null
                            ? t("widget.liftLabel", {
                                lift: formatPct(comparison.absoluteLift),
                                low: formatPct(comparison.ci95Low),
                                high: formatPct(comparison.ci95High),
                              })
                            : t("widget.noLiftYet")}
                        </Span>
                      </Div>
                    </Div>
                    <Div className="overflow-x-auto">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>{t("widget.colArm")}</TableHead>
                            <TableHead>{t("widget.colRaw")}</TableHead>
                            <TableHead>{t("widget.colHuman")}</TableHead>
                            <TableHead>{t("widget.colCrossovers")}</TableHead>
                            <TableHead>{t("widget.colClicks")}</TableHead>
                            <TableHead>{t("widget.colMature24h")}</TableHead>
                            <TableHead>{t("widget.colModelUse24h")}</TableHead>
                            <TableHead>{t("widget.colChat24h")}</TableHead>
                            <TableHead>{t("widget.colMature7d")}</TableHead>
                            <TableHead>{t("widget.colSignups7d")}</TableHead>
                            <TableHead>{t("widget.colPaidObs")}</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {arms.map(({ name, metrics }) => (
                            <TableRow key={name}>
                              <TableCell className="font-medium">
                                {name}
                              </TableCell>
                              <TableCell className="tabular-nums">
                                {metrics.rawExposed}
                              </TableCell>
                              <TableCell className="tabular-nums">
                                {metrics.humanExposed}
                              </TableCell>
                              <TableCell className="tabular-nums">
                                {metrics.humanCrossovers}
                              </TableCell>
                              <TableCell className="tabular-nums">
                                {metrics.clickedCtaObs}
                              </TableCell>
                              <TableCell className="tabular-nums">
                                {metrics.humanMature24h}
                              </TableCell>
                              <TableCell className="tabular-nums">
                                {metrics.usedModel24h}
                              </TableCell>
                              <TableCell className="tabular-nums">
                                {metrics.stampedChat24h}
                              </TableCell>
                              <TableCell className="tabular-nums">
                                {metrics.humanMature7d}
                              </TableCell>
                              <TableCell className="tabular-nums">
                                {`${metrics.signedUp7d} / ${metrics.signedUpObs}`}
                              </TableCell>
                              <TableCell className="tabular-nums">
                                {metrics.paidObs}
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </Div>
                  </Div>
                );
              })}
            </Div>
          </SectionGroup>

          <SectionGroup title={t("widget.dailyTitle")}>
            <Div className="overflow-x-auto rounded-xl border border-border bg-card">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t("widget.colDay")}</TableHead>
                    <TableHead>{t("widget.colExperiment")}</TableHead>
                    <TableHead>{t("widget.colArm")}</TableHead>
                    <TableHead>{t("widget.colRaw")}</TableHead>
                    <TableHead>{t("widget.colHuman")}</TableHead>
                    <TableHead>{t("widget.colClicks")}</TableHead>
                    <TableHead>{t("widget.colModelUse24h")}</TableHead>
                    <TableHead>{t("widget.colChat24h")}</TableHead>
                    <TableHead>{t("widget.colSignups7d")}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {value.daily.map((row) => (
                    <TableRow
                      key={`${row.day}-${row.experiment}-${row.variant}`}
                    >
                      <TableCell className="tabular-nums">{row.day}</TableCell>
                      <TableCell>{row.experiment}</TableCell>
                      <TableCell>{row.variant}</TableCell>
                      <TableCell className="tabular-nums">
                        {row.rawExposed}
                      </TableCell>
                      <TableCell className="tabular-nums">
                        {row.humanExposed}
                      </TableCell>
                      <TableCell className="tabular-nums">
                        {row.ctaClicks}
                      </TableCell>
                      <TableCell className="tabular-nums">
                        {row.usedModel24h}
                      </TableCell>
                      <TableCell className="tabular-nums">
                        {row.stampedChat24h}
                      </TableCell>
                      <TableCell className="tabular-nums">
                        {row.signedUp}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Div>
          </SectionGroup>
        </>
      )}
    </WidgetShell>
  );
}

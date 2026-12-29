"use client";

import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { Span } from "next-vibe/ui/components/span";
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

import type definition from "../definition";
import type { ExperimentsReportResponseOutput } from "../definition";
import { ExperimentFilterById } from "../enum";
import type { ExperimentsReportTranslationKey } from "../i18n";

type DailyRow = ExperimentsReportResponseOutput["daily"][number];

export function DailyResults({
  rows,
  locale,
}: {
  rows: DailyRow[];
  locale: string;
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const day = new Intl.DateTimeFormat(locale, {
    dateStyle: "medium",
    timeZone: "UTC",
  });
  const count = new Intl.NumberFormat(locale);
  const money = new Intl.NumberFormat(locale, {
    style: "currency",
    currency: "USD",
    currencyDisplay: "narrowSymbol",
  });

  const columns: {
    label: ExperimentsReportTranslationKey;
    value: (row: DailyRow) => string;
  }[] = [
    { label: "widget.colDay", value: (row) => day.format(new Date(row.day)) },
    {
      label: "widget.colExperiment",
      value: (row) => t(ExperimentFilterById[row.experiment]),
    },
    { label: "widget.colArm", value: (row) => t(`widget.arm.${row.variant}`) },
    { label: "widget.colRaw", value: (row) => count.format(row.rawExposed) },
    {
      label: "widget.colHuman",
      value: (row) => count.format(row.humanExposed),
    },
    { label: "widget.colClicks", value: (row) => count.format(row.ctaClicks) },
    {
      label: "widget.colModelUse24h",
      value: (row) => count.format(row.usedModel24h),
    },
    {
      label: "widget.colChat24h",
      value: (row) => count.format(row.stampedChat24h),
    },
    {
      label: "widget.dailySignups",
      value: (row) => count.format(row.signedUp),
    },
    {
      label: "widget.dailyPackBuyers",
      value: (row) => count.format(row.packBuyers),
    },
    {
      label: "widget.colPackNetUsd",
      value: (row) => money.format(row.packNetRevenueUsd),
    },
  ];

  return (
    <SectionGroup title={t("widget.dailyTitle")}>
      {rows.length === 0 ? (
        <EmptyBlock title={t("widget.empty")} />
      ) : (
        <Table>
          <TableHeader className="@max-4xl:sr-only">
            <TableRow>
              {columns.map(({ label }) => (
                <TableHead key={label}>{t(label)}</TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody className="@max-4xl:grid @max-4xl:gap-3">
            {rows.map((row) => (
              <TableRow
                key={`${row.day}-${row.experiment}-${row.variant}`}
                className="@max-4xl:grid @max-4xl:grid-cols-2 @max-4xl:gap-x-3 @max-4xl:border-t @max-4xl:border-b-0 @max-4xl:py-2"
              >
                {columns.map(({ label, value }) => (
                  <TableCell
                    key={label}
                    className="min-w-0 tabular-nums [overflow-wrap:anywhere] @max-4xl:px-0"
                  >
                    <Span
                      aria-hidden
                      className="block text-xs text-muted-foreground @4xl:hidden"
                    >
                      {t(label)}
                    </Span>
                    {value(row)}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </SectionGroup>
  );
}

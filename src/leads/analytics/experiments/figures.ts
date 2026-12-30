import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import {
  coveredDays,
  dateColumn,
  moneyUnit,
  numberColumn,
  textColumn,
} from "next-vibe/dataflow/dashboard/figures";
import type { SenseResult } from "next-vibe/dataflow/views/contracts/schema";

import type { ExperimentsReportResponseOutput } from "./definition";
import { ExperimentFilterById } from "./enum";
import type { ExperimentsReportT } from "./i18n";

export const EXPERIMENT_DAILY_LIMIT = 1000;

type Figures = Pick<
  ExperimentsReportResponseOutput,
  "experimentDaily" | "experimentPrimary"
>;

export function experimentFigures(
  report: ExperimentsReportResponseOutput,
  requested: Set<string>,
  t: ExperimentsReportT,
  to: Date,
  locale: CountryLanguage,
): Figures {
  const range = coveredDays({ from: new Date(report.startedAtUsed), to });
  const percent = new Intl.NumberFormat(stableIntlLocale(locale), {
    style: "percent",
    maximumFractionDigits: 1,
  });
  const usd = new Intl.NumberFormat(stableIntlLocale(locale), {
    style: "currency",
    currency: "USD",
  });
  const primaryValue = (value: number | null, revenue: boolean): string =>
    value === null
      ? t("widget.unavailable")
      : (revenue ? usd : percent).format(value);
  const primary: Extract<SenseResult, { kind: "records" }> = {
    kind: "records",
    range,
    columns: [
      textColumn("experiment", t("widget.colExperiment")),
      textColumn("metric", t("widget.metric")),
      textColumn("control", t("widget.arm.control")),
      textColumn("treatment", t("widget.arm.treatment")),
    ],
    rows: report.experiments.map(({ experiment, comparison }) => ({
      key: experiment,
      cells: {
        experiment: t(ExperimentFilterById[experiment]),
        metric: t(`widget.primaryMetric.${comparison.primaryMetric}`),
        control: primaryValue(
          comparison.controlRate,
          comparison.primaryMetric === "netPackRevenue7dUsd",
        ),
        treatment: primaryValue(
          comparison.treatmentRate,
          comparison.primaryMetric === "netPackRevenue7dUsd",
        ),
      },
    })),
    filteredTotal: report.experiments.length,
    nextCursor: null,
  };
  return {
    experimentPrimary: requested.has("experimentPrimary") ? primary : undefined,
    experimentDaily: requested.has("experimentDaily")
      ? {
          kind: "records",
          range,
          columns: [
            dateColumn("day", t("widget.colDay")),
            textColumn("experiment", t("widget.colExperiment")),
            textColumn("variant", t("widget.colArm")),
            numberColumn("rawExposed", t("widget.colRaw")),
            numberColumn("humanExposed", t("widget.colHuman")),
            numberColumn("ctaClicks", t("widget.colClicks")),
            numberColumn("usedModel24h", t("widget.colModelUse24h")),
            numberColumn("stampedChat24h", t("widget.colChat24h")),
            numberColumn("signedUp", t("widget.dailySignups")),
            numberColumn("packBuyers", t("widget.dailyPackBuyers")),
            numberColumn(
              "packNetRevenueUsd",
              t("widget.colPackNetUsd"),
              moneyUnit("USD"),
            ),
          ],
          rows: report.daily
            .slice(0, EXPERIMENT_DAILY_LIMIT)
            .map(({ day, experiment, variant, ...counts }) => ({
              key: `${day}-${experiment}-${variant}`,
              cells: {
                ...counts,
                day: `${day}T00:00:00.000Z`,
                experiment: t(ExperimentFilterById[experiment]),
                variant: t(`widget.arm.${variant}`),
              },
            })),
          filteredTotal: report.daily.length,
          nextCursor: null,
        }
      : undefined,
  };
}

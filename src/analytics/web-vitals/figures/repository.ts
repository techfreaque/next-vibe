/** Page speed as results every dashboard can show. */

import "server-only";

import { sql } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { analyticsSourceWindow } from "next-vibe/dataflow/dashboard/analytics";
import {
  countFigure,
  coveredDays,
  numberColumn,
  statusColumn,
  textColumn,
  wantsFigure,
} from "next-vibe/dataflow/dashboard/figures";
import { sharedFigures } from "next-vibe/dataflow/dashboard/shared-read";
import type { SenseUnit } from "next-vibe/dataflow/views/contracts/schema";
import type { EndpointLogger } from "next-vibe/logger/types";
import { recordedWindow } from "next-vibe/unified-ui/analytics/window";

import { webVitals } from "../db";
import {
  WebVitalDevice,
  type WebVitalDeviceValue,
  WebVitalMetric,
  WebVitalRating,
} from "../enum";
import { scopedTranslation } from "../i18n";
import { WebVitalsRepository } from "../repository";
import type {
  PageSpeedFiguresRequestOutput,
  PageSpeedFiguresResponseOutput,
} from "./definition";

type Figures = PageSpeedFiguresResponseOutput;

const TIME: SenseUnit = { kind: "duration", scale: "ms" };

export class PageSpeedFiguresRepository {
  /** The same for every viewer, so one read serves all of them. */
  static readonly read = sharedFigures(
    ({
      data,
      logger,
      locale,
    }: {
      data: PageSpeedFiguresRequestOutput;
      logger: EndpointLogger;
      locale: CountryLanguage;
    }) => PageSpeedFiguresRepository.load(data, logger, locale),
  );

  private static async load(
    data: PageSpeedFiguresRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<Figures>> {
    const { t } = scopedTranslation.scopedT(locale);
    const wants = (name: keyof Figures): boolean =>
      wantsFigure(data.figures, name);
    try {
      const range = data.range ?? analyticsSourceWindow(data);
      const compact = wants("phones") || wants("desktop");
      const [first] = compact
        ? await db
            .select({
              at: sql`min(${webVitals.recordedAt})`.mapWith(
                webVitals.recordedAt,
              ),
            })
            .from(webVitals)
        : [];
      const win = recordedWindow(
        { ...range, previousFrom: null, previousTo: null },
        first?.at ?? null,
      );
      const read = await WebVitalsRepository.readRange({
        ...range,
        locale,
        logger,
      });
      if (!read.success) {
        return read;
      }
      const measured = read.data;
      const selected = measured.filter((row) => row.device === data.device);
      const ratio: SenseUnit = { kind: "ratio" };
      const intlLocale = toIntlLocale(locale);
      const cls = new Intl.NumberFormat(intlLocale, {
        minimumFractionDigits: 3,
        maximumFractionDigits: 3,
      });
      const milliseconds = new Intl.NumberFormat(intlLocale, {
        style: "unit",
        unit: "millisecond",
        maximumFractionDigits: 0,
      });
      const seconds = new Intl.NumberFormat(intlLocale, {
        style: "unit",
        unit: "second",
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });
      const table = (device: typeof WebVitalDeviceValue): Figures["phones"] => {
        const pages = Map.groupBy(
          measured.filter((row) => row.device === device),
          (row) => row.pageType,
        );
        return {
          kind: "groups",
          range: coveredDays(win),
          note: t("get.targets"),
          columns: [
            textColumn("page", t("fields.pageType")),
            numberColumn("visible", t("figures.visible"), TIME),
            numberColumn("reaction", t("figures.reaction"), TIME),
            numberColumn("shift", t("figures.shift")),
            numberColumn("samples", t("fields.samples")),
          ],
          rows: [...pages].map(([page, rows]) => {
            const p75 = (
              metric: (typeof rows)[number]["metric"],
            ): number | null =>
              rows.find((row) => row.metric === metric)?.p75 ?? null;
            return {
              key: page,
              cells: {
                page: t(page),
                visible: p75(WebVitalMetric.LCP),
                reaction: p75(WebVitalMetric.INP),
                shift: p75(WebVitalMetric.CLS),
                samples: rows.reduce((sum, row) => sum + row.samples, 0),
              },
            };
          }),
          filteredTotal: pages.size,
          nextCursor: null,
        };
      };
      return success({
        measurements: wants("measurements")
          ? countFigure(
              selected.reduce((sum, row) => sum + row.samples, 0),
              { range },
            )
          : undefined,
        byPageAndMetric: wants("byPageAndMetric")
          ? {
              kind: "records",
              range: coveredDays(range),
              note: t("get.targets"),
              columns: [
                textColumn("page", t("fields.pageType")),
                textColumn("metric", t("fields.metric")),
                textColumn("p75", t("fields.p75")),
                statusColumn("rating", t("fields.rating")),
                numberColumn("good", t("fields.goodShare"), ratio),
                numberColumn("poor", t("fields.poorShare"), ratio),
                numberColumn("samples", t("fields.samples")),
              ],
              rows: selected.map((row) => ({
                key: `${row.pageType}:${row.metric}`,
                tone:
                  row.rating === WebVitalRating.GOOD
                    ? "good"
                    : row.rating === WebVitalRating.POOR
                      ? "critical"
                      : "warning",
                cells: {
                  page: t(row.pageType),
                  metric: t(row.metric),
                  p75:
                    row.metric === WebVitalMetric.CLS
                      ? cls.format(row.p75)
                      : row.p75 >= 1000
                        ? seconds.format(row.p75 / 1000)
                        : milliseconds.format(row.p75),
                  rating: t(row.rating),
                  good: row.goodShare,
                  poor: row.poorShare,
                  samples: row.samples,
                },
              })),
              filteredTotal: selected.length,
              nextCursor: null,
            }
          : undefined,
        phones: wants("phones") ? table(WebVitalDevice.MOBILE) : undefined,
        desktop: wants("desktop") ? table(WebVitalDevice.DESKTOP) : undefined,
      });
    } catch (error) {
      logger.error("Page speed figures failed", parseError(error));
      return fail({
        message: t("errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}

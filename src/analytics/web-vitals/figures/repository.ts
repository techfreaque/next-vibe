/** Page speed as results every dashboard can show. */

import "server-only";

import { sql } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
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
  coveredDays,
  numberColumn,
  textColumn,
  wantsFigure,
} from "next-vibe/dataflow/dashboard/figures";
import { sharedFigures } from "next-vibe/dataflow/dashboard/shared-read";
import type { SenseUnit } from "next-vibe/dataflow/views/contracts/schema";
import type { EndpointLogger } from "next-vibe/logger/types";
import { recordedWindow } from "next-vibe/unified-ui/analytics/window";
import { inWindowSql } from "next-vibe/unified-ui/analytics/window-sql";

import { webVitals } from "../db";
import {
  WebVitalDevice,
  type WebVitalDeviceValue,
  WebVitalMetric,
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
      const [first] = await db
        .select({
          at: sql`min(${webVitals.recordedAt})`.mapWith(webVitals.recordedAt),
        })
        .from(webVitals);
      const win = recordedWindow(
        analyticsSourceWindow(data),
        first?.at ?? null,
      );
      // Both devices in one read: it goes through a million rows.
      const measured = await WebVitalsRepository.byPageType(
        inWindowSql(webVitals.recordedAt, win),
      );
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

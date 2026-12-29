/** The absorbed cost report as results every dashboard can show. */

import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import {
  analyticsSourceWindow,
  comparedFigure,
  linesFigure,
} from "next-vibe/dataflow/dashboard/analytics";
import {
  countFigure,
  coveredDays,
  dateColumn,
  numberColumn,
  textColumn,
  wantsFigure,
} from "next-vibe/dataflow/dashboard/figures";
import { sharedFigures } from "next-vibe/dataflow/dashboard/shared-read";
import { formatUnit } from "next-vibe/dataflow/dashboard/widget/format";
import type { SenseUnit } from "next-vibe/dataflow/views/contracts/schema";
import type { EndpointLogger } from "next-vibe/logger/types";
import { bucketKey } from "next-vibe/unified-ui/analytics/window";

import { scopedTranslation } from "../i18n";
import { AbsorbedCostsRepository } from "../repository";
import type {
  AbsorbedCostFiguresRequestOutput,
  AbsorbedCostFiguresResponseOutput,
} from "./definition";

const DOLLARS: SenseUnit = {
  kind: "money",
  currency: "USD",
  precision: 4,
  scale: "decimal",
};
const WAIVER_LABELS = {
  "nothing-delivered": "widget.waiver.nothingDelivered",
  "provider-refusal": "widget.waiver.providerRefusal",
} as const;
const SHARE: SenseUnit = { kind: "ratio" };

const fraction = (percent: number | null | undefined): number | null =>
  typeof percent === "number" ? percent / 100 : null;

export class AbsorbedCostFiguresRepository {
  /** The same for every viewer, so one read serves all of them. */
  static readonly read = sharedFigures(
    ({
      data,
      logger,
      locale,
    }: {
      data: AbsorbedCostFiguresRequestOutput;
      logger: EndpointLogger;
      locale: CountryLanguage;
    }) => AbsorbedCostFiguresRepository.load(data, logger, locale),
  );

  private static async load(
    data: AbsorbedCostFiguresRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<AbsorbedCostFiguresResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    const win = analyticsSourceWindow(data);
    const range = data.range ?? win;
    const wants = (name: keyof AbsorbedCostFiguresResponseOutput): boolean =>
      wantsFigure(data.figures, name);
    try {
      const before =
        win.previousFrom && win.previousTo
          ? { from: win.previousFrom, to: win.previousTo }
          : null;
      const [current, earlier] = await Promise.all([
        AbsorbedCostsRepository.readShared({ ...range, locale, logger }),
        before && (wants("absorbed") || wants("share"))
          ? AbsorbedCostsRepository.readShared({ ...before, locale, logger })
          : undefined,
      ]);
      if (!current.success) {
        return current;
      }
      if (earlier && !earlier.success) {
        return earlier;
      }
      const { groups, report } = current.data;
      const previous = earlier?.data.report;
      const perBucket = new Map<string, number>();
      for (const { day, absorbedUsd } of groups) {
        const key = bucketKey(new Date(`${day}T00:00:00Z`), win.bucket);
        perBucket.set(key, (perBucket.get(key) ?? 0) + absorbedUsd);
      }
      const provider = textColumn("provider", t("widget.columns.provider"));
      const modelColumn = textColumn("model", t("widget.columns.model"));
      const amount = numberColumn(
        "absorbed",
        t("widget.columns.absorbed"),
        DOLLARS,
      );
      const attempts = numberColumn("attempts", t("widget.columns.attempts"));
      const share = numberColumn("share", t("widget.columns.share"), SHARE);
      return success({
        attempts: wants("attempts")
          ? countFigure(report.totalAttempts, { range })
          : undefined,
        unsettled: wants("unsettled")
          ? countFigure(report.unsettledAttempts, {
              range,
              note: t("widget.unsettledHint"),
            })
          : undefined,
        daily: wants("daily")
          ? {
              kind: "records",
              range: coveredDays(range),
              note: t("widget.scope"),
              columns: [
                dateColumn("day", t("widget.columns.day")),
                provider,
                amount,
                attempts,
                share,
              ],
              rows: report.daily.map((row) => ({
                key: `${row.day}:${row.apiProvider}`,
                cells: {
                  day: row.day,
                  provider: row.providerLabel,
                  absorbed: row.absorbedUsd,
                  attempts: row.attempts,
                  share: fraction(row.sharePct),
                },
              })),
              filteredTotal: report.daily.length,
              nextCursor: null,
            }
          : undefined,
        waived: wants("waived")
          ? {
              kind: "records",
              range: coveredDays(range),
              note: t("widget.waivedTotal", {
                amount: formatUnit(
                  report.waived.reduce((sum, row) => sum + row.absorbedUsd, 0),
                  DOLLARS,
                  locale,
                ),
                charges: report.waived.reduce(
                  (sum, row) => sum + row.charges,
                  0,
                ),
              }),
              columns: [
                textColumn("reason", t("widget.columns.reason")),
                provider,
                modelColumn,
                amount,
                numberColumn("charges", t("widget.columns.charges")),
              ],
              rows: report.waived.map((row) => ({
                key: `${row.reason}:${row.apiProvider}:${row.modelId}`,
                cells: {
                  reason: t(WAIVER_LABELS[row.reason]),
                  provider: row.providerLabel,
                  model: row.modelId,
                  absorbed: row.absorbedUsd,
                  charges: row.charges,
                },
              })),
              filteredTotal: report.waived.length,
              nextCursor: null,
            }
          : undefined,
        absorbed: wants("absorbed")
          ? comparedFigure(
              {
                value: report.totalAbsorbedUsd,
                previous: previous?.totalAbsorbedUsd,
              },
              DOLLARS,
              { range, better: "lower", note: t("description") },
            )
          : undefined,
        share: wants("share")
          ? comparedFigure(
              {
                value: fraction(report.sharePct),
                previous: fraction(previous?.sharePct),
              },
              SHARE,
              { range, better: "lower", note: t("widget.shareHint") },
            )
          : undefined,
        overTime: wants("overTime")
          ? linesFigure(
              win,
              [
                {
                  key: "absorbed",
                  label: t("response.totalAbsorbedUsd"),
                  unit: DOLLARS,
                  values: win.buckets.map((key) => perBucket.get(key) ?? 0),
                },
              ],
              { range },
            )
          : undefined,
        byModel: wants("byModel")
          ? {
              kind: "groups",
              range: coveredDays(range),
              columns: [modelColumn, provider, amount, attempts, share],
              rows: report.models.map((model) => ({
                key: `${model.apiProvider}:${model.modelId}`,
                cells: {
                  model: model.modelId,
                  provider: model.providerLabel,
                  absorbed: model.absorbedUsd,
                  attempts: model.attempts,
                  share: fraction(model.sharePct),
                },
              })),
              filteredTotal: report.models.length,
              nextCursor: null,
            }
          : undefined,
      });
    } catch (error) {
      logger.error("Absorbed cost figures failed", parseError(error));
      return fail({
        message: t("errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}

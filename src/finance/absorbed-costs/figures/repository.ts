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
  coveredDays,
  moneyUnit,
  numberColumn,
  textColumn,
  wantsFigure,
} from "next-vibe/dataflow/dashboard/figures";
import { sharedFigures } from "next-vibe/dataflow/dashboard/shared-read";
import type { SenseUnit } from "next-vibe/dataflow/views/contracts/schema";
import type { EndpointLogger } from "next-vibe/logger/types";
import { bucketKey } from "next-vibe/unified-ui/analytics/window";

import { absorbedCostGroups } from "@/vibe/agent/ai-stream/provider-costs/absorbed";

import { scopedTranslation } from "../i18n";
import { shapeAbsorbedCosts } from "../repository";
import type {
  AbsorbedCostFiguresRequestOutput,
  AbsorbedCostFiguresResponseOutput,
} from "./definition";

const DOLLARS = moneyUnit("USD");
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
    const wants = (name: keyof AbsorbedCostFiguresResponseOutput): boolean =>
      wantsFigure(data.figures, name);
    try {
      const before =
        win.previousFrom && win.previousTo
          ? { from: win.previousFrom, to: win.previousTo }
          : null;
      const [groups, earlier] = await Promise.all([
        absorbedCostGroups({ from: win.from, to: win.to }),
        before ? absorbedCostGroups(before) : null,
      ]);
      const report = shapeAbsorbedCosts(groups, win);
      const previous =
        before && earlier ? shapeAbsorbedCosts(earlier, before) : null;
      const perBucket = new Map<string, number>();
      for (const { day, absorbedUsd } of groups) {
        const key = bucketKey(new Date(`${day}T00:00:00Z`), win.bucket);
        perBucket.set(key, (perBucket.get(key) ?? 0) + absorbedUsd);
      }
      return success({
        absorbed: wants("absorbed")
          ? comparedFigure(
              {
                value: report.totalAbsorbedUsd,
                previous: previous?.totalAbsorbedUsd,
              },
              DOLLARS,
              { range: win, better: "lower", note: t("description") },
            )
          : undefined,
        share: wants("share")
          ? comparedFigure(
              {
                value: fraction(report.sharePct),
                previous: fraction(previous?.sharePct),
              },
              SHARE,
              { range: win, better: "lower", note: t("widget.shareHint") },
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
              { range: win },
            )
          : undefined,
        byModel: wants("byModel")
          ? {
              kind: "groups",
              range: coveredDays(win),
              columns: [
                textColumn("model", t("widget.columns.model")),
                textColumn("provider", t("widget.columns.provider")),
                numberColumn("absorbed", t("widget.columns.absorbed"), DOLLARS),
                numberColumn("attempts", t("widget.columns.attempts")),
                numberColumn("share", t("widget.columns.share"), SHARE),
              ],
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

/** The revenue report as results every dashboard can show. */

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
  analyticsLink,
  analyticsSourceWindow,
  comparedFigure,
  linesFigure,
} from "next-vibe/dataflow/dashboard/analytics";
import { moneyUnit, wantsFigure } from "next-vibe/dataflow/dashboard/figures";
import { sharedFigures } from "next-vibe/dataflow/dashboard/shared-read";
import type { SenseUnit } from "next-vibe/dataflow/views/contracts/schema";
import type { EndpointLogger } from "next-vibe/logger/types";

import { REVENUE_REPORT_ALIAS } from "../revenue/constants";
import { RevenueKind } from "../revenue/enum";
import { scopedTranslation } from "../revenue/i18n";
import { RevenueReportRepository } from "../revenue/repository";
import type {
  RevenueFiguresRequestOutput,
  RevenueFiguresResponseOutput,
} from "./definition";

type Figures = RevenueFiguresResponseOutput;

const COUNT: SenseUnit = { kind: "count" };
const DOLLARS = moneyUnit("USD");

/** Unit of every single number and which direction is good. */
const NUMBERS = {
  grossRevenueUsd: [DOLLARS, "higher"],
  netRevenueUsd: [DOLLARS, "higher"],
  refundsUsd: [DOLLARS, "lower"],
  mrrUsd: [DOLLARS, "higher"],
  payingCustomers: [COUNT, "higher"],
  activeSubscriptions: [COUNT, "higher"],
  newSubscriptions: [COUNT, "higher"],
  churnedSubscriptions: [COUNT, "lower"],
  renewals: [COUNT, "higher"],
  firstPayments: [COUNT, "higher"],
  packPurchases: [COUNT, "higher"],
  disputes: [COUNT, "lower"],
  failedPayments: [COUNT, "lower"],
} as const satisfies Partial<
  Record<keyof Figures, readonly [SenseUnit, "higher" | "lower"]>
>;
type NumberName = keyof typeof NUMBERS;

export class RevenueFiguresRepository {
  /** The same for every viewer, so one read serves all of them. */
  static readonly read = sharedFigures(
    ({
      data,
      logger,
      locale,
    }: {
      data: RevenueFiguresRequestOutput;
      logger: EndpointLogger;
      locale: CountryLanguage;
    }) => RevenueFiguresRepository.load(data, logger, locale),
  );

  private static async load(
    data: RevenueFiguresRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<Figures>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const win = analyticsSourceWindow(data);
      const report = await RevenueReportRepository.build(win, {
        kind: RevenueKind.ALL,
        includeInternal: false,
      });
      const link = analyticsLink(win, data.granularity)(
        REVENUE_REPORT_ALIAS,
        undefined,
        t("get.title"),
      );
      const wants = (name: keyof Figures): boolean =>
        wantsFigure(data.figures, name);
      const number = (name: NumberName): Figures[NumberName] => {
        const [unit, better] = NUMBERS[name];
        return wants(name)
          ? comparedFigure(report.kpis[name], unit, {
              range: win,
              better,
              link,
            })
          : undefined;
      };
      const lines = (
        name: "revenueByKind" | "subscriptionFlow" | "mrrOverTime",
        { series }: typeof report.revenueByKind,
        unit: SenseUnit,
        labels: Record<string, string>,
        note?: string,
      ): Figures[typeof name] =>
        wants(name)
          ? linesFigure(
              win,
              series.flatMap(({ key, values }) =>
                labels[key] ? [{ key, values, unit, label: labels[key] }] : [],
              ),
              { range: win, link, note },
            )
          : undefined;
      return success({
        grossRevenueUsd: number("grossRevenueUsd"),
        netRevenueUsd: number("netRevenueUsd"),
        refundsUsd: number("refundsUsd"),
        mrrUsd: number("mrrUsd"),
        payingCustomers: number("payingCustomers"),
        activeSubscriptions: number("activeSubscriptions"),
        newSubscriptions: number("newSubscriptions"),
        churnedSubscriptions: number("churnedSubscriptions"),
        renewals: number("renewals"),
        firstPayments: number("firstPayments"),
        packPurchases: number("packPurchases"),
        disputes: number("disputes"),
        failedPayments: number("failedPayments"),
        revenueByKind: lines("revenueByKind", report.revenueByKind, DOLLARS, {
          pack: t("widget.series.pack"),
          newSubscription: t("widget.series.newSubscription"),
          renewal: t("widget.series.renewal"),
        }),
        subscriptionFlow: lines(
          "subscriptionFlow",
          report.subscriptionFlow,
          COUNT,
          {
            new: t("widget.series.new"),
            churned: t("widget.series.churned"),
          },
        ),
        mrrOverTime: lines(
          "mrrOverTime",
          report.mrrTrend,
          DOLLARS,
          { mrrUsd: t("widget.kpi.mrrUsd") },
          t("widget.extra.mrrNote"),
        ),
      });
    } catch (error) {
      logger.error("Failed to read the revenue figures", parseError(error));
      return fail({
        message: t("get.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}

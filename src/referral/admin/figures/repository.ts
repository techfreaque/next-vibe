/** The referral overview as results every dashboard can show. */

import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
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
import { formatAnalyticsValue } from "next-vibe/unified-ui/analytics/format";
import type { Kpi } from "next-vibe/unified-ui/analytics/schema";

import { REFERRAL_OVERVIEW_ALIAS } from "../overview/constants";
import overviewDefinition from "../overview/definition";
import { scopedTranslation } from "../overview/i18n";
import { ReferralOverviewRepository } from "../overview/repository";
import type {
  ReferralProgramFiguresRequestOutput,
  ReferralProgramFiguresResponseOutput,
} from "./definition";

type Figures = ReferralProgramFiguresResponseOutput;

const COUNT: SenseUnit = { kind: "count" };
const DOLLARS = moneyUnit("USD");

export class ReferralProgramFiguresRepository {
  /** The same for every viewer, so one read serves all of them. */
  static readonly read = sharedFigures(
    ({
      data,
      logger,
      locale,
    }: {
      data: ReferralProgramFiguresRequestOutput;
      logger: EndpointLogger;
      locale: CountryLanguage;
    }) => ReferralProgramFiguresRepository.load(data, logger, locale),
  );

  private static async load(
    data: ReferralProgramFiguresRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<Figures>> {
    const { t } = scopedTranslation.scopedT(locale);
    const win = analyticsSourceWindow(data);
    const link = analyticsLink(win, data.granularity)(
      REFERRAL_OVERVIEW_ALIAS,
      undefined,
      t("get.title"),
    );
    const answer = await ReferralOverviewRepository.getOverview(
      overviewDefinition.GET.requestSchema.parse(link.data),
      logger,
      t,
    );
    if (!answer.success) {
      return answer;
    }
    const { kpis, trend, payouts } = answer.data;
    const wants = (name: keyof Figures): boolean =>
      wantsFigure(data.figures, name);
    const money = (value: number): string =>
      formatAnalyticsValue(value, {
        format: "currency",
        currency: "USD",
        locale,
      });
    const values = (key: string): number[] =>
      trend.series.find((line) => line.key === key)?.values ?? [];
    const number = (
      name:
        | "clicks"
        | "leads"
        | "signups"
        | "payers"
        | "revenue"
        | "commission"
        | "payoutsPaid",
      kpi: Kpi,
      unit: SenseUnit,
      note?: string,
      better?: "higher",
    ): Figures[typeof name] =>
      wants(name)
        ? comparedFigure(kpi, unit, { range: win, better, note, link })
        : undefined;
    return success({
      clicks: number("clicks", kpis.clicks, COUNT, undefined, "higher"),
      leads: number("leads", kpis.leads, COUNT, undefined, "higher"),
      signups: number("signups", kpis.signups, COUNT, undefined, "higher"),
      payers: number("payers", kpis.payers, COUNT, undefined, "higher"),
      revenue: number("revenue", kpis.revenueUsd, DOLLARS, undefined, "higher"),
      commission: number(
        "commission",
        kpis.commissionUsd,
        DOLLARS,
        t("get.widget.kpi.commissionHint", {
          pending: money(kpis.commissionPendingUsd.value),
          confirmed: money(kpis.commissionConfirmedUsd.value),
        }),
      ),
      payoutsPaid: number("payoutsPaid", kpis.payoutsPaidUsd, DOLLARS),
      // What waits now, whatever period the dashboard shows.
      openPayouts: wants("openPayouts")
        ? comparedFigure({ value: payouts.openUsd }, DOLLARS, {
            note: payouts.openCount
              ? t("get.widget.kpi.queueHint", { count: payouts.openCount })
              : t("get.widget.kpi.queueEmpty"),
            link,
          })
        : undefined,
      conversionsOverTime: wants("conversionsOverTime")
        ? linesFigure(
            win,
            (["signups", "payers"] as const).map((key) => ({
              key,
              label: t(`get.widget.series.${key}`),
              unit: COUNT,
              values: values(key),
            })),
            { range: win, link },
          )
        : undefined,
      moneyOverTime: wants("moneyOverTime")
        ? linesFigure(
            win,
            (["revenue", "commission"] as const).map((key) => ({
              key,
              label: t(`get.widget.series.${key}`),
              unit: DOLLARS,
              values: values(key),
            })),
            { range: win, link, note: t("get.widget.chart.moneySub") },
          )
        : undefined,
    });
  }
}

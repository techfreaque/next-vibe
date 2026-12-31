/** The referral overview as results every dashboard can show. */

import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import {
  analyticsLink,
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
import type {
  SenseLink,
  SenseUnit,
} from "next-vibe/dataflow/views/contracts/schema";
import type { EndpointLogger } from "next-vibe/logger/types";
import { formatAnalyticsValue } from "next-vibe/unified-ui/analytics/format";
import type { Kpi } from "next-vibe/unified-ui/analytics/schema";
import { percentChange } from "next-vibe/unified-ui/analytics/window";

import { LEADS_LIST_ALIAS } from "@/leads/list/constants";

import { queryCodeHeader } from "../../analytics/queries";
import { scopedTranslation as referralTranslation } from "../../i18n";
import { REFERRAL_CODE_REPORT_ALIAS } from "../code/constants";
import { REFERRAL_OVERVIEW_ALIAS } from "../overview/constants";
import overviewDefinition from "../overview/definition";
import { scopedTranslation } from "../overview/i18n";
import { ReferralOverviewRepository } from "../overview/repository";
import type {
  ReferralProgramFiguresRequestOutput,
  ReferralProgramFiguresResponseOutput,
} from "./definition";
import { partnerFigures, wantsProgramFigures } from "./partners";

const PAYOUTS_TOOL = "referral_admin_payouts_GET";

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
    const header = data.code ? await queryCodeHeader(data.code) : undefined;
    if (header === null) {
      return fail({
        message: t("errors.notFound.title"),
        errorType: ErrorResponseTypes.NOT_FOUND,
      });
    }
    const partners = await partnerFigures({
      asked: data.figures,
      filters: {
        codeId: header?.codeId,
        search: data.search,
        ownerUserId: data.ownerUserId,
        activeOnly: data.activeOnly,
      },
      range: win,
      payoutsTool: PAYOUTS_TOOL,
      locale,
    });
    if (!wantsProgramFigures(data.figures)) {
      return success(partners);
    }
    const open = analyticsLink(win, data.granularity);
    const request = open(
      REFERRAL_OVERVIEW_ALIAS,
      {
        ...(data.search ? { search: data.search } : {}),
        ...(data.ownerUserId ? { ownerUserId: data.ownerUserId } : {}),
        ...(data.activeOnly ? { activeOnly: true } : {}),
        sortBy: data.sortBy,
        limit: data.limit,
      },
      t("get.title"),
    );
    const link = data.onOverview || header ? undefined : request;
    const leads: SenseLink | undefined = header
      ? {
          tool: LEADS_LIST_ALIAS,
          data: { acquisitionFilters: { refCode: header.code } },
        }
      : link;
    const answer = await ReferralOverviewRepository.getOverview(
      overviewDefinition.GET.requestSchema.parse(request.data),
      logger,
      t,
      header?.codeId,
    );
    if (!answer.success) {
      return answer;
    }
    const { kpis, trend, payouts, codes, codesTotal } = answer.data;
    const { t: translateState } = referralTranslation.scopedT(locale);
    const payoutQueue: SenseLink = { tool: PAYOUTS_TOOL };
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
        ? comparedFigure(kpi, unit, {
            range: win,
            better,
            note,
            link: name === "clicks" || name === "leads" ? leads : link,
            trend: values(name),
          })
        : undefined;
    return success({
      ...partners,
      conversionFunnel: wants("conversionFunnel")
        ? {
            kind: "funnel",
            range: coveredDays(win),
            note: t("get.widget.kpi.funnelNote"),
            steps: (["clicks", "leads", "signups", "payers"] as const).map(
              (key) => ({
                key,
                label: t(`get.widget.series.${key}`),
                value: kpis[key].value ?? 0,
              }),
            ),
          }
        : undefined,
      clicks: number(
        "clicks",
        kpis.clicks,
        COUNT,
        t("get.widget.kpi.clicksHint"),
        "higher",
      ),
      leads: number(
        "leads",
        kpis.leads,
        COUNT,
        t("get.widget.kpi.leadsHint"),
        "higher",
      ),
      signups: number("signups", kpis.signups, COUNT, undefined, "higher"),
      payers: number(
        "payers",
        kpis.payers,
        COUNT,
        t("get.widget.kpi.payersHint"),
        "higher",
      ),
      revenue: number(
        "revenue",
        kpis.revenueUsd,
        DOLLARS,
        t("get.widget.kpi.revenueHint"),
        "higher",
      ),
      commission: number(
        "commission",
        kpis.commissionUsd,
        DOLLARS,
        t("get.widget.kpi.commissionHint", {
          pending: money(kpis.commissionPendingUsd.value),
          confirmed: money(kpis.commissionConfirmedUsd.value),
        }),
      ),
      payoutsPaid: number(
        "payoutsPaid",
        kpis.payoutsPaidUsd,
        DOLLARS,
        t("get.widget.kpi.payoutsPaidHint"),
      ),
      // What waits now, whatever period the dashboard shows.
      openPayouts: wants("openPayouts")
        ? comparedFigure({ value: payouts.openUsd }, DOLLARS, {
            note: payouts.openCount
              ? t("get.widget.kpi.queueHint", { count: payouts.openCount })
              : t("get.widget.kpi.queueEmpty"),
            link: payoutQueue,
          })
        : undefined,
      trafficOverTime: wants("trafficOverTime")
        ? linesFigure(
            win,
            (["clicks", "leads"] as const).map((key) => ({
              key,
              label: t(`get.widget.series.${key}`),
              unit: COUNT,
              values: values(key),
              // A person who comes back in another bucket counts once.
              total: kpis[key].value,
            })),
            { range: win, link, note: t("get.widget.chart.trafficSub") },
          )
        : undefined,
      codes: wants("codes")
        ? {
            kind: "groups",
            range: coveredDays(win),
            note: t("get.widget.table.subtitle", {
              shown: codes.length,
              total: codesTotal,
            }),
            columns: [
              textColumn("code", t("get.widget.table.dimension")),
              numberColumn("clicks", t("get.widget.table.clicks")),
              numberColumn("signups", t("get.widget.table.signups")),
              numberColumn(
                "signupsChange",
                t("get.widget.table.signupsChange"),
                { kind: "ratio" },
              ),
              numberColumn("payers", t("get.widget.table.payers")),
              numberColumn(
                "revenueUsd",
                t("get.widget.table.revenue"),
                DOLLARS,
              ),
              numberColumn(
                "commissionUsd",
                t("get.widget.table.commission"),
                DOLLARS,
              ),
              numberColumn(
                "ownerQueueUsd",
                t("get.widget.table.ownerQueue"),
                DOLLARS,
              ),
              numberColumn(
                "ownerFreeUsd",
                t("get.widget.table.ownerFree"),
                DOLLARS,
              ),
            ],
            rows: codes.map((row) => ({
              key: row.codeId,
              tone: row.ownerFreeUsd < 0 ? "critical" : undefined,
              cells: {
                code: [
                  row.code,
                  row.ownerFreeUsd < 0
                    ? t("get.widget.table.overCommitted")
                    : null,
                  row.ownerName ?? row.ownerEmail,
                  row.label,
                  row.isActive ? null : t("get.widget.table.inactive"),
                ]
                  .filter(Boolean)
                  .join(" · "),
                clicks: row.clicks,
                signups: row.signups,
                signupsChange:
                  row.signupsPrevious === 0
                    ? null
                    : percentChange(row.signups, row.signupsPrevious),
                payers: row.payers,
                revenueUsd: row.revenueUsd,
                commissionUsd: row.commissionUsd,
                ownerQueueUsd: row.ownerQueueUsd,
                ownerFreeUsd: row.ownerFreeUsd,
              },
              link: open(REFERRAL_CODE_REPORT_ALIAS, { code: row.code }),
            })),
            filteredTotal: codesTotal,
            nextCursor: null,
          }
        : undefined,
      payoutStates: wants("payoutStates")
        ? {
            kind: "groups",
            note: t("get.widget.payouts.subtitle"),
            link: { ...payoutQueue, label: t("get.widget.payouts.open") },
            columns: [
              textColumn("status", t("get.widget.payouts.dimension")),
              numberColumn("count", t("get.widget.payouts.count")),
              numberColumn(
                "amountUsd",
                t("get.widget.payouts.amount"),
                DOLLARS,
              ),
            ],
            rows: payouts.byStatus.map((row) => ({
              key: row.status,
              cells: {
                status: translateState(row.status),
                count: row.count,
                amountUsd: row.amountUsd,
              },
              link: { ...payoutQueue, data: { status: row.status } },
            })),
            filteredTotal: payouts.byStatus.length,
            nextCursor: null,
          }
        : undefined,
      conversionsOverTime: wants("conversionsOverTime")
        ? linesFigure(
            win,
            (["signups", "payers"] as const).map((key) => ({
              key,
              label: t(`get.widget.series.${key}`),
              unit: COUNT,
              values: values(key),
              // A person who comes back in another bucket counts once.
              total: kpis[key].value,
            })),
            { range: win, link, note: t("get.widget.chart.conversionsSub") },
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

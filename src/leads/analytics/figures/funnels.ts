import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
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
import { coveredDays, wantsFigure } from "next-vibe/dataflow/dashboard/figures";
import type {
  SenseLink,
  SenseResult,
  SenseUnit,
} from "next-vibe/dataflow/views/contracts/schema";
import type { EndpointLogger } from "next-vibe/logger/types";
import type { Funnel } from "next-vibe/unified-ui/analytics/schema";

import { LEADS_LIST_ALIAS } from "@/leads/list/constants";

import { FunnelReach, TrafficFilter } from "../enum";
import { type LeadDrillFilters, pickSegmentFilters } from "../filters";
import { FUNNEL_REPORT_ALIAS } from "../funnel/constants";
import funnelDefinition from "../funnel/definition";
import { scopedTranslation } from "../funnel/i18n";
import { FunnelReportRepository } from "../funnel/repository";
import type {
  LeadFiguresRequestOutput,
  LeadFiguresResponseOutput,
} from "./definition";
import {
  FUNNEL_SEGMENT_FIGURES,
  funnelSegmentFigures,
} from "./funnel-segments";

export const FUNNEL_FIGURES = [
  ...FUNNEL_SEGMENT_FIGURES,
  "leadFunnel",
  "signupFunnel",
  "funnelHumanLeads",
  "funnelSignupRate",
  "funnelPayRate",
  "funnelOverallRate",
  "funnelTrend",
  "funnelSignupStarted",
  "funnelConfirmRate",
  "funnelSignupBounced",
  "funnelSignupExpired",
  "funnelCreditWallGuests",
  "funnelCreditWallAccounts",
  "funnelConsentDeclined",
] as const;

type FigureName = (typeof FUNNEL_FIGURES)[number];

const COUNT: SenseUnit = { kind: "count" };
const RATE: SenseUnit = { kind: "ratio" };
const STEP_DRILL: Record<string, LeadDrillFilters> = {
  leads: {},
  humans: { traffic: TrafficFilter.NOT_BOTS },
  firstChats: {
    traffic: TrafficFilter.NOT_BOTS,
    reached: FunnelReach.FIRST_CHAT,
  },
  signups: { traffic: TrafficFilter.NOT_BOTS, reached: FunnelReach.SIGNED_UP },
  emailConfirmed: {
    traffic: TrafficFilter.NOT_BOTS,
    reached: FunnelReach.EMAIL_CONFIRMED,
  },
  payers: { traffic: TrafficFilter.NOT_BOTS, reached: FunnelReach.PAID },
};

function count(steps: Funnel | null, key: string): number | null {
  return steps ? (steps.find((step) => step.key === key)?.value ?? 0) : null;
}

function rate(top: number | null, bottom: number | null): number | null {
  return top === null || bottom === null ? null : bottom > 0 ? top / bottom : 0;
}

export async function funnelFigures(
  data: LeadFiguresRequestOutput,
  logger: EndpointLogger,
  locale: CountryLanguage,
): Promise<ResponseType<Pick<LeadFiguresResponseOutput, FigureName>>> {
  const { t } = scopedTranslation.scopedT(locale);
  const win = analyticsSourceWindow(data);
  const filters = pickSegmentFilters(data);
  const link = analyticsLink(win, data.granularity)(
    FUNNEL_REPORT_ALIAS,
    {
      ...filters,
      ...(data.funnelDimension ? { dimension: data.funnelDimension } : {}),
    },
    t("get.title"),
  );
  const report = await FunnelReportRepository.getReport(
    funnelDefinition.GET.requestSchema.parse(link.data),
    t,
    logger,
  );
  if (!report.success) {
    return report;
  }
  const value = report.data;
  const period = value.window;
  const drillByFilters = (extra: LeadDrillFilters): SenseLink => ({
    tool: LEADS_LIST_ALIAS,
    data: {
      ...filters,
      createdFrom: period.from,
      createdTo: period.to,
      ...extra,
    },
  });
  const drill = (key: string): SenseLink =>
    drillByFilters(STEP_DRILL[key] ?? {});
  const primary = [
    ["humans", t("leadAnalytics.metrics.notBotLeads")],
    ["firstChats", t("leadAnalytics.metrics.firstChats")],
    ["signups", t("leadAnalytics.metrics.signups")],
    ["emailConfirmed", t("leadAnalytics.metrics.emailConfirmed")],
    ["payers", t("leadAnalytics.metrics.payers")],
  ] as const;
  const wants = (name: FigureName): boolean => wantsFigure(data.figures, name);
  const funnel = (
    name: "leadFunnel" | "signupFunnel",
    steps: Funnel,
    labels: readonly (readonly [key: string, label: string])[],
    note: string,
  ): Extract<SenseResult, { kind: "funnel" }> | undefined =>
    wants(name)
      ? {
          kind: "funnel",
          range: coveredDays(win),
          note,
          link,
          steps: labels.map(([key, label]) => ({
            key,
            label,
            value: count(steps, key) ?? 0,
            link: data.funnelInReport
              ? name === "leadFunnel"
                ? drill(key)
                : undefined
              : link,
          })),
        }
      : undefined;
  const format = (n: number | null): string =>
    (n ?? 0).toLocaleString(stableIntlLocale(locale));
  const lead = (key: string): number => count(value.steps, key) ?? 0;
  const signup = (key: string): number => count(value.signupSteps, key) ?? 0;
  const ratio = (
    steps: Funnel | null,
    key: string,
    base: string,
  ): number | null => rate(count(steps, key), count(steps, base));
  const leadComparison = (
    name: FigureName,
    key: string,
    base: string,
    note: string,
    linked = true,
  ): Extract<SenseResult, { kind: "scalar" }> | undefined =>
    wants(name)
      ? comparedFigure(
          {
            value: ratio(value.steps, key, base),
            previous: ratio(value.previousSteps, key, base),
          },
          RATE,
          { range: win, note, link: linked ? drill(key) : undefined },
        )
      : undefined;
  const stepCount = (
    name: FigureName,
    steps: Funnel,
    previous: Funnel | null,
    key: string,
    note?: string,
    better?: "lower",
  ): Extract<SenseResult, { kind: "scalar" }> | undefined =>
    wants(name)
      ? comparedFigure(
          { value: count(steps, key), previous: count(previous, key) },
          COUNT,
          { range: win, note, better },
        )
      : undefined;

  return success({
    ...funnelSegmentFigures(value, wants, t, drillByFilters),
    leadFunnel: funnel(
      "leadFunnel",
      value.steps,
      primary,
      t("widget.funnelSubtitle"),
    ),
    signupFunnel: funnel(
      "signupFunnel",
      value.signupSteps,
      [
        ["started", t("widget.started")],
        ["emailSent", t("widget.emailSent")],
        ["confirmed", t("widget.confirmed")],
      ],
      value.signupTrackedSince && value.signupTrackedSince > period.from
        ? t("widget.signupTrackedHint", { date: value.signupTrackedSince })
        : t("widget.signupSubtitle"),
    ),
    funnelHumanLeads: wants("funnelHumanLeads")
      ? comparedFigure(
          {
            value: lead("humans"),
            previous: count(value.previousSteps, "humans"),
          },
          COUNT,
          {
            range: win,
            note: t("widget.cohortHint", { count: format(lead("leads")) }),
            trend: value.trend.series.find(({ key }) => key === "humans")
              ?.values,
            link: drill("humans"),
          },
        )
      : undefined,
    funnelSignupRate: leadComparison(
      "funnelSignupRate",
      "signups",
      "humans",
      t("widget.ofHumans", {
        count: format(lead("signups")),
        total: format(lead("humans")),
      }),
    ),
    funnelPayRate: leadComparison(
      "funnelPayRate",
      "payers",
      "signups",
      t("widget.ofSignups", {
        count: format(lead("payers")),
        total: format(lead("signups")),
      }),
    ),
    funnelOverallRate: leadComparison(
      "funnelOverallRate",
      "payers",
      "humans",
      t("widget.ofHumans", {
        count: format(lead("payers")),
        total: format(lead("humans")),
      }),
      false,
    ),
    funnelTrend: wants("funnelTrend")
      ? linesFigure(
          { ...win, buckets: value.trend.buckets },
          primary
            .filter(
              ([key]) =>
                key === "humans" || key === "signups" || key === "payers",
            )
            .map(([key, label]) => ({
              key,
              label,
              unit: COUNT,
              values:
                value.trend.series.find((item) => item.key === key)?.values ??
                [],
              // A person who comes back in another bucket counts once.
              total: lead(key),
            })),
          { range: win, note: t("widget.trendSubtitle") },
        )
      : undefined,
    funnelSignupStarted: stepCount(
      "funnelSignupStarted",
      value.signupSteps,
      value.previousSignupSteps,
      "started",
    ),
    funnelConfirmRate: wants("funnelConfirmRate")
      ? comparedFigure(
          {
            value: ratio(value.signupSteps, "confirmed", "started"),
            previous: ratio(value.previousSignupSteps, "confirmed", "started"),
          },
          RATE,
          {
            range: win,
            note: t("widget.ofStarted", {
              count: format(signup("confirmed")),
              total: format(signup("started")),
            }),
          },
        )
      : undefined,
    funnelSignupBounced: stepCount(
      "funnelSignupBounced",
      value.signupSteps,
      value.previousSignupSteps,
      "bounced",
      t("widget.signupLostHint"),
      "lower",
    ),
    funnelSignupExpired: stepCount(
      "funnelSignupExpired",
      value.signupSteps,
      value.previousSignupSteps,
      "expired",
      t("widget.expiredHint", {
        failed: format(signup("sendFailed")),
        reminded: format(signup("reminded")),
      }),
      "lower",
    ),
    funnelCreditWallGuests: stepCount(
      "funnelCreditWallGuests",
      value.wallSteps,
      value.previousWallSteps,
      "creditWallGuests",
      t("widget.creditWallHint"),
      "lower",
    ),
    funnelCreditWallAccounts: stepCount(
      "funnelCreditWallAccounts",
      value.wallSteps,
      value.previousWallSteps,
      "creditWallAccounts",
      t("widget.creditWallHint"),
      "lower",
    ),
    funnelConsentDeclined: stepCount(
      "funnelConsentDeclined",
      value.wallSteps,
      value.previousWallSteps,
      "consentDeclined",
      t("widget.consentDeclinedHint"),
      "lower",
    ),
  });
}

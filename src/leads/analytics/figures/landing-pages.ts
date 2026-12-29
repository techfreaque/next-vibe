/** Which entry pages bring accounts and buyers. */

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
} from "next-vibe/dataflow/dashboard/analytics";
import {
  coveredDays,
  numberColumn,
  textColumn,
  wantsFigure,
} from "next-vibe/dataflow/dashboard/figures";
import type { EndpointLogger } from "next-vibe/logger/types";
import { scopedTranslation as analyticsTranslation } from "next-vibe/unified-ui/analytics/i18n";

import { LANDING_PAGES_REPORT_ALIAS } from "../landing-pages/constants";
import landingPagesDefinition from "../landing-pages/definition";
import { LandingPagesGroupBy } from "../landing-pages/enum";
import { scopedTranslation } from "../landing-pages/i18n";
import { LandingPagesReportRepository } from "../landing-pages/repository";
import type {
  LeadFiguresRequestOutput,
  LeadFiguresResponseOutput,
} from "./definition";

type LandingFigures = Pick<
  LeadFiguresResponseOutput,
  | "landingPages"
  | "landingSignups"
  | "landingPaidSignups"
  | "landingFirstPurchases"
  | "landingCoverage"
>;

export async function landingPageFigures(
  data: LeadFiguresRequestOutput,
  logger: EndpointLogger,
  locale: CountryLanguage,
): Promise<ResponseType<LandingFigures>> {
  const { t } = scopedTranslation.scopedT(locale);
  const win = analyticsSourceWindow(data);
  const link = analyticsLink(win, data.granularity)(
    LANDING_PAGES_REPORT_ALIAS,
    {
      ...(data.groupBy ? { groupBy: data.groupBy } : {}),
      ...(data.limit ? { limit: data.limit } : {}),
    },
    t("get.title"),
  );
  const report = await LandingPagesReportRepository.getReport(
    landingPagesDefinition.GET.requestSchema.parse(link.data),
    t,
    logger,
  );
  if (!report.success) {
    return report;
  }
  const { rows, kpis, groupByUsed, limitUsed } = report.data;
  const { t: analyticsT } = analyticsTranslation.scopedT(locale);
  const wants = (name: keyof LandingFigures): boolean =>
    wantsFigure(data.figures, name);
  const dimension =
    groupByUsed === LandingPagesGroupBy.FIRST_MODEL
      ? t("widget.dimension.firstModel")
      : groupByUsed === LandingPagesGroupBy.SIGNUP_PAGE
        ? t("widget.dimension.signupPage")
        : t("widget.dimension.landingPage");
  const missing =
    groupByUsed === LandingPagesGroupBy.FIRST_MODEL
      ? t("widget.none.firstModel")
      : groupByUsed === LandingPagesGroupBy.SIGNUP_PAGE
        ? t("widget.none.signupPage")
        : t("widget.none.landingPage");
  const total = rows.reduce((count, row) => count + row.signups, 0);
  return success({
    landingSignups: wants("landingSignups")
      ? comparedFigure(
          kpis.signups,
          { kind: "count" },
          { range: win, note: t("widget.signupsHint") },
        )
      : undefined,
    landingPaidSignups: wants("landingPaidSignups")
      ? comparedFigure(
          kpis.paidSignups,
          { kind: "count" },
          { range: win, note: t("widget.paidSignupsHint") },
        )
      : undefined,
    landingFirstPurchases: wants("landingFirstPurchases")
      ? comparedFigure(
          kpis.firstPurchases,
          { kind: "count" },
          { range: win, note: t("widget.firstPurchasesHint") },
        )
      : undefined,
    landingCoverage: wants("landingCoverage")
      ? comparedFigure(
          { value: kpis.coverage },
          { kind: "ratio" },
          {
            range: win,
            note: t(
              groupByUsed === LandingPagesGroupBy.FIRST_MODEL
                ? "widget.coverageModelHint"
                : "widget.coverageHint",
            ),
          },
        )
      : undefined,
    landingPages: wants("landingPages")
      ? {
          kind: "groups",
          range: coveredDays(win),
          note: `${t("widget.tableTitle", { count: limitUsed, dimension })}. ${t("widget.tableSubtitle")}`,
          link: data.onLandingReport ? undefined : link,
          columns: [
            textColumn("page", dimension),
            numberColumn("signups", t("widget.signups")),
            numberColumn("paidSignups", t("widget.paidSignups")),
            numberColumn("payRate", t("widget.payRate"), { kind: "ratio" }),
            numberColumn("firstPurchases", t("widget.firstPurchases")),
            numberColumn("share", analyticsT("analytics.chart.share"), {
              kind: "ratio",
            }),
          ],
          rows: rows.map(({ key, ...cells }) => ({
            key: JSON.stringify(key),
            cells: {
              page: key ?? missing,
              ...cells,
              share: total ? cells.signups / total : 0,
            },
          })),
          filteredTotal: rows.length,
          nextCursor: null,
        }
      : undefined,
  });
}

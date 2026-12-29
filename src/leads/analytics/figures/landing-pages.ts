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
} from "next-vibe/dataflow/dashboard/analytics";
import {
  coveredDays,
  numberColumn,
  textColumn,
} from "next-vibe/dataflow/dashboard/figures";
import type { EndpointLogger } from "next-vibe/logger/types";

import { LANDING_PAGES_REPORT_ALIAS } from "../landing-pages/constants";
import landingPagesDefinition from "../landing-pages/definition";
import { scopedTranslation } from "../landing-pages/i18n";
import { LandingPagesReportRepository } from "../landing-pages/repository";
import type {
  LeadFiguresRequestOutput,
  LeadFiguresResponseOutput,
} from "./definition";

export async function landingPageFigures(
  data: LeadFiguresRequestOutput,
  logger: EndpointLogger,
  locale: CountryLanguage,
): Promise<ResponseType<Pick<LeadFiguresResponseOutput, "landingPages">>> {
  const { t } = scopedTranslation.scopedT(locale);
  const win = analyticsSourceWindow(data);
  const link = analyticsLink(win, data.granularity)(
    LANDING_PAGES_REPORT_ALIAS,
    undefined,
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
  const { rows } = report.data;
  return success({
    landingPages: {
      kind: "groups",
      range: coveredDays(win),
      note: t("widget.tableSubtitle"),
      link,
      columns: [
        textColumn("page", t("widget.dimension.landingPage")),
        numberColumn("signups", t("widget.signups")),
        numberColumn("paidSignups", t("widget.paidSignups")),
        numberColumn("payRate", t("widget.payRate"), { kind: "ratio" }),
        numberColumn("firstPurchases", t("widget.firstPurchases")),
      ],
      rows: rows.map(({ key, ...cells }) => ({
        key: key ?? "none",
        cells: { page: key ?? t("widget.none.landingPage"), ...cells },
      })),
      filteredTotal: rows.length,
      nextCursor: null,
    },
  });
}

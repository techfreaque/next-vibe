/** Leads that arrive in bursts, and free credits spent without an account. */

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
} from "next-vibe/dataflow/dashboard/figures";
import type { SenseUnit } from "next-vibe/dataflow/views/contracts/schema";
import type { EndpointLogger } from "next-vibe/logger/types";

import { ABUSE_REPORT_ALIAS } from "../abuse/constants";
import abuseDefinition from "../abuse/definition";
import { scopedTranslation } from "../abuse/i18n";
import { AbuseReportRepository } from "../abuse/repository";
import type {
  LeadFiguresRequestOutput,
  LeadFiguresResponseOutput,
} from "./definition";

export const ABUSE_FIGURES = [
  "burstLeads",
  "guestCredits",
  "guestSpenders",
  "burstNetworks",
] as const satisfies readonly (keyof LeadFiguresResponseOutput)[];

const COUNT: SenseUnit = { kind: "count" };

export async function abuseFigures(
  data: LeadFiguresRequestOutput,
  logger: EndpointLogger,
  locale: CountryLanguage,
): Promise<
  ResponseType<Pick<LeadFiguresResponseOutput, (typeof ABUSE_FIGURES)[number]>>
> {
  const { t } = scopedTranslation.scopedT(locale);
  const win = analyticsSourceWindow(data);
  const link = analyticsLink(win, data.granularity)(
    ABUSE_REPORT_ALIAS,
    undefined,
    t("get.title"),
  );
  const report = await AbuseReportRepository.getReport(
    abuseDefinition.GET.requestSchema.parse(link.data),
    t,
    logger,
  );
  if (!report.success) {
    return report;
  }
  const { kpis, clusters, minLeadsUsed } = report.data;
  const shared = { range: win, better: "lower", link } as const;
  return success({
    burstLeads: comparedFigure(kpis.flaggedLeads, COUNT, {
      ...shared,
      note: t("widget.flaggedShare", {
        percent: Math.round(kpis.flaggedShare * 100),
      }),
    }),
    guestCredits: comparedFigure(kpis.freeCredits, COUNT, shared),
    guestSpenders: comparedFigure(kpis.burners, COUNT, shared),
    burstNetworks: {
      kind: "groups",
      range: coveredDays(win),
      note: t("widget.thresholdHint", { count: minLeadsUsed }),
      link,
      columns: [
        textColumn("network", t("widget.prefix")),
        numberColumn("leads", t("leadAnalytics.metrics.leads")),
        numberColumn("perHour", t("widget.perHour")),
        numberColumn("signups", t("leadAnalytics.metrics.signups")),
        numberColumn("freeCredits", t("leadAnalytics.metrics.freeCredits")),
        numberColumn("botShare", t("leadAnalytics.metrics.botShare"), {
          kind: "ratio",
        }),
      ],
      rows: clusters.map(
        ({ key, leads, perHour, signups, freeCredits, botShare }) => ({
          key,
          cells: {
            network: key,
            leads,
            perHour,
            signups,
            freeCredits,
            botShare,
          },
        }),
      ),
      filteredTotal: kpis.flaggedClusters.value,
      nextCursor: null,
    },
  });
}

/** The funnel report as results every dashboard can show. */

import "server-only";

import {
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import {
  analyticsLink,
  analyticsSourceWindow,
} from "next-vibe/dataflow/dashboard/analytics";
import { coveredDays, wantsFigure } from "next-vibe/dataflow/dashboard/figures";
import type { SenseResult } from "next-vibe/dataflow/views/contracts/schema";
import type { EndpointLogger } from "next-vibe/logger/types";
import type { Funnel } from "next-vibe/unified-ui/analytics/schema";

import { FUNNEL_REPORT_ALIAS } from "../funnel/constants";
import funnelDefinition from "../funnel/definition";
import type { FunnelReportT } from "../funnel/i18n";
import { FunnelReportRepository } from "../funnel/repository";
import type {
  FunnelFiguresRequestOutput,
  FunnelFiguresResponseOutput,
} from "./definition";

export class FunnelFiguresRepository {
  static async read(
    data: FunnelFiguresRequestOutput,
    t: FunnelReportT,
    logger: EndpointLogger,
  ): Promise<ResponseType<FunnelFiguresResponseOutput>> {
    const win = analyticsSourceWindow(data);
    const link = analyticsLink(win, data.granularity)(
      FUNNEL_REPORT_ALIAS,
      undefined,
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
    const funnel = (
      name: keyof FunnelFiguresResponseOutput,
      steps: Funnel,
      labels: readonly (readonly [key: string, label: string])[],
      note: string,
    ): Extract<SenseResult, { kind: "funnel" }> | undefined =>
      wantsFigure(data.figures, name)
        ? {
            kind: "funnel",
            range: coveredDays(win),
            note,
            link,
            steps: labels.map(([key, label]) => ({
              key,
              label,
              value: steps.find((step) => step.key === key)?.value ?? 0,
              link,
            })),
          }
        : undefined;
    return success({
      leadFunnel: funnel(
        "leadFunnel",
        report.data.steps,
        [
          ["humans", t("leadAnalytics.metrics.notBotLeads")],
          ["firstChats", t("leadAnalytics.metrics.firstChats")],
          ["signups", t("leadAnalytics.metrics.signups")],
          ["emailConfirmed", t("leadAnalytics.metrics.emailConfirmed")],
          ["payers", t("leadAnalytics.metrics.payers")],
        ],
        t("widget.funnelSubtitle"),
      ),
      signupFunnel: funnel(
        "signupFunnel",
        report.data.signupSteps,
        [
          ["started", t("widget.started")],
          ["emailSent", t("widget.emailSent")],
          ["confirmed", t("widget.confirmed")],
        ],
        t("widget.signupSubtitle"),
      ),
    });
  }
}

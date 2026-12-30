import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import {
  countFigure,
  numberColumn,
  textColumn,
} from "next-vibe/dataflow/dashboard/figures";
import {
  type DashboardDefault,
  SenseDashboardRepository,
} from "next-vibe/dataflow/dashboard/repository";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import type { LifecycleT } from "../i18n";
import { LifecycleRepository } from "../repository";
import type definition from "./definition";
import type { LifecycleOverviewGetResponseOutput } from "./definition";
import { scopedTranslation } from "./i18n";

const LIFECYCLE_DASHBOARD: DashboardDefault = {
  dashboard: "lifecycle",
  sources: ["lifecycle"],
  blocks: [
    {
      id: "lifecycleJourneys",
      source: { tool: "lifecycle", figure: "lifecycleJourneys" },
      display: "table",
      width: 12,
    },
  ],
};

export class LifecycleOverviewRepository {
  static async get(
    data: typeof definition.GET.types.RequestOutput,
    t: LifecycleT,
    logger: EndpointLogger,
    user: JwtPrivatePayloadType,
    locale: CountryLanguage,
  ): Promise<ResponseType<LifecycleOverviewGetResponseOutput>> {
    const report = await LifecycleRepository.overview(logger, t);
    if (!report.success) {
      return report;
    }
    const { journeys } = report.data;
    const { t: overviewT } = scopedTranslation.scopedT(locale);
    if (data.figures?.length) {
      const requested = new Set(data.figures);
      const descriptors = [
        ["steps", overviewT("steps")],
        ["completed", t("enums.enrollmentStatus.completed")],
        ["exited", t("enums.enrollmentStatus.exited")],
        ["converted", t("enums.exitReason.goalMet")],
        ["unsubscribed", t("enums.exitReason.unsubscribed")],
        ["sent", overviewT("sent")],
        ["attributedPaid", overviewT("paid")],
      ] as const;
      const active = journeys.reduce((sum, item) => sum + item.active, 0);
      const sent24h = journeys.reduce((sum, item) => sum + item.sent24h, 0);
      const enrolled = journeys.reduce((sum, item) => sum + item.enrolled, 0);
      return success({
        ...report.data,
        lifecycleActive: requested.has("lifecycleActive")
          ? countFigure(active, { note: overviewT("activeHelp") })
          : undefined,
        lifecycleSent24h: requested.has("lifecycleSent24h")
          ? countFigure(sent24h)
          : undefined,
        lifecycleJourneys: requested.has("lifecycleJourneys")
          ? {
              kind: "records",
              note: overviewT("activeHelp"),
              columns: [
                textColumn("journey", overviewT("journeys")),
                numberColumn("enrolled", overviewT("enrolled")),
                numberColumn("active", t("enums.enrollmentStatus.active")),
                numberColumn("sent24h", overviewT("sent24h")),
              ],
              rows: journeys.map((journey) => ({
                key: journey.journey,
                cells: {
                  journey: t(journey.journey),
                  enrolled: journey.enrolled,
                  active: journey.active,
                  sent24h: journey.sent24h,
                },
                detail: {
                  label: t(journey.journey),
                  columns: descriptors.map(([key, label]) =>
                    numberColumn(key, label),
                  ),
                  rows: [
                    {
                      key: journey.journey,
                      cells: Object.fromEntries(
                        descriptors.map(([key]) => [key, journey[key]]),
                      ),
                    },
                  ],
                },
              })),
              footer: { enrolled, active, sent24h },
              filteredTotal: journeys.length,
              nextCursor: null,
            }
          : undefined,
      });
    }
    const dashboard = await SenseDashboardRepository.open({
      shipped: LIFECYCLE_DASHBOARD,
      title: t("overview.get.title"),
      actor: { user, locale },
      companyId: null,
      canShare: true,
      period: data.period,
      editing: data.editing,
      logger,
    });
    return dashboard.success
      ? success({ ...report.data, ...dashboard.data })
      : dashboard;
  }
}

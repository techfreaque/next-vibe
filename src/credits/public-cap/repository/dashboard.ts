import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { SenseDashboardRepository } from "next-vibe/dataflow/dashboard/repository";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import type {
  PublicCapGetRequestOutput,
  PublicCapGetResponseOutput,
} from "../definition";
import { publicCapFigures } from "../figures";
import { FUNNEL_STATS_DAYS } from "../funnel/constants";
import type { PublicCapT } from "../i18n";
import { publicCapDashboard } from "../layout";
import { PublicCapRepository } from "../repository";

/**
 * The admin screen of the limit. Apart from PublicCapRepository, which the
 * handler of every route loads: dashboards bring in every tool definition.
 */
export class PublicCapDashboardRepository {
  static async open(
    data: PublicCapGetRequestOutput,
    user: JwtPrivatePayloadType,
    logger: EndpointLogger,
    locale: CountryLanguage,
    t: PublicCapT,
  ): Promise<ResponseType<PublicCapGetResponseOutput>> {
    const now = new Date();
    const defaultRange = {
      from: new Date(now.getTime() - FUNNEL_STATS_DAYS * 86_400_000),
      to: now,
    };
    const sourceRead = Boolean(data.figures?.length);
    const cap = await PublicCapRepository.getStatus(
      logger,
      t,
      now,
      sourceRead ? data.range : undefined,
    );
    if (!cap.success) {
      return cap;
    }
    if (sourceRead) {
      return success({
        ...cap.data,
        ...publicCapFigures(
          cap.data,
          locale,
          data.figures,
          data.range ?? defaultRange,
        ),
      });
    }
    const dashboard = await SenseDashboardRepository.open({
      actor: { user, locale },
      shipped: publicCapDashboard,
      title: t("get.container.title"),
      companyId: null,
      canShare: true,
      range: data.range,
      defaultRange,
      period: data.period,
      editing: data.editing,
      actions: [
        {
          tool: "credits_public-cap_POST",
          label: t("get.changeCap"),
          data: {
            capAmount: cap.data.capAmount,
            perLeadCap: cap.data.perLeadCap,
            perIpCap: cap.data.perIpCap,
          },
        },
      ],
      logger,
    });
    return dashboard.success
      ? success({ ...cap.data, ...dashboard.data })
      : dashboard;
  }
}

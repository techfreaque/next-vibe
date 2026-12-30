import "server-only";

import type { CountryLanguage } from "../../../core/i18n/core/config";
import {
  type ResponseType,
  success,
} from "../../../core/route/response.schema";
import { SenseDashboardRepository } from "../../../dataflow/dashboard/repository";
import type { JwtPrivatePayloadType } from "../../../identity/auth/types";
import type { EndpointLogger } from "../../../logger/types";
import { PulseHealthRepository } from "../repository";
import type {
  PulseStatusDashboardRequest,
  PulseStatusDashboardResponse,
} from "./definition";
import { scopedTranslation } from "./i18n";
import { pulseStatusDashboard } from "./layout";

export async function openPulseDashboard(
  data: PulseStatusDashboardRequest,
  user: JwtPrivatePayloadType,
  locale: CountryLanguage,
  logger: EndpointLogger,
): Promise<ResponseType<PulseStatusDashboardResponse>> {
  const report = await PulseHealthRepository.getHealthStatus(locale, logger);
  if (!report.success) {
    return report;
  }
  const dashboard = await SenseDashboardRepository.open({
    actor: { user, locale },
    shipped: pulseStatusDashboard,
    title: scopedTranslation.scopedT(locale).t("get.title"),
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

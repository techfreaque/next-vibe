import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { readErrorActivityCounts } from "next-vibe/logger/error-monitor/statistics";
import type { EndpointLogger } from "next-vibe/logger/types";

import type { scopedTranslation } from "../i18n";
import type {
  OpsErrorDashboardRequest,
  OpsErrorDashboardResponse,
} from "./definition";
import { opsErrorDashboard } from "./layout";
import type { OpsErrorCounts } from "./schema";

export async function readOpsErrorCounts(
  logger: EndpointLogger,
  t: ReturnType<typeof scopedTranslation.scopedT>["t"],
): Promise<ResponseType<OpsErrorCounts>> {
  try {
    return success(await readErrorActivityCounts());
  } catch (error) {
    logger.error("Could not count unresolved log groups", {
      error: parseError(error),
    });
  }
  return fail({
    message: t("error"),
    errorType: ErrorResponseTypes.INTERNAL_ERROR,
  });
}

export async function openOpsErrorDashboard(
  data: OpsErrorDashboardRequest,
  user: JwtPrivatePayloadType,
  locale: CountryLanguage,
  logger: EndpointLogger,
  t: ReturnType<typeof scopedTranslation.scopedT>["t"],
): Promise<ResponseType<OpsErrorDashboardResponse>> {
  const report = await readOpsErrorCounts(logger, t);
  if (!report.success) {
    return report;
  }
  const { SenseDashboardRepository } =
    await import("next-vibe/dataflow/dashboard/repository");
  const opened = await SenseDashboardRepository.open({
    shipped: opsErrorDashboard,
    title: t("errors"),
    actor: { user, locale },
    companyId: null,
    canShare: true,
    period: data.period,
    editing: data.editing,
    logger,
  });
  return opened.success ? success({ ...report.data, ...opened.data }) : opened;
}

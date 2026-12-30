import "server-only";

import {
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { wantsFigure } from "next-vibe/dataflow/dashboard/figures";
import { SenseDashboardRepository } from "next-vibe/dataflow/dashboard/repository";
import type { SenseActor } from "next-vibe/dataflow/engine/executor";
import type { EndpointLogger } from "next-vibe/logger/types";

import { getProviderUsageWithPacing } from "../../ai-stream/providers/native-agent/quota/repository";
import type { AiProvidersT } from "../i18n";
import type { UsageRequest, UsageResponse } from "./definition";
import { policyFigure, quotaFigure } from "./figures";
import { providerUsageDashboard } from "./layout";

export async function getProviderUsage(
  data: UsageRequest,
  signal: AbortSignal,
): Promise<ResponseType<UsageResponse>> {
  const result = await getProviderUsageWithPacing(
    data,
    signal,
    undefined,
    "live",
  );
  return result.success ? success(result.data.usage) : result;
}

export async function openProviderUsage(
  data: UsageRequest,
  actor: SenseActor,
  logger: EndpointLogger,
  t: AiProvidersT,
  signal: AbortSignal,
): Promise<ResponseType<UsageResponse>> {
  const report = await getProviderUsage(
    { refresh: data.figures?.length || data.editing ? false : data.refresh },
    signal,
  );
  if (!report.success) {
    return report;
  }
  const { providers, recommend, recommendOwnerInteractive } = report.data;
  const { locale } = actor;
  if (data.figures?.length) {
    return success({
      ...report.data,
      recommendations: wantsFigure(data.figures, "recommendations")
        ? {
            kind: "status",
            items: [
              {
                key: "autonomous",
                label: t("usage.recommend"),
                detail: recommend ? t(recommend) : t("usage.unavailable"),
                state: recommend ? "ok" : "warning",
              },
              {
                key: "owner",
                label: t("usage.recommendOwner"),
                detail: recommendOwnerInteractive
                  ? t(recommendOwnerInteractive)
                  : t("usage.unavailable"),
                state: recommendOwnerInteractive ? "ok" : "unknown",
              },
            ],
          }
        : undefined,
      weeklyQuotas: wantsFigure(data.figures, "weeklyQuotas")
        ? quotaFigure(providers, "weekly", locale, t)
        : undefined,
      fiveHourQuotas: wantsFigure(data.figures, "fiveHourQuotas")
        ? quotaFigure(providers, "fiveHour", locale, t)
        : undefined,
      policies: wantsFigure(data.figures, "policies")
        ? policyFigure(providers, locale, t)
        : undefined,
    });
  }
  const dashboard = await SenseDashboardRepository.open({
    shipped: providerUsageDashboard,
    title: t("usage.title"),
    actor,
    companyId: null,
    canShare: false,
    editing: data.editing,
    logger,
  });
  return dashboard.success
    ? success({ ...report.data, ...dashboard.data })
    : dashboard;
}

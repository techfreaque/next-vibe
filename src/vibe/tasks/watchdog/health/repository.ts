import "server-only";

import {
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { comparedFigure } from "next-vibe/dataflow/dashboard/analytics";
import { countFigure, wantsFigure } from "next-vibe/dataflow/dashboard/figures";
import { SenseDashboardRepository } from "next-vibe/dataflow/dashboard/repository";
import type { SenseActor } from "next-vibe/dataflow/engine/executor";
import type { EndpointLogger } from "next-vibe/logger/types";

import type { WatchdogT } from "../i18n";
import { TaskWatchdogRepository } from "../repository";
import type {
  TaskHealthGetRequest,
  TaskHealthGetResponseOutput,
} from "./definition";
import { watchdogDashboard } from "./layout";

export async function openWatchdogDashboard(
  data: TaskHealthGetRequest,
  actor: SenseActor,
  logger: EndpointLogger,
  t: WatchdogT,
): Promise<ResponseType<TaskHealthGetResponseOutput>> {
  const snapshot = await TaskWatchdogRepository.health(actor.locale, t, logger);
  if (!snapshot.success) {
    return snapshot;
  }
  if (data.figures?.length) {
    const { running, incidents, failures, daySpent, dayCap } = snapshot.data;
    const wants = (key: string): boolean => wantsFigure(data.figures, key);
    return success({
      ...snapshot.data,
      runningCount: wants("runningCount")
        ? countFigure(running.length)
        : undefined,
      incidentCount: wants("incidentCount")
        ? countFigure(incidents.length)
        : undefined,
      recentFailureCount: wants("recentFailureCount")
        ? countFigure(failures.length)
        : undefined,
      creditsToday: wants("creditsToday")
        ? comparedFigure({ value: daySpent }, { kind: "credits" })
        : undefined,
      creditsCap: wants("creditsCap")
        ? comparedFigure({ value: dayCap }, { kind: "credits" })
        : undefined,
    });
  }
  const dashboard = await SenseDashboardRepository.open({
    shipped: watchdogDashboard,
    title: t("health.get.title"),
    actor,
    companyId: null,
    canShare: true,
    period: data.period,
    editing: data.editing,
    logger,
  });
  return dashboard.success
    ? success({ ...snapshot.data, ...dashboard.data })
    : dashboard;
}

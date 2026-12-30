import "server-only";

import { and, count, eq } from "drizzle-orm";
import {
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import type { SenseActor } from "next-vibe/dataflow/engine/executor";
import type { EndpointLogger } from "next-vibe/logger/types";

import { getUnhealthyConnectionCount } from "../../remote-connection/health-summary";
import { getFailingTaskCount } from "../../tasks/cron/health-summary";
import { errorLogs } from "../error-monitor/db";
import type {
  OperationsSummaryRequest,
  OperationsSummaryResponse,
} from "./definition";
import { operationsDashboard } from "./layout";
import { type OperationsSummary, summarizeOperations } from "./summary";

/** Unresolved error classes, warnings excluded. */
export async function countOpenErrors(): Promise<number> {
  const [result] = await db
    .select({ total: count() })
    .from(errorLogs)
    .where(and(eq(errorLogs.resolved, false), eq(errorLogs.level, "error")));
  return result?.total ?? 0;
}

function availableCount(result: PromiseSettledResult<number>): number | null {
  return result.status === "fulfilled" ? result.value : null;
}

export async function getOperationsSummary(): Promise<
  ResponseType<{ summary: OperationsSummary }>
> {
  const day = new Date().toISOString().slice(0, 10);
  const [errors, tasks, connections] = await Promise.allSettled([
    countOpenErrors(),
    getFailingTaskCount(),
    getUnhealthyConnectionCount(),
  ]);
  return success({
    summary: summarizeOperations(day, {
      errors: availableCount(errors),
      tasks: availableCount(tasks),
      connections: availableCount(connections),
    }),
  });
}

export async function openOperationsDashboard(
  data: OperationsSummaryRequest,
  actor: SenseActor,
  logger: EndpointLogger,
  title: string,
): Promise<ResponseType<OperationsSummaryResponse>> {
  const { SenseDashboardRepository } =
    await import("next-vibe/dataflow/dashboard/repository");
  const [report, dashboard] = await Promise.all([
    getOperationsSummary(),
    SenseDashboardRepository.open({
      shipped: operationsDashboard,
      title,
      actor,
      companyId: null,
      canShare: true,
      period: data.period,
      editing: data.editing,
      logger,
    }),
  ]);
  if (!report.success) {
    return report;
  }
  return dashboard.success
    ? success({ ...report.data, ...dashboard.data })
    : dashboard;
}

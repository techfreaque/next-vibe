/**
 * Pulse Execution History Repository
 */

import "server-only";

import { and, avg, count, desc, eq, gte, lt, lte, sql } from "drizzle-orm";

import type { CountryLanguage } from "../../../core/i18n/core/config";
import type { ResponseType } from "../../../core/route/response.schema";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "../../../core/route/response.schema";
import { parseError } from "../../../core/utils/parse-error";
import { db } from "../../../database";
import { comparedFigure } from "../../../dataflow/dashboard/analytics";
import { countFigure, wantsFigure } from "../../../dataflow/dashboard/figures";
import { SenseDashboardRepository } from "../../../dataflow/dashboard/repository";
import type { SenseActor } from "../../../dataflow/engine/executor";
import type { EndpointLogger } from "../../../logger/types";
import { PulseExecutionStatus, PulseExecutionStatusDB } from "../../enum";
import { pulseExecutions } from "../db";
import { loadPulseTaskNames } from "../i18n-utils";
import type {
  PulseHistoryRequestOutput,
  PulseHistoryResponseOutput,
} from "./definition";
import type { PulseHistoryT } from "./i18n";
import { pulseHistoryDashboard } from "./layout";

export class PulseHistoryRepository {
  static async open(
    data: PulseHistoryRequestOutput,
    actor: SenseActor,
    logger: EndpointLogger,
    t: PulseHistoryT,
  ): Promise<ResponseType<PulseHistoryResponseOutput>> {
    const report = await this.getHistory(data, logger, t, actor.locale);
    if (!report.success || data.figures?.length) {
      return report;
    }
    const dashboard = await SenseDashboardRepository.open({
      shipped: pulseHistoryDashboard,
      title: t("get.title"),
      actor,
      companyId: null,
      canShare: true,
      period: data.period,
      sourceParams: data.status ? { status: data.status } : undefined,
      defaultSourceParams: {
        historyDates: true,
        ...(data.startDate ? { startDate: data.startDate.toISOString() } : {}),
        ...(data.endDate ? { endDate: data.endDate.toISOString() } : {}),
      },
      editing: data.editing,
      logger,
    });
    return dashboard.success
      ? success({ ...report.data, ...dashboard.data })
      : dashboard;
  }

  static async getHistory(
    data: PulseHistoryRequestOutput,
    logger: EndpointLogger,
    t: PulseHistoryT,
    locale: CountryLanguage,
  ): Promise<ResponseType<PulseHistoryResponseOutput>> {
    try {
      const limit = data?.limit && data.limit > 0 ? data.limit : 50;
      const offset = data?.offset ?? 0;

      const conditions = [];

      if (data?.status) {
        const matchedStatus = PulseExecutionStatusDB.find(
          (s) => s === data.status,
        );
        conditions.push(
          matchedStatus
            ? eq(pulseExecutions.status, matchedStatus)
            : sql`FALSE`,
        );
      }
      const range =
        data.figures?.length && !data.historyDates ? data.range : undefined;
      if (range) {
        conditions.push(gte(pulseExecutions.startedAt, range.from));
        conditions.push(lt(pulseExecutions.startedAt, range.to));
      } else if (data.startDate) {
        conditions.push(
          gte(pulseExecutions.startedAt, new Date(data.startDate)),
        );
      }
      if (!range && data.endDate) {
        conditions.push(lte(pulseExecutions.startedAt, new Date(data.endDate)));
      }

      const where = conditions.length > 0 ? and(...conditions) : undefined;

      const [statsResult] = await db
        .select({
          totalExecutions: count(),
          successfulExecutions: count(
            sql`CASE WHEN ${pulseExecutions.status} = ${PulseExecutionStatus.SUCCESS} THEN 1 END`,
          ),
          failedExecutions: count(
            sql`CASE WHEN ${pulseExecutions.status} = ${PulseExecutionStatus.FAILURE} THEN 1 END`,
          ),
          averageDuration: avg(pulseExecutions.durationMs),
        })
        .from(pulseExecutions)
        .where(where);

      const successRate =
        statsResult && statsResult.totalExecutions > 0
          ? Math.round(
              (statsResult.successfulExecutions / statsResult.totalExecutions) *
                100,
            )
          : 0;

      const summary = {
        totalExecutions: statsResult?.totalExecutions ?? 0,
        successfulExecutions: statsResult?.successfulExecutions ?? 0,
        failedExecutions: statsResult?.failedExecutions ?? 0,
        averageDuration: statsResult?.averageDuration
          ? Math.round(Number(statsResult.averageDuration))
          : null,
        successRate,
      };
      const totalCount = summary.totalExecutions;
      const hasMore = totalCount > offset + limit;
      if (data.figures?.length) {
        const wants = (key: string): boolean => wantsFigure(data.figures, key);
        return success({
          summary,
          totalCount,
          hasMore,
          executions: [],
          historyTotal: wants("historyTotal")
            ? countFigure(totalCount, { range })
            : undefined,
          historySuccessful: wants("historySuccessful")
            ? countFigure(summary.successfulExecutions, { range })
            : undefined,
          historyFailed: wants("historyFailed")
            ? countFigure(summary.failedExecutions, { range, better: "lower" })
            : undefined,
          historySuccessRate: wants("historySuccessRate")
            ? comparedFigure(
                { value: successRate / 100 },
                { kind: "ratio" },
                { range },
              )
            : undefined,
          historyAverageDuration: wants("historyAverageDuration")
            ? comparedFigure(
                { value: summary.averageDuration },
                { kind: "duration", scale: "ms" },
                { range, better: "lower" },
              )
            : undefined,
        });
      }
      const rows = await db
        .select()
        .from(pulseExecutions)
        .where(where)
        .orderBy(desc(pulseExecutions.startedAt))
        .limit(limit)
        .offset(offset);
      const names = await loadPulseTaskNames(
        rows.flatMap((row) => [
          ...row.tasksDue,
          ...row.tasksExecuted,
          ...row.tasksSucceeded,
          ...row.tasksFailed,
          ...row.tasksSkipped,
        ]),
        locale,
        t("widget.taskNameUnavailable"),
      );
      const nameOf = (reference: string): string =>
        names.get(reference) ?? reference;

      const executions: PulseHistoryResponseOutput["executions"] = rows.map(
        (r) => ({
          id: r.id,
          pulseId: r.pulseId,
          status: r.status,
          healthStatus: r.healthStatus,
          startedAt: r.startedAt.toISOString(),
          completedAt: r.completedAt?.toISOString() ?? null,
          durationMs: r.durationMs,
          totalTasksDiscovered: r.totalTasksDiscovered,
          tasksDue: r.tasksDue.map(nameOf),
          tasksExecuted: r.tasksExecuted.map(nameOf),
          tasksSucceeded: r.tasksSucceeded.map(nameOf),
          tasksFailed: r.tasksFailed.map(nameOf),
          tasksSkipped: r.tasksSkipped.map(nameOf),
          totalExecutionTimeMs: r.totalExecutionTimeMs,
          environment: r.environment,
          triggeredBy: r.triggeredBy,
          createdAt: r.createdAt.toISOString(),
        }),
      );

      logger.debug(`Fetched ${executions.length} pulse executions`);

      return success({
        executions,
        totalCount,
        hasMore,
        summary,
      });
    } catch (error) {
      logger.error("Failed to fetch pulse history", parseError(error));
      return fail({
        message: t("errors.fetchCronTaskHistory"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}

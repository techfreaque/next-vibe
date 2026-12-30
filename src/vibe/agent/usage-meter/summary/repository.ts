import "server-only";

import { and, desc, eq, gte, lt, sql } from "drizzle-orm";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import {
  context,
  numberColumn,
  textColumn,
  wantsFigure,
} from "next-vibe/dataflow/dashboard/figures";
import { SenseDashboardRepository } from "next-vibe/dataflow/dashboard/repository";
import type { SenseActor } from "next-vibe/dataflow/engine/executor";
import type { SenseUnit } from "next-vibe/dataflow/views/contracts/schema";
import type { EndpointLogger } from "next-vibe/logger/types";

import { agentUsageLedger } from "../db";
import { isOwnerMetered } from "../policy";
import type { SourceUsageRequest, SourceUsageResponse } from "./definition";
import type { SourceSummaryT } from "./i18n";
import type { SourceUsageSummary } from "./schema";

const SOURCE_USAGE_ALIAS = "agent-source-usage";
const usd: SenseUnit = {
  kind: "money",
  currency: "USD",
  precision: 6,
  scale: "decimal",
};

function costsBySource(
  sources: SourceUsageSummary[],
  range: { from: Date; to: Date },
  t: SourceSummaryT,
): NonNullable<SourceUsageResponse["costsBySource"]> {
  return {
    kind: "records",
    columns: [
      textColumn("source", t("title")),
      numberColumn("runs", t("runs")),
      numberColumn("listValueUsd", t("listValue"), usd),
      numberColumn("reportedUsd", t("reported"), usd),
      numberColumn("estimatedUsd", t("estimated"), usd),
      numberColumn("remoteWalletUsd", t("remoteCost"), usd),
      numberColumn("missingCashCosts", t("missingCash")),
      numberColumn("missingListValues", t("missingValue")),
    ],
    rows: sources.map(({ source, ...values }) => {
      const [kind, ...identity] = source.split(":");
      const label =
        kind === "api-key"
          ? t("apiKey")
          : kind === "subscription"
            ? t("subscription")
            : kind === "remote-wallet"
              ? t("remoteSource")
              : t("unavailable");
      return {
        key: source,
        cells: { ...values, source: `${identity.join(":")} · ${label}` },
      };
    }),
    filteredTotal: sources.length,
    nextCursor: null,
    ...context({ range, note: sources.length === 0 ? t("empty") : undefined }),
  };
}

export class AgentUsageSummaryRepository {
  static async get(params: {
    data: SourceUsageRequest;
    actor: SenseActor;
    inboundRemoteLoad: boolean;
    logger: EndpointLogger;
    t: SourceSummaryT;
  }): Promise<ResponseType<SourceUsageResponse>> {
    const { data, actor, inboundRemoteLoad, logger, t } = params;
    const { user } = actor;
    if (
      user.isPublic ||
      !isOwnerMetered(user, inboundRemoteLoad ? "inbound-remote" : "local")
    ) {
      return fail({
        message: t("forbidden"),
        errorType: ErrorResponseTypes.FORBIDDEN,
      });
    }
    const to = data.range?.to ?? new Date();
    const from = data.range?.from ?? new Date(to.getTime() - 7 * 86_400_000);
    try {
      const sources = await db
        .select({
          source: agentUsageLedger.source,
          runs: sql<number>`count(distinct ${agentUsageLedger.runId})::int`,
          reportedUsd: sql<
            number | null
          >`sum(${agentUsageLedger.reportedCostUsd}) filter (where ${agentUsageLedger.remoteCredits} is null)`,
          estimatedUsd: sql<
            number | null
          >`sum(${agentUsageLedger.estimatedCostUsd})`,
          remoteWalletUsd: sql<
            number | null
          >`sum(${agentUsageLedger.reportedCostUsd}) filter (where ${agentUsageLedger.remoteCredits} is not null)`,
          listValueUsd: sql<
            number | null
          >`sum(${agentUsageLedger.listValueUsd})`,
          missingCashCosts: sql<number>`count(*) filter (where ${agentUsageLedger.reportedCostUsd} is null and ${agentUsageLedger.estimatedCostUsd} is null)::int`,
          missingListValues: sql<number>`count(*) filter (where ${agentUsageLedger.listValueUsd} is null)::int`,
        })
        .from(agentUsageLedger)
        .where(
          and(
            eq(agentUsageLedger.actorId, user.id),
            gte(agentUsageLedger.createdAt, from),
            lt(agentUsageLedger.createdAt, to),
          ),
        )
        .groupBy(agentUsageLedger.source)
        .orderBy(
          desc(sql`max(${agentUsageLedger.createdAt})`),
          agentUsageLedger.source,
        );
      if (data.figures?.length) {
        return success({
          sources,
          costsBySource: wantsFigure(data.figures, "costsBySource")
            ? costsBySource(sources, { from, to }, t)
            : undefined,
        });
      }
      const dashboard = await SenseDashboardRepository.open({
        shipped: {
          dashboard: SOURCE_USAGE_ALIAS,
          sources: [SOURCE_USAGE_ALIAS],
          blocks: [
            {
              id: "costsBySource",
              source: { tool: SOURCE_USAGE_ALIAS, figure: "costsBySource" },
              display: "table",
              width: 12,
            },
          ],
        },
        title: t("title"),
        actor,
        companyId: null,
        canShare: false,
        period: data.period,
        range: data.range,
        defaultRange: { from, to },
        editing: data.editing,
        actions: [{ tool: "usage-policy-get", label: t("settings") }],
        logger,
      });
      return dashboard.success
        ? success({ sources, ...dashboard.data })
        : dashboard;
    } catch (error) {
      logger.error(
        "[AgentUsage] Could not load owner source summary",
        parseError(error),
      );
      return fail({
        message: t("failed"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}

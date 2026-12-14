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
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import { agentUsageLedger } from "../db";
import { isOwnerMetered } from "../policy";
import type { SourceSummaryT } from "./i18n";
import type { SourceUsageSummary } from "./schema";

export class AgentUsageSummaryRepository {
  static async get(params: {
    user: JwtPayloadType;
    inboundRemoteLoad: boolean;
    logger: EndpointLogger;
    t: SourceSummaryT;
  }): Promise<ResponseType<{ sources: SourceUsageSummary[] }>> {
    const { user, inboundRemoteLoad, logger, t } = params;
    if (
      user.isPublic ||
      !isOwnerMetered(user, inboundRemoteLoad ? "inbound-remote" : "local")
    ) {
      return fail({
        message: t("forbidden"),
        errorType: ErrorResponseTypes.FORBIDDEN,
      });
    }
    const to = new Date();
    const from = new Date(to.getTime() - 7 * 24 * 60 * 60 * 1000);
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
      return success({ sources });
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

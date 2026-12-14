import "server-only";

import { and, eq, gte, lt, sql } from "drizzle-orm";
import { db } from "next-vibe/database";

import { chatMessages } from "../chat/db";
import { ChatMessageRole } from "../chat/enum";
import { agentUsageLedger } from "./db";
import { usageSourceKey } from "./measurement";
import type { UsageMeterEntry, UsageMeterMetadata } from "./schema";

export class AgentUsageMeterRepository {
  static record(params: {
    runId: string;
    chargeKey: string;
    actorId: string;
    threadId: string | null;
    messageId: string | null;
    feature: string;
    modelId: string | null;
    measurement: Omit<UsageMeterEntry, "id">;
  }): Promise<{
    inserted: boolean;
    metadata: UsageMeterMetadata;
  }> {
    const { measurement, ...identity } = params;
    const { cashCost, listValue } = measurement;
    const entry: UsageMeterEntry = { ...measurement, id: crypto.randomUUID() };
    return db.transaction(async (tx) => {
      const [inserted] = await tx
        .insert(agentUsageLedger)
        .values({
          ...identity,
          id: entry.id,
          entry,
          source: usageSourceKey(entry.source),
          reportedCostUsd:
            cashCost.basis === "reported" ||
            cashCost.basis === "subscription" ||
            cashCost.basis === "remote-wallet"
              ? cashCost.usd
              : cashCost.basis === "mixed"
                ? cashCost.reportedUsd
                : null,
          estimatedCostUsd:
            cashCost.basis === "estimated"
              ? cashCost.usd
              : cashCost.basis === "mixed"
                ? cashCost.estimatedUsd
                : null,
          remoteCredits:
            cashCost.basis === "remote-wallet" ? cashCost.credits : null,
          listValueUsd:
            listValue.basis === "unavailable" ? null : listValue.usd,
        })
        .onConflictDoNothing({
          target: [agentUsageLedger.runId, agentUsageLedger.chargeKey],
        })
        .returning({ id: agentUsageLedger.id });
      const charge = and(
        eq(agentUsageLedger.runId, identity.runId),
        eq(agentUsageLedger.chargeKey, identity.chargeKey),
      );
      const [existing] = inserted
        ? []
        : await tx
            .select({
              entry: agentUsageLedger.entry,
              messageId: agentUsageLedger.messageId,
            })
            .from(agentUsageLedger)
            .where(charge);
      const recorded = existing?.entry ?? entry;
      const patch = { [recorded.id]: recorded };
      const messageId = existing?.messageId ?? identity.messageId;
      if (!messageId || !identity.threadId) {
        return { inserted: Boolean(inserted), metadata: patch };
      }
      const [message] = await tx
        .update(chatMessages)
        .set({
          metadata: sql`jsonb_set(coalesce(${chatMessages.metadata}, '{}'::jsonb), '{usageMeter}', (CASE WHEN jsonb_typeof(${chatMessages.metadata}->'usageMeter') = 'object' THEN ${chatMessages.metadata}->'usageMeter' ELSE '{}'::jsonb END) || ${JSON.stringify(patch)}::jsonb)`,
        })
        .where(
          and(
            eq(chatMessages.id, messageId),
            eq(chatMessages.threadId, identity.threadId),
            eq(chatMessages.role, ChatMessageRole.ASSISTANT),
          ),
        )
        .returning({ metadata: chatMessages.metadata });
      if (!inserted && message && !existing?.messageId) {
        await tx
          .update(agentUsageLedger)
          .set({ messageId, updatedAt: new Date() })
          .where(charge);
      }
      return {
        inserted: Boolean(inserted),
        metadata: message?.metadata?.usageMeter ?? patch,
      };
    });
  }

  static async spendInWindow(params: {
    source: string;
    from: Date;
    to: Date;
    actorId?: string;
  }): Promise<{
    reportedUsd: number;
    estimatedUsd: number;
    listValueUsd: number;
    measurementsWithoutValue: number;
    runs: number;
  }> {
    const [stats] = await db
      .select({
        reportedUsd:
          sql<number>`coalesce(sum(${agentUsageLedger.reportedCostUsd}), 0)`.mapWith(
            Number,
          ),
        estimatedUsd:
          sql<number>`coalesce(sum(${agentUsageLedger.estimatedCostUsd}), 0)`.mapWith(
            Number,
          ),
        listValueUsd:
          sql<number>`coalesce(sum(${agentUsageLedger.listValueUsd}), 0)`.mapWith(
            Number,
          ),
        measurementsWithoutValue:
          sql<number>`count(*) filter (where ${agentUsageLedger.listValueUsd} is null)`.mapWith(
            Number,
          ),
        runs: sql<number>`count(distinct ${agentUsageLedger.runId})`.mapWith(
          Number,
        ),
      })
      .from(agentUsageLedger)
      .where(
        and(
          eq(agentUsageLedger.source, params.source),
          gte(agentUsageLedger.createdAt, params.from),
          lt(agentUsageLedger.createdAt, params.to),
          params.actorId
            ? eq(agentUsageLedger.actorId, params.actorId)
            : undefined,
        ),
      );
    return (
      stats ?? {
        reportedUsd: 0,
        estimatedUsd: 0,
        listValueUsd: 0,
        measurementsWithoutValue: 0,
        runs: 0,
      }
    );
  }
}

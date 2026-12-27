import "server-only";

import { sql } from "drizzle-orm";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { chatThreads } from "../../chat/db";
import type { PinnedRule } from "../_shared/pinned-rules";
import { type CarriedRule, cortexRuleRecords } from "./db";

export function toCarriedRules(rules: readonly PinnedRule[]): CarriedRule[] {
  return rules.map((rule) => ({
    id: rule.id,
    hash: rule.hash,
    version: rule.updatedAt.toISOString(),
    chars: rule.chars,
    totalLines: rule.totalLines,
    notLoadedFromLine: rule.notLoadedFromLine,
    leftOut: rule.shown === "",
    cutByTotal: rule.cutByTotal,
  }));
}

/**
 * Keeps which rules the requests of one turn carry. Call it with what went into
 * the prompt, never with what should have. The request does not wait for it.
 * A chat that never carried a rule gets no row.
 */
export function carriedRulesRecorder({
  userId,
  threadId,
  logger,
}: {
  userId: string;
  threadId: string;
  logger: EndpointLogger;
}): (rules: readonly PinnedRule[]) => Promise<string | null> {
  let last: string | null = null;
  const insert = async (
    previous: Promise<string | null>,
    carried: string,
  ): Promise<string | null> => {
    await previous;
    try {
      const result = await db.execute<{ id: string }>(sql`
        WITH latest AS (
          SELECT id, rules FROM ${cortexRuleRecords}
          WHERE thread_id = ${threadId}::uuid AND user_id = ${userId}::uuid
          ORDER BY created_at DESC LIMIT 1
        ), inserted AS (
        INSERT INTO ${cortexRuleRecords} (user_id, thread_id, rules)
        SELECT ${userId}::uuid, ${chatThreads.id}, ${carried}::jsonb
        FROM ${chatThreads}
        WHERE ${chatThreads.id} = ${threadId}::uuid
          AND ${carried}::jsonb IS DISTINCT FROM COALESCE((
            SELECT rules FROM latest), '[]'::jsonb)
        RETURNING id
        )
        SELECT id FROM inserted
        UNION ALL
        SELECT id FROM latest WHERE rules = ${carried}::jsonb
      `);
      return result.rows[0]?.id ?? null;
    } catch (error) {
      last = null;
      logger.error("Failed to record the rules a request carried", {
        threadId,
        error: parseError(error),
      });
      return null;
    }
  };
  let queue: Promise<string | null> = Promise.resolve(null);
  return (rules) => {
    const carried = JSON.stringify(toCarriedRules(rules));
    if (carried === last) {
      return queue;
    }
    last = carried;
    queue = insert(queue, carried);
    return queue;
  };
}

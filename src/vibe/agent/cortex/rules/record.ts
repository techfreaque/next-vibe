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
}): (rules: readonly PinnedRule[]) => void {
  let last: string | null = null;
  const insert = async (previous: Promise<void>, carried: string): Promise<void> => {
    await previous;
    try {
      await db.execute(sql`
        INSERT INTO ${cortexRuleRecords} (user_id, thread_id, rules)
        SELECT ${userId}::uuid, ${chatThreads.id}, ${carried}::jsonb
        FROM ${chatThreads}
        WHERE ${chatThreads.id} = ${threadId}::uuid
          AND ${carried}::jsonb IS DISTINCT FROM COALESCE((
            SELECT r.rules FROM cortex_rule_records AS r
            WHERE r.thread_id = ${threadId}::uuid AND r.user_id = ${userId}::uuid
            ORDER BY r.created_at DESC LIMIT 1), '[]'::jsonb)`);
    } catch (error) {
      last = null;
      logger.error("Failed to record the rules a request carried", {
        threadId,
        error: parseError(error),
      });
    }
  };
  let queue: Promise<void> = Promise.resolve();
  return (rules) => {
    const carried = JSON.stringify(toCarriedRules(rules));
    if (carried === last) {
      return;
    }
    last = carried;
    queue = insert(queue, carried);
  };
}

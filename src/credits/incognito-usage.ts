import "server-only";

import { sql } from "drizzle-orm";
import { db } from "next-vibe/database";
import { leads, userLeadLinks } from "next-vibe/identity/lead/db";

import { creditTransactions, creditWallets } from "./db";
import { CreditTransactionType } from "./enum";
import type { IncognitoUsage } from "./incognito-usage.schema";
import {
  peerGuestPoolWalletLeadIdsSql,
  userPoolLeadIdsSql,
} from "./pool-members";
import { CreditUsageChannel } from "./usage-channel";
import { notSignupCarryover } from "./usage-filter";

type UsageRow = {
  kind: "total" | "thread" | "model";
  key: string | null;
  messages: number;
  threads: number;
  last_used_at: string | null;
};

/** Billing metadata for the account and directly linked devices. A pooled
 * wallet may fund a different device, so the recorded spender wins. */
export async function readIncognitoUsage(
  userId: string,
  since?: Date,
): Promise<IncognitoUsage> {
  const { rows } = await db.execute<UsageRow>(sql`
    WITH linked_leads(id) AS MATERIALIZED (
      SELECT lead_id FROM ${userLeadLinks} WHERE user_id = ${userId}
      UNION
      SELECT id FROM ${leads} WHERE converted_user_id = ${userId}
    ), pool_leads(id) AS (
      ${userPoolLeadIdsSql(userId)}
      UNION
      SELECT lead_id FROM (${peerGuestPoolWalletLeadIdsSql(sql`SELECT id FROM linked_leads`)}) guest_pool
    ), pool_wallets(id) AS MATERIALIZED (
      /* As arrays: the planner takes the pool for thousands of leads and
         would read the whole ledger instead of using the wallet index. */
      SELECT id FROM ${creditWallets} WHERE user_id = ${userId}
      UNION
      SELECT id FROM ${creditWallets} WHERE lead_id = ANY(ARRAY(SELECT id FROM pool_leads))
    ), turns AS MATERIALIZED (
      SELECT message_id, max(model_id) AS model_id,
        max(nullif(metadata->>'threadId', '')) AS thread_id,
        max(created_at) AS used_at
      FROM ${creditTransactions}
      WHERE wallet_id = ANY(ARRAY(SELECT id FROM pool_wallets))
        AND type = ${CreditTransactionType.USAGE}
        AND amount < 0
        AND message_id IS NOT NULL AND model_id IS NOT NULL AND feature IS NULL
        AND ${notSignupCarryover}
        ${since ? sql`AND created_at >= ${since}` : sql``}
        AND (
          (nullif(metadata->>'threadId', '') IS NOT NULL
            AND coalesce(metadata->>'requestType', 'chat-turn') IN ('chat-turn', 'headless-turn', 'cron-turn'))
          OR (metadata->>'channel' = ${CreditUsageChannel.INCOGNITO}
            AND coalesce(metadata->>'requestType', 'chat-turn') = 'chat-turn')
        )
        AND (
          wallet_id IN (SELECT id FROM ${creditWallets} WHERE user_id = ${userId})
          OR CASE
            WHEN metadata->>'publicCapUserId' IS NOT NULL THEN metadata->>'publicCapUserId' = ${userId}::text
            WHEN metadata->>'actorLeadId' IS NOT NULL THEN metadata->>'actorLeadId' IN (SELECT id::text FROM linked_leads)
            ELSE wallet_id IN (SELECT id FROM ${creditWallets} WHERE lead_id IN (SELECT id FROM linked_leads))
          END
        )
      GROUP BY message_id
    ), thread_sizes AS (
      SELECT count(*)::int AS messages FROM turns
      WHERE thread_id IS NOT NULL GROUP BY thread_id
    )
    SELECT 'total' AS kind, null::text AS key, count(*)::int AS messages,
      count(DISTINCT thread_id)::int AS threads, (max(used_at) AT TIME ZONE 'UTC')::text AS last_used_at
    FROM turns
    UNION ALL
    SELECT 'thread', null, messages, count(*)::int, null FROM thread_sizes GROUP BY messages
    UNION ALL
    SELECT 'model', model_id, count(*)::int, 0, null FROM turns GROUP BY model_id
    ORDER BY kind, messages DESC, key
  `);
  const total = rows.find((row) => row.kind === "total");
  const threadSizes = rows
    .filter((row) => row.kind === "thread")
    .map(({ messages, threads }) => ({ messages, threads }));
  const messagesWithThread = threadSizes.reduce(
    (sum, { messages, threads }) => sum + messages * threads,
    0,
  );
  const messages = total?.messages ?? 0;
  const threads = total?.threads ?? 0;
  return {
    threads,
    messages,
    messagesWithoutThread: messages - messagesWithThread,
    messagesPerThread: threads ? messagesWithThread / threads : null,
    threadSizes,
    models: rows.flatMap((row) =>
      row.kind === "model" && row.key !== null
        ? [{ modelId: row.key, messages: row.messages }]
        : [],
    ),
    lastUsedAt: total?.last_used_at ? new Date(total.last_used_at) : null,
  };
}

import "server-only";

import { type SQL, sql } from "drizzle-orm";
import { chatMessages, chatThreads } from "next-vibe/agent/chat/db";
import { ChatMessageRole } from "next-vibe/agent/chat/enum";
import {
  type CreateKind,
  isCreateKind,
} from "next-vibe/agent/media/media-studio/create-kinds";
import { studioGenerations } from "next-vibe/agent/media/media-studio/db";
import { getPreferredName } from "next-vibe/core/core-utils/path";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { EXECUTE_TOOL_ALIAS } from "next-vibe/execute-tool/constants";
import { leads, userLeadLinks } from "next-vibe/identity/lead/db";
import type { EndpointLogger } from "next-vibe/logger/types";

import { creditTransactions, creditWallets } from "@/credits/db";
import { CreditTransactionType } from "@/credits/enum";
import {
  peerGuestPoolWalletLeadIdsSql,
  userPoolLeadIdsSql,
} from "@/credits/pool-members";
import { notSignupCarryover } from "@/credits/usage-filter";
import { v1MediaJobs } from "@/v1/db";

import { ledgerMediaKind, mediaFeatureIds } from "./kind";
import type { CustomerMedia } from "./schema";

type MediaRow = CustomerMedia["rows"][number];

type JobRow = {
  kind: string;
  source: "studio" | "api" | "chat";
  model: string | null;
  jobs: number;
  failures: number;
  after: number;
  failures_after: number;
};

type LedgerRow = {
  model_id: string | null;
  feature: string | null;
  credits: number;
  after: number;
};

export async function loadCustomerMedia(
  userId: string,
  logger: EndpointLogger,
  options: { until?: Date; cancelledAt?: Date | null } = {},
): Promise<CustomerMedia | undefined> {
  const { until = new Date(), cancelledAt = null } = options;
  const end = until.toISOString();
  const cutoff = cancelledAt?.toISOString() ?? null;
  try {
    const range = (
      column:
        | typeof studioGenerations.createdAt
        | typeof v1MediaJobs.createdAt
        | typeof chatMessages.createdAt,
    ): SQL => sql`${column} < ${end}::timestamp`;
    const toolCall = sql`${chatMessages.metadata}->'toolCall'`;
    const toolName = sql`trim(${toolCall}->>'toolName')`;
    const tool = sql`CASE WHEN ${toolName} = ${EXECUTE_TOOL_ALIAS}
      THEN trim(${toolCall}->'args'->>'toolName') ELSE ${toolName} END`;
    const allowedTools = sql.join(
      [...mediaFeatureIds, EXECUTE_TOOL_ALIAS].map((id) => sql`${id}`),
      sql`, `,
    );
    // Project job metadata only. Wallet rows supply every credit amount,
    // including media billed without a retained job record.
    const [jobs, ledger] = await Promise.all([
      db.execute<JobRow>(sql`
        WITH jobs AS (
          SELECT kind, 'studio' AS source, model, status, created_at
          FROM ${studioGenerations}
          WHERE user_id = ${userId} AND ${range(studioGenerations.createdAt)}
          UNION ALL
          SELECT kind, 'api', model, status, created_at
          FROM ${v1MediaJobs}
          WHERE user_id = ${userId} AND ${range(v1MediaJobs.createdAt)}
          UNION ALL
          SELECT ${tool}, 'chat', NULL, ${toolCall}->>'status', ${chatMessages.createdAt}
          FROM ${chatThreads}
          JOIN ${chatMessages} ON ${chatMessages.threadId} = ${chatThreads.id}
          WHERE ${chatThreads.userId} = ${userId} AND ${range(chatMessages.createdAt)}
            AND ${chatMessages.role} = ${ChatMessageRole.TOOL} AND ${toolName} IN (${allowedTools})
        )
        SELECT kind, source, model, count(*)::int AS jobs,
          count(*) FILTER (WHERE status = 'failed')::int AS failures,
          count(*) FILTER (WHERE created_at > ${cutoff}::timestamp)::int AS after,
          count(*) FILTER (WHERE status = 'failed' AND created_at > ${cutoff}::timestamp)::int AS failures_after
        FROM jobs
        WHERE kind IS NOT NULL
        GROUP BY kind, source, model
      `),
      db.execute<LedgerRow>(sql`
        WITH linked_leads(id) AS MATERIALIZED (
          SELECT lead_id FROM ${userLeadLinks} WHERE user_id = ${userId}
          UNION SELECT id FROM ${leads} WHERE converted_user_id = ${userId}
        ), pool_leads(id) AS (
          ${userPoolLeadIdsSql(userId)}
          UNION SELECT lead_id FROM (${peerGuestPoolWalletLeadIdsSql(sql`SELECT id FROM linked_leads`)}) guest_pool
        ), wallets AS MATERIALIZED (
          /* As an array: the planner takes the pool for thousands of leads and
             would read the whole ledger instead of using the wallet index. */
          SELECT id, lead_id, user_id FROM ${creditWallets}
          WHERE user_id = ${userId} OR lead_id = ANY(ARRAY(SELECT id FROM pool_leads))
        )
        SELECT model_id, feature, sum(-amount)::float8 AS credits,
          coalesce(sum(-amount) FILTER (WHERE ${creditTransactions.createdAt} > ${cutoff}::timestamp), 0)::float8 AS after
        FROM ${creditTransactions}
        INNER JOIN wallets ON wallets.id = wallet_id
        WHERE type = ${CreditTransactionType.USAGE} AND amount < 0
          AND ${notSignupCarryover}
          AND ${creditTransactions.createdAt} < ${end}::timestamp
          AND (wallets.user_id IS NOT NULL OR CASE
            WHEN metadata->>'publicCapUserId' IS NOT NULL THEN metadata->>'publicCapUserId' = ${userId}::text
            WHEN metadata->>'actorLeadId' IS NOT NULL THEN metadata->>'actorLeadId' IN (SELECT id::text FROM linked_leads)
            ELSE wallets.lead_id IN (SELECT id FROM linked_leads)
          END)
        GROUP BY model_id, feature
      `),
    ]);

    const rows = new Map<CreateKind, MediaRow>();
    const later = new Map<CreateKind, MediaRow>();
    function rowFor(
      group: Map<CreateKind, MediaRow>,
      kind: CreateKind,
    ): MediaRow {
      const row = group.get(kind) ?? {
        kind,
        jobs: 0,
        failures: 0,
        credits: 0,
        models: [],
      };
      group.set(kind, row);
      return row;
    }
    for (const job of jobs.rows) {
      const kind =
        job.source === "chat"
          ? ledgerMediaKind(getPreferredName(job.kind), null)
          : isCreateKind(job.kind)
            ? job.kind
            : undefined;
      if (!kind) {
        continue;
      }
      const row = rowFor(rows, kind);
      row.jobs += job.jobs;
      row.failures += job.failures;
      if (job.model) {
        row.models.push(job.model);
      }
      if (job.after) {
        const after = rowFor(later, kind);
        after.jobs += job.after;
        after.failures += job.failures_after;
        if (job.model) {
          after.models.push(job.model);
        }
      }
    }
    let totalCredits = 0;
    let creditsAfter = 0;
    for (const debit of ledger.rows) {
      totalCredits += debit.credits;
      creditsAfter += debit.after;
      const kind = ledgerMediaKind(debit.feature, debit.model_id);
      if (!kind) {
        continue;
      }
      const row = rowFor(rows, kind);
      row.credits += debit.credits;
      if (debit.model_id) {
        row.models.push(debit.model_id);
      }
      if (debit.after) {
        const after = rowFor(later, kind);
        after.credits += debit.after;
        if (debit.model_id) {
          after.models.push(debit.model_id);
        }
      }
    }
    return {
      rows: [...rows.values()],
      totalCredits,
      afterCancellation: later.size
        ? { rows: [...later.values()], totalCredits: creditsAfter }
        : undefined,
    };
  } catch (error) {
    logger.error("Customer mail media usage query failed", {
      userId,
      error: parseError(error),
    });
    return undefined;
  }
}

import "server-only";

import { sql } from "drizzle-orm";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { leads } from "next-vibe/identity/lead/db";
import type { EndpointLogger } from "next-vibe/logger/types";
import { z } from "zod";

import { isBuyer } from "../../anti-farming/quota";
import { creditTransactions } from "../../db";
import { CreditTransactionType } from "../../enum";
import { notSignupCarryover } from "../../usage-filter";
import type { FreePoolFacts } from "./report";

const DAY_MS = 86_400_000;

const rowsSchema = z.array(
  z.object({
    kind: z.enum(["total", "model", "country", "source", "network"]),
    label: z.string().nullable(),
    rank: z.coerce.number(),
    today: z.coerce.number(),
    yesterday: z.coerce.number(),
    consumers: z.coerce.number(),
    yesterday_consumers: z.coerce.number(),
    signups: z.coerce.number(),
    yesterday_signups: z.coerce.number(),
    yesterday_buyers: z.coerce.number(),
  }),
);

/** What people without a plan used. Buyers only as yesterday's sum. */
export async function loadFreeTierMailBreakdown(
  start: Date,
  now: Date,
  logger: EndpointLogger,
): Promise<FreePoolFacts["usage"]> {
  const priorStart = new Date(start.getTime() - DAY_MS).toISOString();
  const priorEnd = new Date(now.getTime() - DAY_MS).toISOString();
  const todayStart = start.toISOString();
  const todayEnd = now.toISOString();
  try {
    const { rows } = await db.execute(sql`
      WITH debits AS (
        SELECT
          created_at >= ${todayStart}::timestamp AS current_day,
          metadata ->> 'publicCapUserId' AS account_id,
          metadata ->> 'actorLeadId' AS lead_id,
          metadata ->> 'publicCapPoolKey' AS pool_key,
          metadata ->> 'clusterPrefix' AS cluster_prefix,
          model_id,
          (metadata ->> 'freeCreditsUsed')::numeric AS credits
        FROM ${creditTransactions}
        WHERE type = ${CreditTransactionType.USAGE}
          AND created_at >= ${priorStart}
          AND created_at <= ${todayEnd}
          AND (created_at <= ${priorEnd} OR created_at >= ${todayStart})
          AND amount < 0
          AND (metadata ->> 'freeCreditsUsed')::numeric > 0
          AND ${notSignupCarryover}
      ), buyers AS (
        SELECT account_id FROM (SELECT DISTINCT account_id FROM debits) accounts
        WHERE ${isBuyer(sql`(CASE WHEN account_id ~ '^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$' THEN account_id::uuid END)`)}
      ), attributed AS (
        SELECT debits.*, lead.geo_country,
          CASE WHEN account_id IS NOT NULL THEN lead.source END AS signup_source,
          CASE
            WHEN cluster_prefix ~ '^asn:[0-9]+$' THEN substring(cluster_prefix from 5)
            WHEN pool_key ~ '^asn:[0-9]+$' THEN substring(pool_key from 5)
          END AS network,
          CASE WHEN account_id IS NOT NULL THEN 'u:' || account_id
            WHEN COALESCE(lead.continues_lead_id::text, lead_id) IS NOT NULL
            THEN 'l:' || COALESCE(lead.continues_lead_id::text, lead_id)
          END AS consumer
        FROM debits
        LEFT JOIN ${leads} lead ON lead.id = CASE
          WHEN debits.lead_id ~ '^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$'
          THEN debits.lead_id::uuid END
        WHERE NOT EXISTS (SELECT 1 FROM buyers WHERE buyers.account_id = debits.account_id)
      ), grouped AS (
        SELECT item.kind, item.label,
          coalesce(sum(credits) FILTER (WHERE current_day), 0) AS today,
          coalesce(sum(credits) FILTER (WHERE NOT current_day), 0) AS yesterday
        FROM attributed
        CROSS JOIN LATERAL (VALUES
          ('model', model_id), ('country', geo_country), ('source', signup_source),
          ('network', network)
        ) item(kind, label)
        WHERE item.label IS NOT NULL
        GROUP BY item.kind, item.label
      ), ranked AS (
        SELECT *, row_number() OVER (PARTITION BY kind ORDER BY today DESC, label) AS rank
        FROM grouped WHERE today > 0
      ), signup_counts AS (
        SELECT
          count(DISTINCT converted_user_id) FILTER (WHERE signed_up_at >= ${todayStart}) AS signups,
          count(DISTINCT converted_user_id) FILTER (WHERE signed_up_at <= ${priorEnd}) AS yesterday_signups
        FROM ${leads}
        WHERE signed_up_at >= ${priorStart} AND signed_up_at <= ${todayEnd}
      )
      SELECT 'total' AS kind, NULL AS label, 0 AS rank,
        coalesce(sum(credits) FILTER (WHERE current_day), 0) AS today,
        coalesce(sum(credits) FILTER (WHERE NOT current_day), 0) AS yesterday,
        count(DISTINCT consumer) FILTER (WHERE current_day) AS consumers,
        count(DISTINCT consumer) FILTER (WHERE NOT current_day) AS yesterday_consumers,
        (SELECT signups FROM signup_counts) AS signups,
        (SELECT yesterday_signups FROM signup_counts) AS yesterday_signups,
        (SELECT coalesce(sum(credits), 0) FROM debits JOIN buyers USING (account_id)
          WHERE NOT current_day) AS yesterday_buyers
      FROM attributed
      UNION ALL
      SELECT kind, label,
        rank, today, yesterday, 0, 0, 0, 0, 0 FROM ranked WHERE rank <= 5
      ORDER BY kind, today DESC, label
    `);
    const parsed = rowsSchema.parse(rows);
    const total = parsed.find(({ kind }) => kind === "total");
    if (!total) {
      return null;
    }
    const groups = parsed.flatMap(({ kind, label, today, yesterday }) =>
      kind === "total" ||
      !label ||
      (kind === "country" && !/^(?!ZZ)[A-Z]{2}$/.test(label))
        ? []
        : [{ kind, id: label, credits: today, yesterdayCredits: yesterday }],
    );
    return {
      today: total.today,
      yesterday: total.yesterday,
      people: total.consumers,
      yesterdayPeople: total.yesterday_consumers,
      signups: total.signups,
      yesterdaySignups: total.yesterday_signups,
      yesterdayBuyers: total.yesterday_buyers,
      groups,
    };
  } catch (error) {
    // The attribution query is supplemental; the allowance snapshot still
    // determines whether an alert is delivered, even with partial history.
    logger.error("Free-tier mail attribution query failed", parseError(error));
    return null;
  }
}

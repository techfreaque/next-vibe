import "server-only";

import { sql } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { leads } from "next-vibe/identity/lead/db";
import { LeadSourceDB } from "next-vibe/identity/lead/enum";
import { scopedTranslation as leadTranslation } from "next-vibe/identity/lead/i18n";
import type { EndpointLogger } from "next-vibe/logger/types";
import { z } from "zod";

import { ledgerMediaKind } from "@/messenger/customer-media/kind";
import { getInternalMailModelName } from "@/messenger/internal-mail-model-name";

import { creditTransactions } from "../../db";
import { CreditTransactionType } from "../../enum";
import { notSignupCarryover } from "../../usage-filter";
import type { FreeTierMailBreakdown } from "./mail";

const DAY_MS = 86_400_000;

const rowsSchema = z.array(
  z.object({
    kind: z.enum(["total", "model", "country", "source", "network", "user"]),
    label: z.string().nullable(),
    rank: z.coerce.number(),
    today: z.coerce.number(),
    yesterday: z.coerce.number(),
    consumers: z.coerce.number(),
    yesterday_consumers: z.coerce.number(),
    signups: z.coerce.number(),
    yesterday_signups: z.coerce.number(),
  }),
);

export async function loadFreeTierMailBreakdown(
  start: Date,
  now: Date,
  locale: CountryLanguage,
  logger: EndpointLogger,
): Promise<FreeTierMailBreakdown | undefined> {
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
      ), grouped AS (
        SELECT item.kind, item.label,
          coalesce(sum(credits) FILTER (WHERE current_day), 0) AS today,
          coalesce(sum(credits) FILTER (WHERE NOT current_day), 0) AS yesterday
        FROM attributed
        CROSS JOIN LATERAL (VALUES
          ('model', model_id), ('country', geo_country), ('source', signup_source),
          ('network', network), ('user', account_id)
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
        (SELECT yesterday_signups FROM signup_counts) AS yesterday_signups
      FROM attributed
      UNION ALL
      SELECT kind, CASE WHEN kind = 'user' THEN left(label, 8) ELSE label END,
        rank, today, yesterday, 0, 0, 0, 0 FROM ranked WHERE rank <= 3 OR kind = 'model'
      ORDER BY kind, today DESC, label
    `);
    const parsed = rowsSchema.parse(rows);
    const total = parsed.find(({ kind }) => kind === "total");
    if (!total) {
      return undefined;
    }
    const countries = new Intl.DisplayNames(toIntlLocale(locale), {
      type: "region",
      fallback: "none",
    });
    const leadT = leadTranslation.scopedT(locale).t;
    const groups: FreeTierMailBreakdown["groups"] = [];
    for (const { kind, label, rank, today, yesterday } of parsed) {
      if (
        kind === "total" ||
        !label ||
        (rank > 3 && !ledgerMediaKind(null, label))
      ) {
        continue;
      }
      const displayLabel =
        kind === "model"
          ? getInternalMailModelName(label)
          : kind === "country"
            ? /^[A-Z]{2}$/.test(label) && label !== "ZZ"
              ? countries.of(label)
              : undefined
            : kind === "source"
              ? LeadSourceDB.find((source) => source === label)
              : kind === "network"
                ? `AS${label}`
                : label;
      if (!displayLabel) {
        continue;
      }
      const sourceKey =
        kind === "source"
          ? LeadSourceDB.find((source) => source === displayLabel)
          : undefined;
      groups.push({
        kind,
        label: sourceKey ? leadT(sourceKey) : displayLabel,
        credits: today,
        yesterdayCredits: yesterday,
      });
    }
    return {
      today: total.today,
      yesterday: total.yesterday,
      consumers: total.consumers,
      yesterdayConsumers: total.yesterday_consumers,
      signups: total.signups,
      yesterdaySignups: total.yesterday_signups,
      groups,
    };
  } catch (error) {
    // The attribution query is supplemental; the allowance snapshot still
    // determines whether an alert is delivered, even with partial history.
    logger.error("Free-tier mail attribution query failed", parseError(error));
    return undefined;
  }
}

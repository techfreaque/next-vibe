/**
 * Free-tier funnel conversion per hourly stage (cap widget).
 *
 * Event counts come from public_cap_events (funnel:<metric>:<stage>:<prompt>).
 * Conversions come from the growth journey's write-once steps (signup,
 * newsletter confirmation, last checkout start): a visitor shown a prompt in
 * a stage converts for that stage when the step happened after the first
 * prompt of that stage. Journeys match the visitor's lead or the account
 * that lead belongs to.
 */

import "server-only";

import { and, gte, like, lt, sql } from "drizzle-orm";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { userLeadLinks } from "next-vibe/identity/lead/db";
import type { EndpointLogger } from "next-vibe/logger/types";
import type { QueryResultRow } from "pg";

import { growthJourneys } from "@/leads/growth/db";

import { publicCapEvents } from "../db";
import { FREE_TIER_STAGES, type FreeTierStage } from "../pacing";
import {
  FUNNEL_EVENT_PREFIX,
  FUNNEL_STATS_DAYS,
  parseFunnelEventKind,
} from "./constants";

export interface FunnelStageStats {
  stage: FreeTierStage;
  /** Distinct visitors shown a prompt or card in this stage. */
  visitors: number;
  shown: number;
  clicked: number;
  dismissed: number;
  notifyRequests: number;
  notifySent: number;
  signups: number;
  newsletterConfirmations: number;
  checkouts: number;
}

const DAY_MS = 24 * 60 * 60 * 1000;

function emptyStats(stage: FreeTierStage): FunnelStageStats {
  return {
    stage,
    visitors: 0,
    shown: 0,
    clicked: 0,
    dismissed: 0,
    notifyRequests: 0,
    notifySent: 0,
    signups: 0,
    newsletterConfirmations: 0,
    checkouts: 0,
  };
}

export class FunnelStatsRepository {
  /** Per-stage funnel numbers for the last FUNNEL_STATS_DAYS days. */
  static async read(
    now: Date,
    logger: EndpointLogger,
    range?: { from: Date; to: Date },
  ): Promise<FunnelStageStats[]> {
    const since =
      range?.from ?? new Date(now.getTime() - FUNNEL_STATS_DAYS * DAY_MS);
    const until =
      range && new Date(Math.min(range.to.getTime(), now.getTime()));
    const byStage = new Map(
      FREE_TIER_STAGES.map((stage) => [stage, emptyStats(stage)]),
    );
    try {
      const counts = await db
        .select({
          kind: publicCapEvents.kind,
          events: sql<number>`count(*)::int`,
        })
        .from(publicCapEvents)
        .where(
          and(
            like(publicCapEvents.kind, `${FUNNEL_EVENT_PREFIX}%`),
            gte(publicCapEvents.createdAt, since),
            until && lt(publicCapEvents.createdAt, until),
          ),
        )
        .groupBy(publicCapEvents.kind);
      for (const row of counts) {
        const parsed = parseFunnelEventKind(row.kind);
        const stats = parsed ? byStage.get(parsed.stage) : undefined;
        if (!parsed || !stats) {
          continue;
        }
        switch (parsed.metric) {
          case "shown":
            stats.shown += row.events;
            break;
          case "clicked":
            stats.clicked += row.events;
            break;
          case "dismissed":
            stats.dismissed += row.events;
            break;
          case "notify":
            stats.notifyRequests += row.events;
            break;
          case "notifySent":
            stats.notifySent += row.events;
            break;
        }
      }

      const shownPrefix = `${FUNNEL_EVENT_PREFIX}shown:`;
      // Old event rows may contain arbitrary text. Match only the canonical
      // UUID form the previous text join matched, so historical rows still
      // count as visitors and both journey lookups can use their indexes.
      const canonicalUuid = "^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$";
      const conversions = await db.execute<
        QueryResultRow & {
          stage: string;
          visitors: number;
          signups: number;
          newsletter: number;
          checkouts: number;
        }
      >(sql`
        WITH shown AS (
          SELECT split_part(${publicCapEvents.kind}, ':', 3) AS stage,
                 ${publicCapEvents.leadId} AS lead_id,
                 min(${publicCapEvents.createdAt}) AS first_at,
                 CASE WHEN ${publicCapEvents.leadId} ~ ${canonicalUuid}
                      THEN ${publicCapEvents.leadId}::uuid END AS lead_uuid
          FROM ${publicCapEvents}
          WHERE ${publicCapEvents.kind} LIKE ${`${shownPrefix}%`}
            AND ${publicCapEvents.createdAt} >= ${since}
            ${until ? sql`AND ${publicCapEvents.createdAt} < ${until}` : sql``}
            AND ${publicCapEvents.leadId} IS NOT NULL
          GROUP BY 1, 2
        ), steps AS (
          SELECT s.stage, s.first_at, conversions.*
          FROM shown s
          CROSS JOIN LATERAL (
            SELECT max(j.signed_up_at) ${until ? sql`FILTER (WHERE j.signed_up_at < ${until})` : sql``} AS signed_up_at,
                   max(j.newsletter_confirmed_at) ${until ? sql`FILTER (WHERE j.newsletter_confirmed_at < ${until})` : sql``} AS newsletter_confirmed_at,
                   max(j.last_checkout_at) ${until ? sql`FILTER (WHERE j.last_checkout_at < ${until})` : sql``} AS last_checkout_at
            FROM (
              SELECT signed_up_at, newsletter_confirmed_at, last_checkout_at
              FROM ${growthJourneys}
              WHERE lead_id = s.lead_uuid
              UNION ALL
              SELECT linked.signed_up_at, linked.newsletter_confirmed_at, linked.last_checkout_at
              FROM ${userLeadLinks} links
              JOIN ${growthJourneys} linked ON linked.user_id = links.user_id
              WHERE links.lead_id = s.lead_uuid
            ) j
          ) conversions
        )
        SELECT stage,
               count(*)::int AS visitors,
               count(*) FILTER (WHERE signed_up_at >= first_at)::int AS signups,
               count(*) FILTER (WHERE newsletter_confirmed_at >= first_at)::int AS newsletter,
               count(*) FILTER (WHERE last_checkout_at >= first_at)::int AS checkouts
        FROM steps
        GROUP BY stage
      `);
      for (const row of conversions.rows) {
        const stage = FREE_TIER_STAGES.find((s) => s === row.stage);
        const stats = stage ? byStage.get(stage) : undefined;
        if (!stats) {
          continue;
        }
        stats.visitors = row.visitors;
        stats.signups = row.signups;
        stats.newsletterConfirmations = row.newsletter;
        stats.checkouts = row.checkouts;
      }
    } catch (error) {
      logger.error(
        "[PublicCap] failed to read funnel stats",
        parseError(error),
      );
    }
    return FREE_TIER_STAGES.map(
      (stage) => byStage.get(stage) ?? emptyStats(stage),
    );
  }
}

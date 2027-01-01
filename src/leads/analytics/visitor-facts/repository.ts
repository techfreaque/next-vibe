import "server-only";

import { getTableColumns, type SQL, sql } from "drizzle-orm";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";
import { utcSql } from "next-vibe/unified-ui/analytics/window-sql";
import type { QueryResultRow } from "pg";

import { BotFamily } from "../enum";
import { leadFactsSql } from "../segment-sql";
import { visitorFacts } from "./db";
import type { VisitorFactsRequest, VisitorFactsResponse } from "./definition";
import type { VisitorFactsT } from "./i18n";

/** Leads per statement: each one stays far below the 30 s limit. */
const BATCH_LEADS = 40_000;
/** Bursts are judged per day, so a day must be over before its class rests. */
const SETTLING_MS = 2 * 86_400_000;
export const REFRESH_MINUTES = 10;
/**
 * Each refresh judges one part of the settling days again, so all of them once
 * an hour. All parts at once kept a core busy for 10 s every ten minutes.
 */
const SETTLING_PARTS = 6;
/** Longer than the time between two refreshes; the nightly rebuild gets the rest. */
const CHANGED_WITHIN_MS = 2 * 3_600_000;

const names = Object.values(getTableColumns(visitorFacts)).map(
  (column) => column.name,
);
const list = (prefix = ""): SQL =>
  sql.raw(names.map((name) => `${prefix}"${name}"`).join(", "));
/** The same columns as `leadFactsSql` returns them. */
const source = sql.raw(
  names.map((name) => (name === "lead_id" ? "f.id" : `f."${name}"`)).join(", "),
);

/** Newest lead with a stored row; nothing stored yet means none. */
const newestStored = sql`coalesce((SELECT max(created_at) FROM visitor_facts), '-infinity'::timestamp)`;

/** Ids of the leads that a chat, sign-up, payment or edit touched since then. */
function changedLeads(since: SQL): SQL {
  const recent = (column: SQL): SQL => sql`${column} >= ${since}`;
  const people = sql`
    SELECT id FROM users WHERE ${recent(sql`greatest(created_at, updated_at)`)}
    UNION SELECT user_id FROM chat_threads WHERE ${recent(sql`created_at`)}
    UNION SELECT user_id FROM payment_transactions WHERE ${recent(sql`updated_at`)}
  `;
  return sql`
    SELECT id FROM leads WHERE ${recent(sql`updated_at`)}
    UNION SELECT lead_id FROM growth_journeys WHERE ${recent(sql`updated_at`)}
    UNION SELECT lead_id FROM chat_threads
      WHERE ${recent(sql`created_at`)} AND lead_id IS NOT NULL
    UNION SELECT lead_id FROM growth_journeys WHERE user_id IN (${people})
    UNION SELECT id FROM leads WHERE converted_user_id IN (${people})
  `;
}

/**
 * Leads touched from this moment on are read live. Asked before the report
 * query, so that the planner knows how few they are.
 */
export async function visitorFactsSettledAt(): Promise<SQL> {
  const { rows } = await db.execute<QueryResultRow & { at: string }>(sql`
    SELECT least(${newestStored}, ${utcSql(new Date(Date.now() - CHANGED_WITHIN_MS))})::text AS at
  `);
  return sql`${rows[0]?.at ?? "-infinity"}::timestamp`;
}

/**
 * The facts of every lead created before `until`, as of now. Leads that are
 * new, changed or missing a stored row are worked out here. `liveCondition`
 * (on `l`) bounds the live calculation. Same columns as `leadFactsSql`,
 * without the personal ones.
 */
export function storedLeadFactsSql(
  settledAt: SQL,
  until: Date,
  liveCondition: SQL,
  { includeUntil = false }: { includeUntil?: boolean } = {},
): SQL {
  const end = utcSql(until);
  const endBound = includeUntil ? sql`<= ${end}` : sql`< ${end}`;
  return sql`
    WITH live AS MATERIALIZED (
      SELECT id FROM leads WHERE created_at >= ${settledAt}
      UNION ${changedLeads(settledAt)}
      UNION
      SELECT l.id FROM leads l
      WHERE l.created_at < ${settledAt} AND l.created_at ${endBound}
        AND l.continues_lead_id IS NULL AND (${liveCondition})
        AND NOT EXISTS (SELECT 1 FROM visitor_facts stored WHERE stored.lead_id = l.id)
    )
    SELECT lead_id AS id, ${list()} FROM visitor_facts
    WHERE created_at ${endBound} AND lead_id NOT IN (SELECT id FROM live)
    UNION ALL
    SELECT f.id, ${source} FROM (${leadFactsSql(sql`(${liveCondition})
      AND l.created_at ${endBound} AND l.id IN (SELECT id FROM live)`)}) f
  `;
}

/** Creation times of the people among the leads. `condition` reads `l.created_at` only. */
export function humanLeadCreationsSql(
  settledAt: SQL,
  until: Date,
  condition: SQL,
): SQL {
  return sql`
    SELECT l.created_at
    FROM (${storedLeadFactsSql(settledAt, until, condition, { includeUntil: true })}) l
    WHERE l.bot_family = ${BotFamily.HUMAN} AND (${condition})
  `;
}

export class VisitorFactsRepository {
  /**
   * Write the rows of these leads that are new or changed. They are compared
   * before the upsert, because ON CONFLICT locks a row even when its WHERE
   * skips it, and each lock rewrites the page in the WAL.
   */
  private static async write(condition: SQL): Promise<number> {
    const updated = names.filter((name) => name !== "lead_id");
    // Both foreign-key targets stay locked through the upsert.
    const { rowCount } = await db.execute(sql`
      WITH changed (${list()}) AS MATERIALIZED (
        SELECT ${source} FROM (${leadFactsSql(condition)}) f
        WHERE NOT EXISTS (
          SELECT 1 FROM visitor_facts stored WHERE stored.lead_id = f.id
            AND (${list("stored.")}) IS NOT DISTINCT FROM (${source})
        )
      )
      INSERT INTO visitor_facts (${list()})
      SELECT ${sql.raw(
        names
          .map((name) => (name === "user_id" ? "u.id" : `changed."${name}"`))
          .join(", "),
      )}
      FROM changed
      JOIN LATERAL (
        SELECT id FROM leads WHERE id = changed.lead_id FOR KEY SHARE
      ) l ON true
      LEFT JOIN LATERAL (
        SELECT id FROM users WHERE id = changed.user_id FOR KEY SHARE
      ) u ON true
      ORDER BY changed.lead_id
      ON CONFLICT (lead_id) DO UPDATE SET ${sql.raw(
        updated.map((name) => `"${name}" = excluded."${name}"`).join(", "),
      )}
    `);
    return rowCount ?? 0;
  }

  static async refresh(
    { rebuild }: VisitorFactsRequest,
    logger: EndpointLogger,
    t: VisitorFactsT,
    now = new Date(),
  ): Promise<ResponseType<VisitorFactsResponse>> {
    try {
      // Oldest first, from the newest stored row on: a run that stopped half
      // way leaves no gap, because the report reads all later leads live.
      const from = rebuild ? sql`'-infinity'::timestamp` : newestStored;
      const { rows } = await db.execute<QueryResultRow & { at: string }>(sql`
        SELECT at::text FROM (
          SELECT created_at AS at, row_number() OVER (ORDER BY created_at) AS n
          FROM leads WHERE created_at >= ${from}
        ) ordered WHERE n % ${BATCH_LEADS} = 1 ORDER BY 1
      `);
      let written = 0;
      for (const [index, { at }] of rows.entries()) {
        const next = rows[index + 1]?.at;
        written += await this.write(sql`l.created_at >= ${at}::timestamp
          AND ${next ? sql`l.created_at < ${next}::timestamp` : sql`true`}`);
      }
      if (!rebuild) {
        const run = Math.floor(now.getTime() / (REFRESH_MINUTES * 60_000));
        const partMs = SETTLING_MS / SETTLING_PARTS;
        const partStart =
          now.getTime() - SETTLING_MS + (run % SETTLING_PARTS) * partMs;
        written +=
          await this.write(sql`l.created_at >= ${utcSql(new Date(partStart))}
          AND l.created_at < ${utcSql(new Date(partStart + partMs))}`);
        written += await this.write(
          sql`l.id IN (${changedLeads(utcSql(new Date(now.getTime() - CHANGED_WITHIN_MS)))})`,
        );
      }
      // A lead that turned out to continue another one no longer counts.
      const { rowCount: removed } = await db.execute(sql`
        DELETE FROM visitor_facts stored USING leads l
        WHERE l.id = stored.lead_id AND l.continues_lead_id IS NOT NULL
      `);
      return success({ written, removed: removed ?? 0 });
    } catch (error) {
      logger.error("Visitor facts refresh failed", parseError(error), {
        rebuild,
      });
      return fail({
        message: t("errors.server"),
        errorType: ErrorResponseTypes.DATABASE_ERROR,
      });
    }
  }
}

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

import { leadFactsSql } from "../segment-sql";
import { visitorFacts } from "./db";
import type { VisitorFactsRequest, VisitorFactsResponse } from "./definition";
import type { VisitorFactsT } from "./i18n";

/** Leads per statement: each one stays far below the 30 s limit. */
const BATCH_LEADS = 40_000;
/** Bursts are judged per day, so a day must be over before its class rests. */
const SETTLING_MS = 2 * 86_400_000;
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

/**
 * The facts of every lead created before `until`: stored rows, and leads that
 * arrived after the last refresh worked out right here. Same columns as
 * `leadFactsSql`, without the personal ones.
 */
export function storedLeadFactsSql(until: Date, liveCondition: SQL): SQL {
  return sql`
    SELECT lead_id AS id, ${list()} FROM visitor_facts
    WHERE created_at < ${utcSql(until)}
    UNION ALL
    SELECT f.id, ${source} FROM (${leadFactsSql(sql`(${liveCondition})
      AND l.created_at < ${utcSql(until)} AND l.created_at >= ${newestStored}
      AND NOT EXISTS (SELECT 1 FROM visitor_facts known WHERE known.lead_id = l.id)`)}) f
  `;
}

export class VisitorFactsRepository {
  /** Write the rows of these leads; unchanged ones are left alone. */
  private static async write(condition: SQL): Promise<number> {
    const updated = names.filter((name) => name !== "lead_id");
    const { rowCount } = await db.execute(sql`
      INSERT INTO visitor_facts (${list()})
      SELECT ${source} FROM (${leadFactsSql(condition)}) f ORDER BY f.id
      ON CONFLICT (lead_id) DO UPDATE SET ${sql.raw(
        updated.map((name) => `"${name}" = excluded."${name}"`).join(", "),
      )}
      WHERE (${list("visitor_facts.")}) IS DISTINCT FROM (${list("excluded.")})
    `);
    return rowCount ?? 0;
  }

  /** Leads that a chat, sign-up, payment or edit touched since then. */
  private static changedSince(since: Date): SQL {
    const recent = (column: SQL): SQL => sql`${column} >= ${utcSql(since)}`;
    const people = sql`
      SELECT id FROM users WHERE ${recent(sql`greatest(created_at, updated_at)`)}
      UNION SELECT user_id FROM chat_threads WHERE ${recent(sql`created_at`)}
      UNION SELECT user_id FROM payment_transactions WHERE ${recent(sql`updated_at`)}
    `;
    return sql`l.id IN (
      SELECT id FROM leads WHERE ${recent(sql`updated_at`)}
      UNION SELECT lead_id FROM growth_journeys WHERE ${recent(sql`updated_at`)}
      UNION SELECT lead_id FROM chat_threads WHERE ${recent(sql`created_at`)}
      UNION SELECT lead_id FROM growth_journeys WHERE user_id IN (${people})
      UNION SELECT id FROM leads WHERE converted_user_id IN (${people})
    )`;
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
      const settled = new Date(now.getTime() - SETTLING_MS);
      const from = rebuild
        ? sql`'-infinity'::timestamp`
        : sql`least(${newestStored}, ${utcSql(settled)})`;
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
        written += await this.write(
          this.changedSince(new Date(now.getTime() - CHANGED_WITHIN_MS)),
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

/**
 * What a guest made on the server goes to their account: Create page results,
 * chats and folders. Without this it stays with the visitor alone, and the
 * account cannot open it. Signup, login and the admin run share one rule: a
 * visitor of two accounts keeps its rows, nobody can tell whose they are.
 */

import "server-only";

import { and, eq, isNotNull, type SQL, sql } from "drizzle-orm";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import { leads, userLeadLinks } from "next-vibe/identity/lead/db";
import { isProvenVisitor } from "next-vibe/identity/lead/visitor-pass-store";
import { users } from "next-vibe/identity/user/db";
import type { EndpointLogger } from "next-vibe/logger/types";
import type { NextRequest } from "next-vibe/ui/lib/request";

import { parseError } from "../../../core/utils/parse-error";
import { studioGenerations } from "../../media/media-studio/db";
import { chatFolders, chatThreads } from "../db";
import type {
  GuestHandoverKind,
  GuestHandoverRequestOutput,
  GuestHandoverResponseOutput,
} from "./definition";
import type { GuestHandoverT } from "./i18n";

/** A Create page result has one owner, so it lets go of its visitor. */
const GUEST_WORK = [
  { kind: "studio", table: studioGenerations, keepsVisitor: false },
  { kind: "folder", table: chatFolders, keepsVisitor: true },
  { kind: "chat", table: chatThreads, keepsVisitor: true },
] as const;

type HandedRow = {
  id: string;
  kind: GuestHandoverKind;
  user_id: string;
  lead_id: string;
};

/**
 * Visitors and the one account each belongs to. `claim` names a sign-in that
 * proved both; without it only the visitor that signed up as the account
 * counts. Signup writes account and link in one statement, so both carry the
 * same time; a login links later, and may link a visitor it never proved.
 */
function ownerSql(claim?: { leadId: string; userId: string }): SQL {
  const visitors = claim
    ? sql`SELECT l.id AS lead_id, ${claim.userId}::uuid AS user_id
        FROM ${leads} l
        WHERE l.id = ${claim.leadId}::uuid
          AND (l.converted_user_id IS NULL OR l.converted_user_id = ${claim.userId}::uuid)`
    : sql`SELECT l.id AS lead_id, l.converted_user_id AS user_id
        FROM ${leads} l
        JOIN ${users} u ON u.id = l.converted_user_id
        JOIN ${userLeadLinks} signup ON signup.lead_id = l.id
          AND signup.user_id = u.id AND signup.created_at = u.created_at
        WHERE l.id IN (${sql.join(
          GUEST_WORK.map(
            ({ table }) =>
              sql`SELECT lead_id FROM ${table} WHERE user_id IS NULL AND lead_id IS NOT NULL`,
          ),
          sql` UNION `,
        )})`;
  return sql`SELECT v.lead_id, v.user_id FROM (${visitors}) v
    WHERE EXISTS (SELECT 1 FROM ${userLeadLinks} own
        WHERE own.lead_id = v.lead_id AND own.user_id = v.user_id)
      AND NOT EXISTS (SELECT 1 FROM ${userLeadLinks} other
        WHERE other.lead_id = v.lead_id AND other.user_id <> v.user_id)`;
}

/** One statement: the rows move together or not at all. */
async function handOver(
  owner: SQL,
  dryRun: boolean,
): Promise<GuestHandoverResponseOutput["rows"]> {
  const parts = GUEST_WORK.map(({ kind, table, keepsVisitor }) => ({
    name: sql.raw(`${kind}_rows`),
    query: dryRun
      ? sql`SELECT t.id, ${kind}::text AS kind, o.user_id, o.lead_id
          FROM ${table} t JOIN owner o ON o.lead_id = t.lead_id
          WHERE t.user_id IS NULL`
      : sql`UPDATE ${table} AS t SET user_id = o.user_id${keepsVisitor ? sql`` : sql`, lead_id = NULL`}
          FROM owner o WHERE o.lead_id = t.lead_id AND t.user_id IS NULL
          RETURNING t.id, ${kind}::text AS kind, t.user_id, o.lead_id`,
  }));
  const { rows } = await db.execute<HandedRow>(sql`
    WITH owner AS MATERIALIZED (${owner}),
    ${sql.join(
      parts.map(({ name, query }) => sql`${name} AS (${query})`),
      sql`, `,
    )}
    ${sql.join(
      parts.map(
        ({ name }) => sql`SELECT id, kind, user_id, lead_id FROM ${name}`,
      ),
      sql` UNION ALL `,
    )}
  `);
  return rows.map(({ id, kind, user_id, lead_id }) => ({
    id,
    kind,
    userId: user_id,
    undoKey: [kind, id, lead_id].join(":"),
  }));
}

export class GuestHandoverRepository {
  /**
   * At signup and login. Only for a proven visitor: with a bare lead id
   * anybody could sign in and take a guest's work away. Never blocks the
   * login: what stays behind goes over at the next one.
   */
  static async claim(
    leadId: string,
    userId: string,
    request: NextRequest | undefined,
    logger: EndpointLogger,
  ): Promise<void> {
    try {
      if (await isProvenVisitor(request, leadId)) {
        await handOver(ownerSql({ leadId, userId }), false);
      }
    } catch (error) {
      logger.error("Guest work not handed to the account", parseError(error), {
        leadId,
        userId,
      });
    }
  }

  /** Admin run over what earlier signups left behind, and its undo. */
  static async run(
    data: GuestHandoverRequestOutput,
    logger: EndpointLogger,
    t: GuestHandoverT,
  ): Promise<ResponseType<GuestHandoverResponseOutput>> {
    const { dryRun, undoKeys } = data;
    try {
      const rows = undoKeys?.length
        ? await GuestHandoverRepository.undo(undoKeys, dryRun)
        : await handOver(ownerSql(), dryRun);
      if (!dryRun) {
        logger.info("Guest work handover", {
          undo: Boolean(undoKeys?.length),
          keys: rows.map(({ undoKey }) => undoKey),
        });
      }
      return success({
        changed: dryRun ? 0 : rows.length,
        accounts: new Set(rows.map(({ userId }) => userId)).size,
        rows,
      });
    } catch (error) {
      logger.error("Guest work handover run failed", parseError(error));
      return fail({
        message: t("post.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /** Back to the visitor each key names. Keys of guest rows change nothing. */
  private static async undo(
    keys: string[],
    dryRun: boolean,
  ): Promise<GuestHandoverResponseOutput["rows"]> {
    return await db.transaction(async (tx) => {
      const undone: GuestHandoverResponseOutput["rows"] = [];
      for (const undoKey of new Set(keys)) {
        const [kind, id, leadId] = undoKey.split(":");
        const work = GUEST_WORK.find((entry) => entry.kind === kind);
        if (!work) {
          continue;
        }
        const { table } = work;
        const [row] = await tx
          .select({ userId: table.userId })
          .from(table)
          .where(and(eq(table.id, id), isNotNull(table.userId)))
          .for("update");
        if (!row?.userId) {
          continue;
        }
        if (!dryRun) {
          await tx
            .update(table)
            .set({ userId: null, leadId })
            .where(eq(table.id, id));
        }
        undone.push({ id, kind: work.kind, userId: row.userId, undoKey });
      }
      return undone;
    });
  }
}

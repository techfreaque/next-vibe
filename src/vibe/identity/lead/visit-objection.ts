/**
 * A browser's objection to visit measurement. It is kept on the browser's
 * visitor and handed on when signing out gives the browser a new one. It also
 * holds for a visitor that continues one with an objection.
 */

import "server-only";

import { eq, inArray, or, sql } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";

import { db } from "../../database";
import { leads } from "./db";

const OBJECTION_KEY = "visitMeasurementOptOut";
export const VISIT_OBJECTION = { [OBJECTION_KEY]: true };

/** True when one of these visitors objected. */
export async function hasVisitObjection(
  leadIds: readonly string[],
  connection: Pick<typeof db, "select"> = db,
): Promise<boolean> {
  if (leadIds.length === 0) {
    return false;
  }
  const first = alias(leads, "first_visitor");
  const objected = JSON.stringify(VISIT_OBJECTION);
  const [row] = await connection
    .select({
      off: sql<boolean>`coalesce(bool_or(${or(
        sql`${leads.metadata} @> ${objected}::jsonb`,
        sql`${first.metadata} @> ${objected}::jsonb`,
      )}), false)`,
    })
    .from(leads)
    .leftJoin(first, eq(first.id, leads.continuesLeadId))
    .where(inArray(leads.id, [...leadIds]));
  return row?.off ?? false;
}

/** False when the visitor no longer exists. */
export async function objectToVisitMeasurement(
  leadId: string,
): Promise<boolean> {
  const [updated] = await db
    .update(leads)
    .set({
      metadata: sql`${leads.metadata} || ${JSON.stringify(VISIT_OBJECTION)}::jsonb`,
    })
    .where(eq(leads.id, leadId))
    .returning({ id: leads.id });
  return updated !== undefined;
}

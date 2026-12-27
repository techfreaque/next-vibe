/**
 * Signing out gives the browser a new visitor (sign-out.ts). For every figure
 * it is still the person it was before: visits, journeys and events are kept
 * under the first visitor of the row, and lists of people leave the others out.
 */

import "server-only";

import { eq, isNull, type SQL, sql } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";

import { db } from "../../database";
import { leads } from "./db";

/** `leads` rows that stand for a person of their own. */
export const isFirstVisitor: SQL = isNull(leads.continuesLeadId);

/**
 * The visitor whose record the figures of `leadId` belong to: itself unless
 * it continues another one that still exists.
 */
export async function firstVisitorOf(leadId: string): Promise<string> {
  const first = alias(leads, "first_visitor");
  const [row] = await db
    .select({ id: sql<string>`coalesce(${first.id}, ${leads.id})` })
    .from(leads)
    .leftJoin(first, eq(first.id, leads.continuesLeadId))
    .where(eq(leads.id, leadId))
    .limit(1);
  return row?.id ?? leadId;
}

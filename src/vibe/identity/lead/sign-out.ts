/**
 * Signing out hands the browser a new visitor, so whoever uses it next is not
 * the account's visitor any more. The new one is linked to the account's first
 * visitor as the same device and keeps its place in the figures.
 */

import "server-only";

import { aliasedTable, and, eq, inArray, or, sql } from "drizzle-orm";

import type { CountryLanguage } from "../../core/i18n/core/config";
import { db } from "../../database";
import type { EndpointLogger } from "../../logger/types";
import { accountLeadOrder, leadLeadLinks, leads, userLeadLinks } from "./db";
import { type ClientInfo, provisionAnonymousLead } from "./middleware-ops";
import { hasVisitObjection, VISIT_OBJECTION } from "./visit-objection";
import { FIRST_PASS_VERSION, signVisitorPass } from "./visitor-pass";

export interface SignedOutVisitor {
  leadId: string;
  pass: string;
}

/**
 * A new visitor for a browser that signs out of `userId`. `heldLeadIds` are
 * the visitors this browser was: passes given out for those of the account
 * end here. Null when the account has no visitor to continue.
 */
export async function visitorAfterSignOut(
  {
    userId,
    heldLeadIds,
    client,
    locale,
  }: {
    userId: string;
    heldLeadIds: readonly string[];
    client: ClientInfo;
    locale: CountryLanguage;
  },
  logger: EndpointLogger,
): Promise<SignedOutVisitor | null> {
  return await db.transaction(async (tx) => {
    const own = await tx
      .select({ id: leads.id, continues: leads.continuesLeadId })
      .from(userLeadLinks)
      .innerJoin(leads, eq(leads.id, userLeadLinks.leadId))
      .where(eq(userLeadLinks.userId, userId))
      .orderBy(...accountLeadOrder);
    const [first] = own;
    if (!first) {
      return null;
    }
    // No network link: the device link leads to the account's allowance, and
    // the guests of this network keep theirs.
    const next = await provisionAnonymousLead(tx, client, locale, logger);
    await tx
      .update(leads)
      .set({
        continuesLeadId: first.continues ?? first.id,
        ...((await hasVisitObjection(heldLeadIds, tx)) && {
          metadata: sql`${leads.metadata} || ${JSON.stringify(VISIT_OBJECTION)}::jsonb`,
        }),
      })
      .where(eq(leads.id, next.id));
    const [leadId1, leadId2] = [first.id, next.id].toSorted();
    await tx
      .insert(leadLeadLinks)
      .values({ leadId1, leadId2, linkReason: "track_page" });
    const held = own.filter(({ id }) => heldLeadIds.includes(id));
    if (held.length > 0) {
      await tx
        .update(leads)
        .set({ passVersion: sql`${leads.passVersion} + 1` })
        .where(
          inArray(
            leads.id,
            held.map(({ id }) => id),
          ),
        );
    }
    return {
      leadId: next.id,
      pass: signVisitorPass({ leadId: next.id, version: FIRST_PASS_VERSION }),
    };
  });
}

/**
 * Whether the guest `visitorId` is a browser signed out of the account that
 * `owner` names: the account's own visitor without a session (a sign-out ends
 * the session before the browser has its new visitor), or who it became.
 */
export async function isSignedOutOfAccount(
  visitorId: string,
  owner: { userId: string } | { leadId: string },
): Promise<boolean> {
  const own = aliasedTable(userLeadLinks, "own_lead_link");
  const [account] = await db
    .select({ userId: own.userId })
    .from(leads)
    .innerJoin(
      own,
      or(eq(own.leadId, leads.id), eq(own.leadId, leads.continuesLeadId)),
    )
    .where(
      and(
        eq(leads.id, visitorId),
        "userId" in owner
          ? eq(own.userId, owner.userId)
          : inArray(
              own.userId,
              db
                .select({ userId: userLeadLinks.userId })
                .from(userLeadLinks)
                .where(eq(userLeadLinks.leadId, owner.leadId)),
            ),
      ),
    )
    .limit(1);
  return account !== undefined;
}

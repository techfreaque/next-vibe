/**
 * Loads what decideVisitor needs, and records the one exchange of a bare id.
 */

import "server-only";

import { createHmac } from "node:crypto";

import { and, eq, isNull, sql } from "drizzle-orm";
import type { NextRequest } from "next-vibe/ui/lib/request";

import { VISITOR_PASS_COOKIE_NAME } from "@/env/constants";

import { db } from "../../database";
import type { EndpointLogger } from "../../logger/types";
import { identityEnv } from "../env";
import { leads, visitorPassExchanges, visitorPassStart } from "./db";
import { ipSubnetKey } from "./ip-key";
import { parseLeadUserAgent } from "./user-agent";
import {
  bareIdWindowEnd,
  decideVisitor,
  type VisitorClient,
  type VisitorDecision,
  type VisitorEvidence,
  type VisitorFacts,
} from "./visitor-identity";
import { readVisitorPass, signVisitorPass } from "./visitor-pass";

/**
 * Look again this often. Also after the start: deleting its row is the way
 * back, and every server follows within this time.
 */
const START_RECHECK_MS = 30_000;

let knownStart: { at: Date | null; checkedAt: number } | null = null;

/** When bare ids stopped being enough on this instance, null = not yet. */
export async function visitorPassStartedAt(now: Date): Promise<Date | null> {
  if (knownStart && now.getTime() - knownStart.checkedAt < START_RECHECK_MS) {
    return knownStart.at;
  }
  const [row] = await db
    .select({ startedAt: visitorPassStart.startedAt })
    .from(visitorPassStart)
    .limit(1)
    // A failed look is no way back: what was known before stands.
    .catch((error: Error) =>
      knownStart?.at ? [{ startedAt: knownStart.at }] : Promise.reject(error),
    );
  knownStart = { at: row?.startedAt ?? null, checkedAt: now.getTime() };
  return knownStart.at;
}

/** Network and browser type of a request, the network as a keyed hash. */
export function visitorClient(
  ipAddress: string | null,
  userAgent: string,
): VisitorClient {
  const parsed = parseLeadUserAgent(userAgent);
  // Two unknown networks are never the same one.
  const network = ipSubnetKey(ipAddress) ?? crypto.randomUUID();
  return {
    networkHash: createHmac("sha256", identityEnv.JWT_SECRET_KEY)
      .update(`visitor-network:${network}`)
      .digest("base64url"),
    browser: `${parsed.browser ?? "unknown"}/${parsed.os ?? "unknown"}`,
  };
}

export async function loadVisitorFacts(
  leadId: string,
): Promise<VisitorFacts | null> {
  const [row] = await db
    .select({
      passVersion: leads.passVersion,
      passSeenAt: leads.passSeenAt,
      linkedUserIds: sql<string[]>`ARRAY(
        SELECT l.user_id::text FROM user_lead_links l WHERE l.lead_id = ${leads.id}
        UNION SELECT ${leads.convertedUserId}::text
          WHERE ${leads.convertedUserId} IS NOT NULL
      )`,
      // Anything that made us mail this person: those links carried the id.
      hasEmail: sql<boolean>`(${leads.email} IS NOT NULL
        OR EXISTS (SELECT 1 FROM newsletter_subscriptions x WHERE x.lead_id = ${leads.id})
        OR EXISTS (SELECT 1 FROM pending_signups x WHERE x.lead_id = ${leads.id})
        OR EXISTS (SELECT 1 FROM email_campaigns x WHERE x.lead_id = ${leads.id})
        OR EXISTS (SELECT 1 FROM emails x WHERE x.lead_id = ${leads.id})
        OR EXISTS (SELECT 1 FROM contact x WHERE x.lead_id = ${leads.id}))`,
      networkHash: visitorPassExchanges.networkHash,
      browser: visitorPassExchanges.browser,
      exchangedAt: visitorPassExchanges.exchangedAt,
    })
    .from(leads)
    .leftJoin(visitorPassExchanges, eq(visitorPassExchanges.leadId, leads.id))
    .where(eq(leads.id, leadId))
    .limit(1);
  if (!row) {
    return null;
  }
  const { networkHash, browser, exchangedAt, ...facts } = row;
  return {
    ...facts,
    exchange:
      networkHash !== null && browser !== null && exchangedAt !== null
        ? { at: exchangedAt, networkHash, browser }
        : null,
  };
}

export interface ResolvedVisitor {
  decision: VisitorDecision;
  /** Pass to set for an "issue" decision. */
  pass: string | null;
}

/**
 * Who sends this request. `startedAt` is visitorPassStartedAt(). Database failures reject: an unknown answer must
 * never replace a visitor.
 */
export async function resolveVisitor(
  evidence: VisitorEvidence,
  startedAt: Date | null,
  now: Date,
  logger: EndpointLogger,
): Promise<ResolvedVisitor> {
  const leadId = evidence.pass?.leadId ?? evidence.bareLeadId;
  let facts = leadId ? await loadVisitorFacts(leadId) : null;
  let decision = decideVisitor(evidence, facts, startedAt, now);

  if (decision.kind === "issue" && decision.reason === "exchange") {
    const [recorded] = await db
      .insert(visitorPassExchanges)
      .values({
        leadId: decision.leadId,
        ...evidence.client,
        exchangedAt: now,
      })
      .onConflictDoNothing()
      .returning({ leadId: visitorPassExchanges.leadId });
    if (!recorded) {
      // Another request was first: the rules decide whether it was this one's.
      facts = await loadVisitorFacts(decision.leadId);
      decision = decideVisitor(evidence, facts, startedAt, now);
    }
  }
  if (decision.kind === "proven" && facts?.passSeenAt === null) {
    await db
      .update(leads)
      .set({ passSeenAt: now })
      .where(and(eq(leads.id, decision.leadId), isNull(leads.passSeenAt)));
  }
  if (decision.kind === "new" && decision.reason === "already-exchanged") {
    logger.error("Visitor id used by a second browser after its exchange", {
      leadId,
      exchangedAt: facts?.exchange?.at.toISOString() ?? null,
      sameNetwork: facts?.exchange?.networkHash === evidence.client.networkHash,
      sameBrowser: facts?.exchange?.browser === evidence.client.browser,
    });
  }
  return {
    decision,
    pass:
      decision.kind === "issue" && facts
        ? signVisitorPass({
            leadId: decision.leadId,
            version: facts.passVersion,
          })
        : null,
  };
}

/** The pass of a visitor whose identity the caller has just established. */
export async function issueVisitorPass(leadId: string): Promise<string | null> {
  const [row] = await db
    .select({ version: leads.passVersion })
    .from(leads)
    .where(eq(leads.id, leadId))
    .limit(1);
  return row ? signVisitorPass({ leadId, version: row.version }) : null;
}

/**
 * Whether the request proves it is this visitor. Before the start the lead id
 * can still come from a bare cookie, so only a valid pass counts; after it
 * every resolved visitor is proven.
 */
export async function isProvenVisitor(
  request: NextRequest | undefined,
  leadId: string,
): Promise<boolean> {
  if (await visitorPassStartedAt(new Date())) {
    return true;
  }
  const pass = readVisitorPass(
    request?.cookies.get(VISITOR_PASS_COOKIE_NAME)?.value,
  );
  if (pass?.leadId !== leadId.toLowerCase()) {
    return false;
  }
  const [row] = await db
    .select({ version: leads.passVersion })
    .from(leads)
    .where(eq(leads.id, leadId))
    .limit(1);
  return row?.version === pass.version;
}

/** Exchange records are of no use once the window has ended. */
export async function purgeEndedExchanges(
  startedAt: Date | null,
  now: Date,
): Promise<number> {
  if (!startedAt || now < bareIdWindowEnd(startedAt)) {
    return 0;
  }
  const removed = await db
    .delete(visitorPassExchanges)
    .returning({ leadId: visitorPassExchanges.leadId });
  return removed.length;
}

/**
 * Counts what would change if a visitor pass were required today. It decides
 * nothing: the bare lead id stays the visitor until `visitor_pass_start` is
 * set. One row per day in platform_kv (`visitor-watch:<day>`), without any id.
 * Goes together with the bare lead id.
 */

import "server-only";

import { eq, sql } from "drizzle-orm";
import { cookies, headers } from "next-vibe/ui/lib/headers";

import { LEAD_ID_COOKIE_NAME, VISITOR_PASS_COOKIE_NAME } from "@/env/constants";

import { platformKv } from "../../agent/cortex/db";
import { trackBackgroundWork } from "../../core/utils/background-work";
import { parseError } from "../../core/utils/parse-error";
import { db } from "../../database";
import { databaseFailureDiagnostics } from "../../database/error-diagnostics";
import { forwardedHttpClientIp } from "../../logger/http-client-address";
import type { EndpointLogger } from "../../logger/types";
import { Platform } from "../../platforms/platforms";
import { leads } from "./db";
import {
  decideVisitor,
  type VisitorClient,
  type VisitorDecision,
} from "./visitor-identity";
import { readVisitorPass } from "./visitor-pass";
import { loadVisitorFacts, visitorClient } from "./visitor-pass-store";

export const VISITOR_WATCH_PREFIX = "visitor-watch:";

/** Where the id came in: a page, an API call, `Bearer ####id`, a socket. */
type Entrance = "page" | "api" | "header" | "socket";

export interface WatchedVisitor {
  entrance: Entrance;
  /** The pass cookie as it was sent. */
  pass: string | undefined;
  bareLeadId: string | null;
  sessionUserId: string | null;
  /** The visitor today's check settled on. */
  leadId: string;
  client: VisitorClient;
  logger: EndpointLogger;
}

const DAY_MS = 24 * 60 * 60 * 1000;
const WRITE_AFTER_MS = 60_000;
/** Beyond this the day's memory starts over, and visitors count again. */
const MAX_REMEMBERED = 100_000;

/** Each visitor counts once a day per entrance, on every server process. */
const today = {
  day: "",
  counted: new Set<string>(),
  /** The first browser that sent a bare id without a pass. */
  browsers: new Map<string, string>(),
};

const dayOf = (now: Date): string => now.toISOString().slice(0, 10);

function isFirstToday(visitor: WatchedVisitor, now: Date): boolean {
  if (today.day !== dayOf(now) || today.counted.size >= MAX_REMEMBERED) {
    today.day = dayOf(now);
    today.counted.clear();
    today.browsers.clear();
  }
  const key = [
    visitor.entrance,
    visitor.leadId,
    visitor.bareLeadId ?? "",
    visitor.pass ? "pass" : "bare",
    visitor.sessionUserId ? "account" : "guest",
    visitor.client.browser,
  ].join("|");
  if (today.counted.has(key)) {
    return false;
  }
  today.counted.add(key);
  return true;
}

function describe(decision: VisitorDecision, visitor: WatchedVisitor): string {
  if (decision.kind === "new") {
    return `new-visitor.${decision.reason}`;
  }
  if (decision.kind === "proven") {
    return decision.leadId === visitor.leadId.toLowerCase()
      ? "unchanged.pass"
      : "other-visitor.pass";
  }
  if (decision.kind === "account" || visitor.sessionUserId) {
    return "unchanged.login";
  }
  const { browser } = visitor.client;
  const first = today.browsers.get(decision.leadId) ?? browser;
  today.browsers.set(decision.leadId, first);
  return first === browser ? "exchange" : "new-visitor.already-exchanged";
}

/** The rules as on the first day after the start, without recording anything. */
async function wouldBecome(
  visitor: WatchedVisitor,
  now: Date,
): Promise<string> {
  const pass = readVisitorPass(visitor.pass);
  const named = pass?.leadId ?? visitor.bareLeadId;
  const [facts, [lead]] = await Promise.all([
    named ? loadVisitorFacts(named) : null,
    db
      .select({ createdAt: leads.createdAt })
      .from(leads)
      .where(eq(leads.id, visitor.leadId))
      .limit(1),
  ]);
  const decision = decideVisitor({ ...visitor, pass }, facts, now, now);
  if (decision.kind === "proven" && facts?.passSeenAt === null) {
    await db
      .update(leads)
      .set({ passSeenAt: now })
      .where(eq(leads.id, decision.leadId));
  }
  const age =
    lead && now.getTime() - lead.createdAt.getTime() > DAY_MS
      ? "returning"
      : "new";
  return `${visitor.entrance}.${visitor.sessionUserId ? "account" : age}.${describe(decision, visitor)}`;
}

let waiting = new Map<string, number>();
let writeTimer: ReturnType<typeof setTimeout> | null = null;

/** Add what was counted to the row of the day. Servers add to the same row. */
export async function writeVisitorCounts(
  logger: EndpointLogger,
): Promise<void> {
  const counts = waiting;
  waiting = new Map();
  if (counts.size === 0) {
    return;
  }
  const value = JSON.stringify(Object.fromEntries(counts));
  try {
    await db
      .insert(platformKv)
      .values({ key: `${VISITOR_WATCH_PREFIX}${dayOf(new Date())}`, value })
      .onConflictDoUpdate({
        target: platformKv.key,
        set: {
          value: sql`(SELECT jsonb_object_agg(name, total)::text FROM (
            SELECT name, sum(n::int) AS total FROM (
              SELECT * FROM jsonb_each_text(${platformKv.value}::jsonb) AS a(name, n)
              UNION ALL SELECT * FROM jsonb_each_text(excluded.value::jsonb) AS b(name, n)
            ) AS both_sides GROUP BY name
          ) AS totals)`,
          updatedAt: new Date(),
        },
      });
  } catch (error) {
    for (const [name, count] of counts) {
      waiting.set(name, (waiting.get(name) ?? 0) + count);
    }
    logger.warn(
      "Visitor pass counts could not be saved, kept for the next try",
      databaseFailureDiagnostics(parseError(error)),
    );
  }
}

/** Count one visitor. Never rejects: today's check stands whatever happens. */
export async function countVisitor(
  visitor: WatchedVisitor,
  now = new Date(),
): Promise<void> {
  if (!isFirstToday(visitor, now)) {
    return;
  }
  try {
    const outcome = await wouldBecome(visitor, now);
    waiting.set(outcome, (waiting.get(outcome) ?? 0) + 1);
    writeTimer ??= setTimeout(() => {
      writeTimer = null;
      trackBackgroundWork(writeVisitorCounts(visitor.logger));
    }, WRITE_AFTER_MS);
  } catch (error) {
    visitor.logger.warn(
      "Visitor pass could not be compared with the lead id",
      databaseFailureDiagnostics(parseError(error)),
    );
  }
}

/** Beside today's check of a page or API request. */
export async function watchRequestVisitor({
  platform,
  headerLeadId,
  sessionUserId,
  leadId,
  logger,
}: {
  platform: Platform | undefined;
  headerLeadId: string | undefined;
  sessionUserId: string | null;
  leadId: string;
  logger: EndpointLogger;
}): Promise<void> {
  if (platform !== Platform.NEXT_PAGE && platform !== Platform.NEXT_API) {
    return;
  }
  const [jar, sent] = await Promise.all([cookies(), headers()]);
  await countVisitor({
    entrance: headerLeadId
      ? "header"
      : platform === Platform.NEXT_PAGE
        ? "page"
        : "api",
    pass: jar.get(VISITOR_PASS_COOKIE_NAME)?.value,
    bareLeadId: headerLeadId ?? jar.get(LEAD_ID_COOKIE_NAME)?.value ?? null,
    sessionUserId,
    leadId,
    client: visitorClient(
      forwardedHttpClientIp(sent),
      sent.get("user-agent") ?? "",
    ),
    logger,
  });
}

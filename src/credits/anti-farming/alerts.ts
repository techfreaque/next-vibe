/**
 * Burst alert: open a case when enforced subnet/ASN limit events
 * pile up (thresholds in ./config.ts). Rate limited by a `burst_alert` marker
 * row in anti_farming_events claimed under a shared PostgreSQL lock.
 *
 * Scoring: an enforced limit counts once per event (each one is a refusal),
 * a `related_pool_link` counts once per network. One busy network linking
 * hundreds of guests is one signal, not hundreds. Crawler user agents record
 * `crawler_pool_link` instead (related-pool.ts), which is never scored.
 */

import "server-only";

import { and, count, desc, eq, gte, inArray, sql } from "drizzle-orm";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import type { EndpointLogger } from "next-vibe/logger/types";

import { AlertKind } from "@/messenger/alert-cases/enum";

import type { SignupAlertFacts } from "./alert/facts";
import {
  BURST_ALERT_COOLDOWN_HOURS,
  BURST_ALERT_THRESHOLD,
  BURST_ALERT_WINDOW_MINUTES,
} from "./config";
import { type AntiFarmingEventKind, antiFarmingEvents } from "./db";

/** Networks listed in the case, the busiest first */
const TOP_NETWORKS = 10;

/** Enforced limits that count towards a burst */
export const BURST_EVENT_KINDS = [
  "subnet_account_limit",
  "subnet_signup_limit",
  "asn_account_limit",
  "ip_link_limit",
  "related_pool_link",
] as const satisfies readonly AntiFarmingEventKind[];

/** Burst kinds scored once per network instead of once per event */
export const PER_NETWORK_BURST_KINDS = [
  "related_pool_link",
] as const satisfies readonly AntiFarmingEventKind[];

export function isBurstEventKind(kind: AntiFarmingEventKind): boolean {
  return BURST_EVENT_KINDS.some((k) => k === kind);
}

/** Pure scoring of grouped (kind, network) rows, see the file header */
export function burstScore(
  rows: readonly {
    kind: AntiFarmingEventKind;
    subnet: string | null;
    events: number;
  }[],
): number {
  return rows.reduce(
    (sum, row) =>
      sum +
      (PER_NETWORK_BURST_KINDS.some((k) => k === row.kind) ? 1 : row.events),
    0,
  );
}

/** Pure decision: enough events, and no alert inside the cooldown */
export function shouldSendBurstAlert({
  eventsInWindow,
  lastAlertAt,
  now,
}: {
  eventsInWindow: number;
  lastAlertAt: Date | null;
  now: Date;
}): boolean {
  if (eventsInWindow < BURST_ALERT_THRESHOLD) {
    return false;
  }
  return (
    !lastAlertAt ||
    now.getTime() - lastAlertAt.getTime() >=
      BURST_ALERT_COOLDOWN_HOURS * 3_600_000
  );
}

/**
 * Check the window and raise the case when due.
 * @returns true when the case was raised
 */
export async function maybeSendBurstAlert(
  logger: EndpointLogger,
): Promise<boolean> {
  try {
    const windowStart = new Date(
      Date.now() - BURST_ALERT_WINDOW_MINUTES * 60_000,
    );
    const rows = await db
      .select({
        kind: antiFarmingEvents.kind,
        subnet: antiFarmingEvents.subnet,
        events: count(),
      })
      .from(antiFarmingEvents)
      .where(
        and(
          inArray(antiFarmingEvents.kind, [...BURST_EVENT_KINDS]),
          gte(antiFarmingEvents.createdAt, windowStart),
        ),
      )
      .groupBy(antiFarmingEvents.kind, antiFarmingEvents.subnet)
      .orderBy(desc(count()));
    const eventsInWindow = burstScore(rows);
    if (eventsInWindow < BURST_ALERT_THRESHOLD) {
      return false;
    }
    const claimed = await db.transaction(
      async (tx) => {
        await tx.execute(
          sql`SELECT pg_advisory_xact_lock(hashtextextended('anti-farming:burst-alert', 0))`,
        );
        // Take a fresh snapshot after acquiring the lock. Both HA nodes use
        // the primary's clock for the same rolling cooldown.
        const [clock] = await tx
          .select({
            lastAlertAt: sql`max(${antiFarmingEvents.createdAt})`.mapWith(
              antiFarmingEvents.createdAt,
            ),
            now: sql`statement_timestamp() AT TIME ZONE 'UTC'`.mapWith(
              antiFarmingEvents.createdAt,
            ),
          })
          .from(antiFarmingEvents)
          .where(eq(antiFarmingEvents.kind, "burst_alert"));
        if (
          !clock ||
          !shouldSendBurstAlert({
            eventsInWindow,
            lastAlertAt: clock.lastAlertAt,
            now: clock.now,
          })
        ) {
          return false;
        }
        await tx
          .insert(antiFarmingEvents)
          .values({ kind: "burst_alert", createdAt: clock.now });
        return true;
      },
      { isolationLevel: "read committed" },
    );
    if (!claimed) {
      return false;
    }

    const networkCount = new Set(
      rows.map(({ subnet }) => subnet).filter(Boolean),
    ).size;
    const facts: SignupAlertFacts = {
      about: "limits",
      signals: eventsInWindow,
      networks: networkCount,
      top: rows
        .slice(0, TOP_NETWORKS)
        .map(({ kind, subnet, events }) => ({ kind, network: subnet, events })),
    };
    // The case list reaches every report. This module runs on signup.
    const { AlertCasesRepository } =
      await import("@/messenger/alert-cases/repository");
    await AlertCasesRepository.raise(
      {
        kind: AlertKind.SIGNUPS,
        key: "limits",
        // Twice as many attempts are news, the next few are not.
        severity:
          1 + Math.floor(Math.log2(eventsInWindow / BURST_ALERT_THRESHOLD)),
        causes: ["limits"],
        facts,
      },
      logger,
    );
    const linkedPoolRows = rows.filter(
      ({ kind }) => kind === "related_pool_link",
    );
    const linkedPoolScore = burstScore(linkedPoolRows);
    const enforcedLimitScore = eventsInWindow - linkedPoolScore;
    const evidence = {
      eventsInWindow,
      threshold: BURST_ALERT_THRESHOLD,
      windowMinutes: BURST_ALERT_WINDOW_MINUTES,
      networkCount,
      dominantKind: rows[0]?.kind,
      dominantBucketEvents: rows[0]?.events ?? 0,
      refusalDetail: {
        linkedPoolScore,
        linkedPoolEvents: linkedPoolRows.reduce(
          (total, { events }) => total + events,
          0,
        ),
        enforcedLimitScore,
      },
    };
    if (enforcedLimitScore === 0) {
      logger.info(OperationalOutcome.RELATED_POOL_BURST_NOTIFIED, evidence);
    } else {
      logger.warn("Anti-farming burst alert", evidence);
    }
    return true;
  } catch (error) {
    logger.error("Anti-farming burst alert check failed", parseError(error));
    return false;
  }
}

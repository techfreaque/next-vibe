/**
 * Burst alert: mail the ops inboxes when enforced subnet/ASN limit events
 * pile up (thresholds in ./config.ts). Rate limited by a `burst_alert` marker
 * row in anti_farming_events claimed under a shared PostgreSQL lock.
 *
 * Scoring: an enforced limit counts once per event (each one is a refusal),
 * a `related_pool_link` counts once per network. One busy network linking
 * hundreds of guests is one signal, not hundreds. Crawler user agents record
 * `crawler_pool_link` instead (related-pool.ts): listed in the mail as
 * context, never scored.
 */

import "server-only";

import { and, count, desc, eq, gte, inArray, sql } from "drizzle-orm";
import { coreEnv } from "next-vibe/core/env";
import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { adminToolUrl } from "next-vibe/help-tool/shell/tool-url";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import type { EndpointLogger } from "next-vibe/logger/types";

import { getInternalMailLocale } from "@/messenger/internal-mail-locale";

import { scopedTranslation } from "../i18n";
import {
  BURST_ALERT_COOLDOWN_HOURS,
  BURST_ALERT_THRESHOLD,
  BURST_ALERT_WINDOW_MINUTES,
} from "./config";
import { type AntiFarmingEventKind, antiFarmingEvents } from "./db";
import { scopedTranslation as reportTranslation } from "./report/i18n";

/** Crawler cohorts listed in the mail (context only) */
const CRAWLER_COHORT_LINES = 10;

/** Ops inboxes only (platform system mail). Never a personal address. */
export const BURST_ALERT_RECIPIENTS = [
  "hi@unbottled.ai",
  "thea@unbottled.ai",
] as const;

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
 * Check the window and send one alert when due.
 * @returns true when an alert went out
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

    const crawlerRows = await db
      .select({ subnet: antiFarmingEvents.subnet, events: count() })
      .from(antiFarmingEvents)
      .where(
        and(
          eq(antiFarmingEvents.kind, "crawler_pool_link"),
          gte(antiFarmingEvents.createdAt, windowStart),
        ),
      )
      .groupBy(antiFarmingEvents.subnet)
      .orderBy(desc(count()))
      .limit(CRAWLER_COHORT_LINES);

    const locale = getInternalMailLocale();
    const { t } = scopedTranslation.scopedT(locale);
    const intlLocale = stableIntlLocale(locale);
    const numbers = new Intl.NumberFormat(intlLocale);
    const time = new Intl.DateTimeFormat(intlLocale, {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: "UTC",
    });
    const eventCount = numbers.format(eventsInWindow);
    const subject = `[unbottled anti-farming] ${t("burstOpsMail.subject", {
      count: eventCount,
      minutes: numbers.format(BURST_ALERT_WINDOW_MINUTES),
    })}`;
    const lines = rows.map(
      (row) =>
        `${numbers.format(row.events).padStart(4)}  ${row.kind.padEnd(22)} ${row.subnet ?? "-"}`,
    );
    const crawlerLines = crawlerRows.map(
      (row) =>
        `${numbers.format(row.events).padStart(4)}  ${row.subnet ?? "-"}`,
    );
    const body = [
      t("burstOpsMail.summary", {
        count: eventCount,
        date: `${time.format(windowStart)} UTC`,
        threshold: numbers.format(BURST_ALERT_THRESHOLD),
      }),
      t("burstOpsMail.scoring"),
      t("burstOpsMail.sharing"),
      "",
      t("burstOpsMail.heading"),
      ...lines,
      ...(crawlerLines.length > 0
        ? [
            "",
            t("burstOpsMail.crawler"),
            t("burstOpsMail.crawlerHeading"),
            ...crawlerLines,
          ]
        : []),
      "",
      t("burstOpsMail.next", {
        hours: numbers.format(BURST_ALERT_COOLDOWN_HOURS),
      }),
    ].join("\n");

    const { EmailSendingRepository } =
      await import("@/messenger/providers/email/smtp-client/email-sending/repository");
    const { CampaignType } = await import("@/messenger/accounts/enum");
    const { renderBurstAlertEmailHtml } =
      await import("./burst-alert-mail-html");
    const action = t("burstOpsMail.action");
    const label = reportTranslation.scopedT(locale).t("get.titleShort");
    const href = adminToolUrl(
      coreEnv.NEXT_PUBLIC_APP_URL,
      locale,
      "anti-farming-report",
    );
    const html = renderBurstAlertEmailHtml({
      subject,
      body,
      locale,
      action,
      buttons: [{ label, href }],
    });
    let sentCount = 0;
    for (const to of BURST_ALERT_RECIPIENTS) {
      const result = await EmailSendingRepository.sendEmail(
        {
          html,
          subject,
          text: [body, action, `${label}: ${href}`].join("\n\n"),
          toEmail: to,
          toName: to,
          locale,
          campaignType: CampaignType.SYSTEM,
          skipRateLimitCheck: true,
        },
        logger,
        locale,
      );
      if (result.success) {
        sentCount++;
      } else {
        logger.error("Anti-farming burst alert mail failed", {
          to,
          error: result.message,
        });
      }
    }
    const linkedPoolRows = rows.filter(
      ({ kind }) => kind === "related_pool_link",
    );
    const linkedPoolScore = burstScore(linkedPoolRows);
    const enforcedLimitScore = eventsInWindow - linkedPoolScore;
    const sent = sentCount > 0;
    const evidence = {
      eventsInWindow,
      threshold: BURST_ALERT_THRESHOLD,
      windowMinutes: BURST_ALERT_WINDOW_MINUTES,
      networkCount: new Set(rows.map(({ subnet }) => subnet).filter(Boolean))
        .size,
      dominantKind: rows[0]?.kind,
      dominantBucketEvents: rows[0]?.events ?? 0,
      crawlerNetworks: crawlerRows.length,
      sent,
      refusalDetail: {
        linkedPoolScore,
        linkedPoolEvents: linkedPoolRows.reduce(
          (total, { events }) => total + events,
          0,
        ),
        enforcedLimitScore,
        sentCount,
      },
    };
    if (
      enforcedLimitScore === 0 &&
      sentCount === BURST_ALERT_RECIPIENTS.length
    ) {
      logger.info(OperationalOutcome.RELATED_POOL_BURST_NOTIFIED, evidence);
    } else {
      logger.warn("Anti-farming burst alert", evidence);
    }
    return sent;
  } catch (error) {
    logger.error("Anti-farming burst alert check failed", parseError(error));
    return false;
  }
}

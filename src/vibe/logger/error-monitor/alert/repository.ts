import "server-only";

import { and, desc, eq, sql } from "drizzle-orm";

import { CampaignType } from "@/messenger/accounts/enum";

import { defaultLocale } from "../../../core/i18n/core/config";
import { ErrorResponseTypes } from "../../../core/route/response.schema";
import { parseError } from "../../../core/utils/parse-error";
import { db } from "../../../database";
import type { EndpointLogger } from "../../types";
import { errorLogs } from "../db";
import { errorLogAlertState } from "./db";

const ALERT_ID = "error-log-backlog";
const REMINDER_INTERVAL_MS = 24 * 60 * 60 * 1000;
const REARM_BELOW = 80;
const TOP_GROUPS_LIMIT = 10;
const ALERT_SENDER = "hi@unbottled.ai";
const ALERT_RECIPIENTS = [ALERT_SENDER, "thea@unbottled.ai"];

const GROUP_LABELS: [string, string][] = [
  ["[AI Stream] Upstream cost missing", "AI stream upstream billing"],
  [
    "[AI Stream] OpenUncensored host tariff unavailable",
    "AI stream upstream billing",
  ],
  [
    "[AI Stream] OpenUncensored token usage incomplete",
    "AI stream upstream billing",
  ],
  ["[AiStream] Setup failed", "AI stream setup"],
  ["[EventLoop] Elevated lag", "Server event loop lag"],
  ["[WS] Closed idle socket", "Idle WebSocket closed"],
  ["[client] [WS Client] Connection lost", "Client WebSocket connection lost"],
  ["[Proxy] Upstream returned an HTTP failure", "Upstream HTTP failure"],
  ["[Next] Server render error", "Server render error"],
  ["[client] Stream failed", "Client stream failed"],
  ["[client] Uncaught error", "Uncaught client error"],
  ["[client] Form validation blocked submit", "Form validation blocked submit"],
  ["[client] Error in submitForm", "Form submission error"],
  ["[client] Checkout returned canceled", "Checkout canceled"],
];

function errorGroupLabel(message: string): string {
  const match = GROUP_LABELS.find(([prefix]) => message.startsWith(prefix));
  return (
    match?.[1] ?? (message.startsWith("[client]") ? "Client log" : "Server log")
  );
}

export async function checkErrorLogAlert(
  threshold: number,
  logger: EndpointLogger,
  now = new Date(),
): Promise<void> {
  try {
    const groups = await db.transaction(async (tx) => {
      // Keep recovery and alert claims serialized across production runners.
      await tx.execute(
        sql`SELECT pg_advisory_xact_lock(hashtextextended(${ALERT_ID}, 0))`,
      );
      // Match the monitor's grouped view. Fingerprints distinguish samples
      // with different metadata even when they share the same message.
      const grouped = tx
        .select({
          message: errorLogs.message,
          fingerprint: sql<string>`min(${errorLogs.fingerprint})`.as(
            "fingerprint",
          ),
          occurrences: sql<number>`sum(${errorLogs.occurrences})`.as(
            "occurrences",
          ),
          rows: sql<number>`count(*)`.as("rows"),
        })
        .from(errorLogs)
        .where(eq(errorLogs.resolved, false))
        .groupBy(errorLogs.message)
        .as("groups");
      const topGroups = await tx
        .select({
          message: grouped.message,
          fingerprint: grouped.fingerprint,
          occurrences: sql<number>`${grouped.occurrences}`.mapWith(Number),
          unresolved: sql<number>`sum(${grouped.rows}) over ()`.mapWith(Number),
          totalOccurrences:
            sql<number>`sum(${grouped.occurrences}) over ()`.mapWith(Number),
        })
        .from(grouped)
        .orderBy(desc(grouped.occurrences), grouped.fingerprint)
        .limit(TOP_GROUPS_LIMIT);
      const unresolved = topGroups[0]?.unresolved ?? 0;

      if (unresolved < Math.min(REARM_BELOW, threshold)) {
        await tx
          .delete(errorLogAlertState)
          .where(eq(errorLogAlertState.id, ALERT_ID));
      }
      if (unresolved <= threshold) {
        return [];
      }

      const [last] = await tx
        .select({ at: errorLogAlertState.lastAttemptAt })
        .from(errorLogAlertState)
        .where(eq(errorLogAlertState.id, ALERT_ID));
      if (last && now.getTime() - last.at.getTime() < REMINDER_INTERVAL_MS) {
        return [];
      }

      // Persist before SMTP. If delivery is ambiguous, wait for the next
      // reminder window instead of risking duplicate mail.
      await tx
        .insert(errorLogAlertState)
        .values({ id: ALERT_ID, lastAttemptAt: now })
        .onConflictDoUpdate({
          target: errorLogAlertState.id,
          set: { lastAttemptAt: now },
        });
      return topGroups;
    });

    const totals = groups[0];
    if (!totals) {
      return;
    }

    const subject = `Error log above ${threshold}: ${totals.unresolved} unresolved`;
    const body = [
      `${totals.unresolved} unresolved error logs account for ${totals.totalOccurrences} occurrences.`,
      "",
      "Top groups by occurrences",
      ...groups.map(
        (group) =>
          `${group.occurrences}  ${errorGroupLabel(group.message)}  [${group.fingerprint}]`,
      ),
      "",
      "Admin report: vibe --hermes --thea error-logs",
    ].join("\n");

    const { BurstAlertMail } =
      await import("@/credits/anti-farming/burst-alert-mail");
    const { EmailSendingRepository } =
      await import("@/messenger/providers/email/smtp-client/email-sending/repository");
    let missingAccounts = 0;
    for (const [recipientIndex, toEmail] of ALERT_RECIPIENTS.entries()) {
      const result = await EmailSendingRepository.sendEmail(
        {
          jsx: BurstAlertMail({ subject, body }),
          subject,
          text: body,
          toEmail,
          toName: "",
          locale: defaultLocale,
          campaignType: CampaignType.SYSTEM,
          skipRateLimitCheck: true,
          singleAttempt: { fromEmail: ALERT_SENDER },
        },
        logger,
        defaultLocale,
      );
      if (!result.success) {
        logger.error("Error log alert mail failed", {
          recipientIndex,
          errorType: result.errorType,
        });
        if (result.errorType === ErrorResponseTypes.NOT_FOUND) {
          missingAccounts++;
        }
      }
    }

    // Retry a missing SMTP setup only when neither send reached SMTP.
    // A partial or ambiguous delivery keeps the shared cooldown.
    if (missingAccounts === ALERT_RECIPIENTS.length) {
      await db
        .delete(errorLogAlertState)
        .where(
          and(
            eq(errorLogAlertState.id, ALERT_ID),
            eq(errorLogAlertState.lastAttemptAt, now),
          ),
        );
    }
  } catch (error) {
    logger.error("Error log alert check failed", parseError(error));
  }
}

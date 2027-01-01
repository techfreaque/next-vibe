/**
 * Signup Reminder Repository
 *
 * Confirmation-first signup creates the account only when the email is
 * confirmed. About one in five email signups on prod stopped there (2026-11-19
 * to 11-23: 24 pending signups expired, none of them ever typed the code).
 * Each pending signup still open REMINDER_DELAY_MINUTES after its last email gets
 * ONE reminder: a fresh code and a link valid for a day. The reminder is
 * recorded as a REMINDER_SENT signup event (unique dedupe key), so a pending
 * signup is never reminded twice, even across overlapping runs.
 *
 * With a pendingId, an admin replaces a confirmation mail that a provider never
 * delivered: that one signup, whatever its age, once, and only while its last
 * mail is recorded as failed and no account exists.
 */

import "server-only";

import { setImmediate as yieldToEventLoop } from "node:timers/promises";

import { and, eq, gte, lt, notExists, sql } from "drizzle-orm";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { users } from "next-vibe/identity/user/db";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import type { EndpointLogger } from "next-vibe/logger/types";

import {
  type CheckLifecycleDomain,
  checkLifecycleDomain,
} from "@/leads/lifecycle/deliverability";
import { normalizeRecipientAddress } from "@/messenger/messages/recipient-delivery";
import { loadAutomatedMailSuppression } from "@/messenger/system-mailbox/suppression/automated-mail";

import { sendSignupReminder } from "../public/signup/confirmation-mail";
import { pendingSignups, signupEvents } from "../public/signup/db";
import { caseFoldedEmailSql } from "../public/signup/email-guard";
import { SignupEventType } from "../public/signup/event-type";
import { scopedTranslation as signupScopedTranslation } from "../public/signup/i18n";
import {
  isNotHeld,
  issueSignupChallenge,
  REMINDER_CONFIRMATION_TTL,
} from "../public/signup/pending";
import type {
  SignupReminderPostRequestOutput,
  SignupReminderPostResponseOutput,
} from "./definition";
import type { UserSignupReminderT } from "./i18n";
import {
  HOUR_MS,
  REMINDER_MAX_AGE_HOURS,
  REMINDER_RUN_INTERVAL_MS,
  reminderDedupeKey,
  reminderDueRange,
  undeliveredDedupeKey,
} from "./window";

export class SignupReminderRepository {
  static async sendDueReminders(
    data: SignupReminderPostRequestOutput,
    logger: EndpointLogger,
    t: UserSignupReminderT,
    checkDomain: CheckLifecycleDomain = checkLifecycleDomain,
  ): Promise<ResponseType<SignupReminderPostResponseOutput>> {
    try {
      const { sentAfter, sentBefore } = reminderDueRange(new Date());
      const due = await db
        .select()
        .from(pendingSignups)
        .where(
          and(
            eq(pendingSignups.bounced, false),
            isNotHeld,
            data.pendingId
              ? and(
                  eq(pendingSignups.id, data.pendingId),
                  eq(pendingSignups.deliveryFailed, true),
                )
              : and(
                  gte(pendingSignups.sentAt, sentAfter),
                  lt(pendingSignups.sentAt, sentBefore),
                ),
            notExists(
              db
                .select({ id: signupEvents.id })
                .from(signupEvents)
                .where(
                  data.pendingId
                    ? eq(
                        signupEvents.dedupeKey,
                        undeliveredDedupeKey(data.pendingId),
                      )
                    : and(
                        eq(signupEvents.pendingId, pendingSignups.id),
                        eq(signupEvents.type, SignupEventType.REMINDER_SENT),
                      ),
                ),
            ),
            // Signed up some other way in the meantime (new attempt, login).
            notExists(
              db
                .select({ id: users.id })
                .from(users)
                .where(
                  sql`${caseFoldedEmailSql()} = ${caseFoldedEmailSql(pendingSignups.email)}`,
                ),
            ),
          ),
        )
        .limit(data.batchSize);

      // A failed confirmation mail suppresses further automated mail. That
      // failure is why an admin names this signup; an address whose mailbox
      // refused us is still turned down by issueSignupChallenge.
      const loadSuppressed = async (
        rows: { email: string }[],
      ): Promise<Set<string>> =>
        data.pendingId
          ? new Set<string>()
          : await loadAutomatedMailSuppression(rows.map((row) => row.email));
      const blocked = await loadSuppressed(due);
      const eligible = await Promise.all(
        due.map(
          async (row) =>
            !blocked.has(normalizeRecipientAddress(row.email)) &&
            (await checkDomain(row.email)) === "reachable",
        ),
      );
      if (data.dryRun || due.length === 0) {
        const sendable = eligible.filter(Boolean).length;
        return success({
          candidates: due.length,
          sent: sendable,
          skipped: due.length - sendable,
          failed: 0,
        });
      }

      let sent = 0;
      let skipped = 0;
      let failed = 0;
      for (const [index, row] of due.entries()) {
        // Rendering can stay on the JS thread across resolved promises.
        if (index > 0) {
          await yieldToEventLoop();
        }
        // A delivery report can arrive while a different reminder is sent.
        if (
          !eligible[index] ||
          (await loadSuppressed([row])).has(
            normalizeRecipientAddress(row.email),
          )
        ) {
          skipped++;
          continue;
        }
        // Persist the claim before touching the mail provider. A delivery
        // attempt with an unknown outcome must remain claimed after a restart.
        const [claim] = await db
          .insert(signupEvents)
          .values({
            leadId: row.leadId,
            pendingId: row.id,
            type: SignupEventType.REMINDER_SENT,
            dedupeKey: data.pendingId
              ? undeliveredDedupeKey(row.id)
              : reminderDedupeKey(row.id),
          })
          .onConflictDoNothing({ target: signupEvents.dedupeKey })
          .returning({ id: signupEvents.id });
        if (!claim) {
          skipped++;
          continue;
        }

        const retryEligibleUntil = new Date(
          row.sentAt.getTime() + REMINDER_MAX_AGE_HOURS * HOUR_MS,
        );
        const lastRetryBoundary = new Date(
          retryEligibleUntil.getTime() - REMINDER_RUN_INTERVAL_MS,
        );
        const { t: signupT } = signupScopedTranslation.scopedT(row.locale);
        let deliveryFailure: { bounced: boolean; errorKey: string } | null =
          null;
        const issued = await issueSignupChallenge(
          row,
          row,
          row.signupIp,
          logger,
          signupT,
          async (...args) => {
            const delivery = await sendSignupReminder(...args);
            if (delivery.messageId === null) {
              deliveryFailure = {
                bounced: delivery.bounced,
                errorKey: delivery.errorKey,
              };
            }
            return delivery.messageId;
          },
          REMINDER_CONFIRMATION_TTL,
          data.pendingId ? undefined : lastRetryBoundary,
        );
        if (!issued.success) {
          // These failures occur before delivery, so the claim can be released.
          await db.delete(signupEvents).where(eq(signupEvents.id, claim.id));
          skipped++;
          if ("reminderRetryAt" in issued) {
            // The row stays eligible and the shared budget is rechecked by the
            // next due run. Neither a reminder nor a new challenge was sent.
            logger.info(OperationalOutcome.SIGNUP_REMINDER_DEFERRED, {
              pendingId: row.id,
              retryAt: issued.reminderRetryAt.toISOString(),
              retryEligibleUntil: retryEligibleUntil.toISOString(),
            });
            continue;
          }
          logger.warn("Signup reminder skipped", {
            pendingId: row.id,
            reason: issued.message,
            errorKey: issued.errorType.errorKey,
            phases: {
              claimReleased: true,
              lastMailAgeMs: Date.now() - row.sentAt.getTime(),
              retryEligibleUntil: retryEligibleUntil.toISOString(),
            },
          });
          continue;
        }
        if (issued.data.deliveryFailed) {
          logger.error("Signup reminder send failed", {
            pendingId: row.id,
            refusalDetail: deliveryFailure,
          });
          failed++;
        } else {
          sent++;
        }
      }

      logger.info("Signup reminders processed", {
        candidates: due.length,
        sent,
        skipped,
        failed,
      });
      return success({ candidates: due.length, sent, skipped, failed });
    } catch (error) {
      logger.error("Signup reminder run failed", parseError(error));
      return fail({
        message: t("post.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}

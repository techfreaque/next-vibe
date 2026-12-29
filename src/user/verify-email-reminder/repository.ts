/**
 * Verify-Email Reminder Repository
 * Free account credits need a verified email. Accounts that did not click the
 * signup link get ONE reminder a day later. Who is due follows from the account
 * alone: old enough, unverified and without a stored challenge. The challenge is
 * stored before the mail leaves, so a run that died is carried on by the next
 * one and nobody is mailed twice.
 */

import "server-only";

import {
  and,
  asc,
  eq,
  gte,
  inArray,
  lt,
  notExists,
  or,
  sql,
} from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { users } from "next-vibe/identity/user/db";
import { hasDeferredSignupEmail } from "next-vibe/identity/user/email-access";
import { UserDetailLevel } from "next-vibe/identity/user/enum";
import { UserRepository } from "next-vibe/identity/user/repository";
import type { EndpointLogger } from "next-vibe/logger/types";

import { emails, recipientDeliveryFailures } from "@/messenger/messages/db";

import { signupVerificationDeferredDomains } from "../public/signup/verification-deferred";
import { requestAccountChallenge } from "../public/verify-email/account-challenge";
import { accountEmailChallenges } from "../public/verify-email/db";
import type {
  VerifyEmailReminderPostRequestOutput,
  VerifyEmailReminderPostResponseOutput,
} from "./definition";
import type { UserVerifyEmailReminderT } from "./i18n";
import { HOUR_MS, RECENT_MAIL_GUARD_HOURS, reminderDueRange } from "./window";

/** Under the task's 5 min timeout with one paced send still in flight. */
const RUN_BUDGET_MS = 3 * 60_000;

export class VerifyEmailReminderRepository {
  static async sendDueReminders(
    data: VerifyEmailReminderPostRequestOutput,
    logger: EndpointLogger,
    t: UserVerifyEmailReminderT,
  ): Promise<ResponseType<VerifyEmailReminderPostResponseOutput>> {
    try {
      const { from, to } = reminderDueRange(new Date());
      const deferredDomains = signupVerificationDeferredDomains();
      const due = await db
        .select({
          id: users.id,
          email: users.email,
          locale: users.locale,
        })
        .from(users)
        .where(
          and(
            eq(users.emailVerified, false),
            notExists(
              db
                .select({ id: accountEmailChallenges.userId })
                .from(accountEmailChallenges)
                .where(
                  and(
                    eq(accountEmailChallenges.userId, users.id),
                    eq(accountEmailChallenges.email, users.email),
                  ),
                ),
            ),
            eq(users.isActive, true),
            eq(users.isBanned, false),
            // An address with a recorded delivery failure gets no automated
            // mail (recipient-delivery.ts). Picking it anyway made each run
            // log one "send failed" error per suppressed address, and the
            // deferred-signup accounts below are due every hour, so they
            // filled every batch again (prod E9H2jzwtraWK_OBw 2026-12-19
            // 13:42: 12 rows in one run).
            notExists(
              db
                .select({ email: recipientDeliveryFailures.email })
                .from(recipientDeliveryFailures)
                .where(
                  eq(
                    recipientDeliveryFailures.email,
                    sql`lower(btrim(${users.email}))`,
                  ),
                ),
            ),
            or(
              and(gte(users.createdAt, from), lt(users.createdAt, to)),
              hasDeferredSignupEmail(),
            ),
            deferredDomains.length
              ? sql`lower(split_part(${users.email}, '@', 2)) NOT IN (${sql.join(
                  deferredDomains.map((domain) => sql`${domain}`),
                  sql`, `,
                )})`
              : undefined,
          ),
        )
        .orderBy(asc(users.createdAt))
        .limit(data.batchSize);

      if (due.length === 0) {
        return success({ candidates: 0, sent: 0, skipped: 0, failed: 0 });
      }

      const recentlyMailed = new Set(
        (
          await db
            .select({ email: emails.recipientEmail })
            .from(emails)
            .where(
              and(
                inArray(
                  emails.recipientEmail,
                  due.map((u) => u.email),
                ),
                gte(
                  emails.createdAt,
                  new Date(Date.now() - RECENT_MAIL_GUARD_HOURS * HOUR_MS),
                ),
              ),
            )
        ).map((row) => row.email.toLowerCase()),
      );

      let sent = 0;
      let skipped = 0;
      let failed = 0;

      // Mail leaves at each destination group's pace (smtp-client
      // send-pace.ts: 5 a minute to Microsoft consumer addresses), so a big
      // batch can outlast the task timeout. Stop starting sends after the
      // run budget; the rest stays due for the next hourly run.
      const stopAt = Date.now() + RUN_BUDGET_MS;
      let deferred = 0;
      for (const user of due) {
        if (Date.now() >= stopAt) {
          deferred++;
          continue;
        }
        if (recentlyMailed.has(user.email.toLowerCase())) {
          skipped++;
          continue;
        }
        const locale: CountryLanguage = user.locale;
        if (data.dryRun) {
          sent++;
          continue;
        }
        const account = await UserRepository.getUserById(
          user.id,
          UserDetailLevel.STANDARD,
          locale,
          logger,
        );
        if (!account.success || account.data.emailVerified) {
          skipped++;
          continue;
        }
        const result = await requestAccountChallenge(
          account.data,
          "notice",
          locale,
          logger,
        );
        if (result.success && result.data === "existing") {
          skipped++;
        } else if (
          !result.success &&
          result.errorType.errorKey ===
            ErrorResponseTypes.TOO_MANY_REQUESTS.errorKey
        ) {
          // Held back by the send pace: the user stays due for the next run.
          deferred++;
        } else if (result.success) {
          sent++;
        } else {
          logger.error("Verify reminder send failed", {
            userId: user.id,
            error: result.message,
          });
          failed++;
        }
      }

      logger.info("Verify reminders processed", {
        candidates: due.length,
        sent,
        skipped,
        failed,
        deferred,
        dryRun: data.dryRun,
      });
      return success({ candidates: due.length, sent, skipped, failed });
    } catch (error) {
      logger.error("Verify reminder run failed", parseError(error));
      return fail({
        message: t("post.errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}

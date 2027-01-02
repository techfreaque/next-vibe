/**
 * Verify-email repository.
 * - token present: verify (public, idempotent) and flip users.emailVerified,
 *   or, for an email-change link, swap the pending address in
 * - no token: reserve the shared challenge for a session notice or manual resend
 */

import "server-only";

import { and, eq, exists, inArray, ne, sql } from "drizzle-orm";
import {
  type CountryLanguage,
  defaultLocale,
} from "next-vibe/core/i18n/core/config";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { leads, userLeadLinks } from "next-vibe/identity/lead/db";
import { users } from "next-vibe/identity/user/db";
import {
  markHttpRefusalReported,
  withRouteFailureSource,
} from "next-vibe/logger/security-event";
import type { EndpointLogger } from "next-vibe/logger/types";

import { contacts } from "@/contact/db";
import { scopedTranslation as newsletterConfirmTranslation } from "@/newsletter/confirm/i18n";
import {
  availableCreditBalance,
  newsletterCreditReceipt,
} from "@/newsletter/confirm/receipt";
import { readNewsletterCreditBalance } from "@/newsletter/credit-bonus/balance";
import { NewsletterCreditBonus } from "@/newsletter/enum";
import { FREE_CREDIT_ALLOWANCE } from "@/products/constants";

import { passwordResets } from "../reset-password/db";
import { caseFoldedEmailSql } from "../signup/email-guard";
import { isSignupVerificationDeferred } from "../signup/verification-deferred";
import {
  isUndeliverableAddress,
  requestAccountChallenge,
} from "./account-challenge";
import { accountEmailChallenges } from "./db";
import type {
  VerifyEmailPostRequestOutput,
  VerifyEmailPostResponseOutput,
} from "./definition";
import { sendEmailChangedNotice } from "./email-changed";
import type { VerifyEmailT } from "./i18n";
import {
  getTokenIssuedAt,
  isValidEmailChangeToken,
  isValidVerificationToken,
  peekTokenUserId,
} from "./token";

export class VerifyEmailRepository {
  static async handle(
    data: VerifyEmailPostRequestOutput,
    user: JwtPayloadType,
    logger: EndpointLogger,
    t: VerifyEmailT,
    locale: CountryLanguage,
    deliver?: Parameters<typeof requestAccountChallenge>[4],
  ): Promise<ResponseType<VerifyEmailPostResponseOutput>> {
    try {
      if (data.token) {
        return await VerifyEmailRepository.verify(data.token, logger, t, {
          user,
          locale,
        });
      }
      if (user.isPublic) {
        return fail({
          message: t("errors.needLogin"),
          errorType: ErrorResponseTypes.UNAUTHORIZED,
        });
      }
      const [row] = await db
        .select({
          email: users.email,
          verified: users.emailVerified,
          privateName: users.privateName,
        })
        .from(users)
        .where(eq(users.id, user.id))
        .limit(1);
      if (!row) {
        return fail({
          message: t("errors.userNotFound"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      // The address is known to take no mail: that is its state, not a failure
      // of this request (prod mg2cMIox5wgwsapI: a 500 on every page load).
      const undeliverable = row.verified
        ? null
        : isSignupVerificationDeferred(row.email)
          ? "verify-email-domain-deferred"
          : (await isUndeliverableAddress(row.email))
            ? "verify-email-address-undeliverable"
            : null;
      if (undeliverable) {
        const message = t("accountChallenge.undeliverable", {
          email: row.email,
        });
        if (data.notice) {
          return success({ verified: false, email: row.email, message });
        }
        const domain =
          row.email.slice(row.email.lastIndexOf("@") + 1).toLowerCase() ||
          "unknown";
        logger.info(
          "Verification resend refused for an undeliverable address",
          {
            domain,
            reason: undeliverable,
          },
        );
        const refusal = withRouteFailureSource(
          fail({ message, errorType: ErrorResponseTypes.CONFLICT }),
          "handler-result",
          undeliverable,
          { domain },
        );
        markHttpRefusalReported(refusal);
        return refusal;
      }
      if (!row.verified) {
        const issued = await requestAccountChallenge(
          { ...row, id: user.id, leadId: user.leadId },
          data.notice ? "notice" : "resend",
          locale,
          logger,
          deliver,
        );
        if (!issued.success) {
          return issued;
        }
      }
      return success({
        verified: row.verified,
        email: row.email,
        message: row.verified
          ? t("success.alreadyVerified")
          : t("success.sent"),
      });
    } catch (error) {
      logger.error("Email verification failed", parseError(error));
      return fail({
        message: t("errors.failed"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  static async verify(
    token: string,
    logger: EndpointLogger,
    t: VerifyEmailT,
    viewer?: { user: JwtPayloadType; locale: CountryLanguage },
  ): Promise<ResponseType<VerifyEmailPostResponseOutput>> {
    const claimedId = peekTokenUserId(token);
    const invalid = (): ResponseType<VerifyEmailPostResponseOutput> =>
      fail({
        message: t("errors.invalidToken"),
        errorType: ErrorResponseTypes.INVALID_TOKEN_ERROR,
      });
    if (!claimedId || !/^[0-9a-f-]{36}$/i.test(claimedId)) {
      return invalid();
    }
    const [row] = await db
      .select({
        id: users.id,
        email: users.email,
        verified: users.emailVerified,
        pendingEmail: users.pendingEmail,
      })
      .from(users)
      .where(eq(users.id, claimedId))
      .limit(1);
    if (!row) {
      return invalid();
    }
    const issuedAt = getTokenIssuedAt(token);
    const isChallenge = isValidVerificationToken(
      token,
      row.id,
      row.email,
      Date.now(),
      "account-challenge",
    );
    if (!isChallenge && !isValidVerificationToken(token, row.id, row.email)) {
      const { pendingEmail } = row;
      if (
        pendingEmail &&
        isValidEmailChangeToken(token, row.id, row.email, pendingEmail)
      ) {
        return await VerifyEmailRepository.completeEmailChange(
          { id: row.id, oldEmail: row.email, newEmail: pendingEmail },
          logger,
          t,
        );
      }
      return invalid();
    }
    if (!row.verified || isChallenge) {
      // Newly issued links must still belong to the current dispatch.
      // Older verification and email-change links retain their original semantics.
      const activeChallenge =
        isChallenge && issuedAt
          ? exists(
              db
                .select({ id: accountEmailChallenges.userId })
                .from(accountEmailChallenges)
                .where(
                  and(
                    eq(accountEmailChallenges.userId, row.id),
                    eq(accountEmailChallenges.email, row.email),
                    eq(accountEmailChallenges.sentAt, issuedAt),
                    eq(accountEmailChallenges.deliveryFailed, false),
                    eq(accountEmailChallenges.bounced, false),
                  ),
                ),
            )
          : undefined;
      const [updated] = await db
        .update(users)
        .set({
          emailVerified: true,
          emailVerificationDeferredFor: null,
          updatedAt: row.verified ? undefined : new Date(),
        })
        .where(
          and(
            eq(users.id, row.id),
            eq(users.email, row.email),
            activeChallenge,
          ),
        )
        .returning({ id: users.id });
      if (!updated) {
        return invalid();
      }
      logger.debug("Email verified", { userId: row.id });
    }
    // Newsletter ticked at signup: this link is its double opt-in too
    let newsletterConfirmed = false;
    if (issuedAt) {
      const { NewsletterConfirmRepository } =
        await import("@/newsletter/confirm/repository");
      newsletterConfirmed =
        await NewsletterConfirmRepository.confirmForVerifiedAccount(
          { userId: row.id, email: row.email, linkIssuedAt: issuedAt },
          logger,
        );
    }
    const user = viewer?.user;
    const locale = viewer?.locale ?? defaultLocale;
    const ownsAccount = user && !user.isPublic && user.id === row.id;
    const balance = ownsAccount
      ? await readNewsletterCreditBalance(
          user,
          locale,
          logger,
          !row.verified || newsletterConfirmed,
        )
      : null;
    const { t: newsletterT } = newsletterConfirmTranslation.scopedT(locale);
    const creditReceipt = newsletterConfirmed
      ? `${newsletterT("widget.confirmedTitle")}. ${newsletterCreditReceipt(
          locale,
          {
            creditBonus: ownsAccount
              ? balance
                ? balance.applied
                  ? NewsletterCreditBonus.ACTIVE
                  : NewsletterCreditBonus.UNAVAILABLE
                : null
              : NewsletterCreditBonus.ACCOUNT_REQUIRED,
            bonusCredits: FREE_CREDIT_ALLOWANCE.newsletterBonus,
            balance: balance?.total ?? null,
          },
        )}`
      : balance
        ? availableCreditBalance(locale, balance.total)
        : undefined;
    return success({
      verified: true,
      email: row.email,
      creditReceipt,
      message: row.verified
        ? t("success.alreadyVerified")
        : t("success.verified"),
    });
  }

  /**
   * The link mailed to the pending address was clicked: that inbox is proven,
   * so it becomes the account email (verified). The address is re-checked:
   * another account may use it. Only this inbox learns that, never the person
   * who typed the address into the settings.
   */
  static async completeEmailChange(
    change: { id: string; oldEmail: string; newEmail: string },
    logger: EndpointLogger,
    t: VerifyEmailT,
  ): Promise<ResponseType<VerifyEmailPostResponseOutput>> {
    const { id, oldEmail, newEmail } = change;
    const outcome = await db.transaction(async (tx) => {
      // The lock signup takes for the same address: a signup and a change (or
      // two changes) can never both claim it.
      await tx.execute(
        sql`SELECT pg_advisory_xact_lock(hashtextextended(${`signup:account:${newEmail.trim().toLowerCase()}`}, 0))`,
      );
      // Only while this exact change is still the pending one: of two
      // simultaneous clicks one gets the row, the other finds nothing.
      const stillPending = and(
        eq(users.id, id),
        eq(users.email, oldEmail),
        eq(users.pendingEmail, newEmail),
      );
      const [taken] = await tx
        .select({ id: users.id })
        .from(users)
        .where(
          and(
            eq(caseFoldedEmailSql(), newEmail.trim().toLowerCase()),
            ne(users.id, id),
          ),
        )
        .limit(1);
      if (taken) {
        await tx
          .update(users)
          .set({ pendingEmail: null, updatedAt: new Date() })
          .where(stillPending);
        return "taken" as const;
      }
      const [account] = await tx
        .update(users)
        .set({
          email: newEmail,
          credentialsChangedAt: sql`now()`,
          pendingEmail: null,
          emailVerified: true,
          emailVerificationDeferredFor: null,
          updatedAt: new Date(),
        })
        .where(stillPending)
        .returning({ name: users.privateName, locale: users.locale });
      if (!account) {
        return "stale" as const;
      }
      // A reset link already mailed to the old inbox must not open the account.
      await tx.delete(passwordResets).where(eq(passwordResets.userId, id));
      // Support answers go to the ticket's address and customer mails are
      // matched by it, so the account's tickets follow the account.
      await tx
        .update(contacts)
        .set({ email: newEmail })
        .where(
          and(
            eq(contacts.userId, id),
            eq(caseFoldedEmailSql(contacts.email), oldEmail.toLowerCase()),
          ),
        );
      return account;
    });
    if (outcome === "taken") {
      logger.info("Email change dropped: address belongs to another account", {
        userId: id,
      });
      return fail({
        message: t("errors.emailTaken"),
        errorType: ErrorResponseTypes.CONFLICT,
      });
    }
    if (outcome === "stale") {
      return fail({
        message: t("errors.invalidToken"),
        errorType: ErrorResponseTypes.INVALID_TOKEN_ERROR,
      });
    }
    // Move the account's own lead that carries the old address. A lead row
    // that already owns the new one (leads_email_unique) wins; non-fatal.
    await db
      .update(leads)
      .set({ email: newEmail, updatedAt: new Date() })
      .where(
        and(
          eq(leads.email, oldEmail),
          inArray(
            leads.id,
            db
              .select({ id: userLeadLinks.leadId })
              .from(userLeadLinks)
              .where(eq(userLeadLinks.userId, id)),
          ),
        ),
      )
      .catch((leadUpdateErr) => {
        const msg = parseError(leadUpdateErr).message;
        if (msg.includes("leads_email_unique")) {
          logger.warn("Lead email update skipped: address owned by a lead", {
            userId: id,
          });
        } else {
          logger.error("Failed to cascade email change to lead", {
            userId: id,
            error: msg,
          });
        }
      });
    logger.info("Email change completed", { userId: id });
    await sendEmailChangedNotice(
      { userId: id, oldEmail, newEmail, ...outcome },
      logger,
    );
    return success({
      verified: true,
      emailChanged: true,
      email: newEmail,
      message: t("success.emailChanged", { email: newEmail }),
    });
  }
}

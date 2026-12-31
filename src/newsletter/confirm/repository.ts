/**
 * Newsletter Confirm Repository
 * Double opt-in: flips confirmedAt when the mailed token comes back.
 */

import "server-only";

import { and, desc, eq, isNotNull, isNull, lte, sql } from "drizzle-orm";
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
import { users } from "next-vibe/identity/user/db";
import { withRouteFailureSource } from "next-vibe/logger/security-event";
import type { EndpointLogger } from "next-vibe/logger/types";

import { resolveRelatedFreePool } from "@/credits/anti-farming/related-pool";
import { signedUpInWave } from "@/credits/anti-farming/signup-waves/members";
import { FREE_CREDIT_ALLOWANCE } from "@/products/constants";

import {
  ownsNewsletterSubscription,
  readNewsletterCreditBalance,
} from "../credit-bonus/balance";
import { newsletterSubscriptions } from "../db";
import { NewsletterCreditBonus, NewsletterSubscriptionStatus } from "../enum";
import type {
  ConfirmPostRequestOutput,
  ConfirmPostResponseOutput,
} from "./definition";
import type { NewsletterConfirmT } from "./i18n";

export class NewsletterConfirmRepository {
  static async confirm(
    data: ConfirmPostRequestOutput,
    user: JwtPayloadType,
    logger: EndpointLogger,
    t: NewsletterConfirmT,
    locale: CountryLanguage = defaultLocale,
  ): Promise<ResponseType<ConfirmPostResponseOutput>> {
    try {
      const [subscription] = await db
        .select({
          id: newsletterSubscriptions.id,
          email: newsletterSubscriptions.email,
          confirmedAt: newsletterSubscriptions.confirmedAt,
          status: newsletterSubscriptions.status,
          userId: newsletterSubscriptions.userId,
          leadId: newsletterSubscriptions.leadId,
        })
        .from(newsletterSubscriptions)
        .where(eq(newsletterSubscriptions.confirmationToken, data.token))
        .limit(1);

      if (!subscription) {
        return withRouteFailureSource(
          fail({
            message: t("post.errors.notFound.description"),
            errorType: ErrorResponseTypes.NOT_FOUND,
          }),
          "handler-result",
          "newsletter-token-unknown",
          await NewsletterConfirmRepository.describeUnknownToken(
            data.token,
            user,
          ),
        );
      }

      // A repeated click or a concurrent request must not repeat confirmation.
      let newlyConfirmed = false;
      if (!subscription.confirmedAt) {
        const now = new Date();
        const [updated] = await db
          .update(newsletterSubscriptions)
          .set({ confirmedAt: now, updatedAt: now })
          .where(
            and(
              eq(newsletterSubscriptions.id, subscription.id),
              isNull(newsletterSubscriptions.confirmedAt),
            ),
          )
          .returning({ id: newsletterSubscriptions.id });
        newlyConfirmed = updated !== undefined;
        if (newlyConfirmed) {
          logger.debug("Newsletter subscription confirmed", {
            subscriptionId: subscription.id,
          });
          await NewsletterConfirmRepository.markFunnelStep(
            subscription,
            logger,
          );
        }
      }

      const ownsSubscription =
        !user.isPublic &&
        (await ownsNewsletterSubscription(user.id, subscription));
      const balance =
        !user.isPublic && ownsSubscription
          ? await readNewsletterCreditBalance(
              user,
              locale,
              logger,
              newlyConfirmed,
            )
          : null;
      const applied =
        subscription.status === NewsletterSubscriptionStatus.SUBSCRIBED &&
        balance?.applied === true;

      return success({
        confirmed: true,
        email: subscription.email,
        alreadyConfirmed: !newlyConfirmed,
        creditBonus: user.isPublic
          ? NewsletterCreditBonus.ACCOUNT_REQUIRED
          : !ownsSubscription
            ? NewsletterCreditBonus.CLAIMED_ELSEWHERE
            : balance
              ? applied
                ? NewsletterCreditBonus.ACTIVE
                : NewsletterCreditBonus.UNAVAILABLE
              : null,
        bonusCredits: applied ? FREE_CREDIT_ALLOWANCE.newsletterBonus : 0,
        balance: balance?.total ?? null,
      });
    } catch (error) {
      logger.error("Newsletter confirmation failed", parseError(error));
      return fail({
        message: t("post.errors.internal.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
  /**
   * The one rule for who never confirms the newsletter in a second mail: an
   * account whose own address is confirmed. An account in a shared free pool
   * or of a signup wave still clicks the link, because each confirmation
   * unlocks bonus credits.
   */
  static async confirmsAtOnce(
    userId: string,
    logger: EndpointLogger,
  ): Promise<boolean> {
    const [account] = await db
      .select({ verified: users.emailVerified })
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);
    if (!account?.verified) {
      return false;
    }
    const member = `user:${userId}`;
    const pool = await resolveRelatedFreePool(member, logger);
    // An account that shares with nobody is its own pool.
    if (pool && pool.anchor !== member) {
      return false;
    }
    return !(await signedUpInWave(userId, logger));
  }

  /**
   * Confirms the subscription of a signed-in account for its own confirmed
   * address. False leaves it waiting for the click in its mail.
   */
  static async confirmOwnAddress(
    { userId, email }: { userId: string; email: string },
    logger: EndpointLogger,
  ): Promise<boolean> {
    const [account] = await db
      .select({ email: users.email })
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);
    if (
      account?.email.toLowerCase() !== email.toLowerCase() ||
      !(await NewsletterConfirmRepository.confirmsAtOnce(userId, logger))
    ) {
      return false;
    }
    return await NewsletterConfirmRepository.confirmForVerifiedAccount(
      { userId, email },
      logger,
    );
  }

  /**
   * Confirms the account's own subscription for its current, proven address.
   * A verification link passes the time it was issued: only a subscription
   * that existed by then was named in that email.
   * Returns whether the subscription is confirmed, including on repeat visits.
   */
  static async confirmForVerifiedAccount(
    {
      userId,
      email,
      linkIssuedAt,
    }: { userId: string; email: string; linkIssuedAt?: Date },
    logger: EndpointLogger,
  ): Promise<boolean> {
    const linkedSubscription = and(
      eq(newsletterSubscriptions.userId, userId),
      eq(sql`lower(${newsletterSubscriptions.email})`, email.toLowerCase()),
      eq(
        newsletterSubscriptions.status,
        NewsletterSubscriptionStatus.SUBSCRIBED,
      ),
      linkIssuedAt
        ? lte(newsletterSubscriptions.subscriptionDate, linkIssuedAt)
        : undefined,
    );
    const now = new Date();
    const confirmed = await db
      .update(newsletterSubscriptions)
      .set({ confirmedAt: now, updatedAt: now })
      .where(
        and(linkedSubscription, isNull(newsletterSubscriptions.confirmedAt)),
      )
      .returning({
        id: newsletterSubscriptions.id,
        userId: newsletterSubscriptions.userId,
        leadId: newsletterSubscriptions.leadId,
      });
    for (const subscription of confirmed) {
      logger.info(
        "Newsletter subscription confirmed via account verification",
        {
          subscriptionId: subscription.id,
          userId,
        },
      );
      await NewsletterConfirmRepository.markFunnelStep(subscription, logger);
    }
    if (confirmed.length > 0) {
      return true;
    }
    const [existing] = await db
      .select({ id: newsletterSubscriptions.id })
      .from(newsletterSubscriptions)
      .where(
        and(linkedSubscription, isNotNull(newsletterSubscriptions.confirmedAt)),
      )
      .limit(1);
    return existing !== undefined;
  }

  /**
   * Does the account hold a pending (unconfirmed) subscription for its email?
   * The verification email then says its link confirms the newsletter too.
   */
  static async hasPendingForAccount(
    userId: string,
    email: string,
  ): Promise<boolean> {
    const [row] = await db
      .select({ id: newsletterSubscriptions.id })
      .from(newsletterSubscriptions)
      .where(
        and(
          eq(newsletterSubscriptions.userId, userId),
          eq(sql`lower(${newsletterSubscriptions.email})`, email.toLowerCase()),
          eq(
            newsletterSubscriptions.status,
            NewsletterSubscriptionStatus.SUBSCRIBED,
          ),
          isNull(newsletterSubscriptions.confirmedAt),
        ),
      )
      .limit(1);
    return row !== undefined;
  }

  /** Growth funnel step (write-once on the journey) */
  private static async markFunnelStep(
    subscription: { userId: string | null; leadId: string | null },
    logger: EndpointLogger,
  ): Promise<void> {
    const { GrowthJourneyRepository } =
      await import("@/leads/growth/repository");
    const { FunnelStep } = await import("@/leads/growth/enum");
    await GrowthJourneyRepository.markStep(
      { userId: subscription.userId, leadId: subscription.leadId },
      FunnelStep.NEWSLETTER,
      logger,
    );
  }

  /**
   * How a token nobody holds compares with the caller's own open one. Tells a
   * link damaged on its way through the mail from a made-up or replaced token.
   * Neither token is recorded.
   */
  private static async describeUnknownToken(
    token: string,
    user: JwtPayloadType,
  ): Promise<{
    tokenLength: number;
    issuedShape: boolean;
    ownPendingToken: boolean;
    ownTokenLength: number | null;
    sharedPrefixLength: number | null;
    sameIgnoringCase: boolean | null;
  }> {
    const [own] = await db
      .select({ token: newsletterSubscriptions.confirmationToken })
      .from(newsletterSubscriptions)
      .where(
        and(
          user.isPublic
            ? eq(newsletterSubscriptions.leadId, user.leadId)
            : eq(newsletterSubscriptions.userId, user.id),
          isNull(newsletterSubscriptions.confirmedAt),
          isNotNull(newsletterSubscriptions.confirmationToken),
        ),
      )
      .orderBy(desc(newsletterSubscriptions.createdAt))
      .limit(1);
    const ownToken = own?.token ?? null;
    let shared = 0;
    for (const char of ownToken ?? "") {
      if (token[shared] !== char) {
        break;
      }
      shared += 1;
    }
    return {
      tokenLength: token.length,
      issuedShape: /^[\w-]{32}$/.test(token),
      ownPendingToken: ownToken !== null,
      ownTokenLength: ownToken?.length ?? null,
      sharedPrefixLength: ownToken ? shared : null,
      sameIgnoringCase: ownToken
        ? token.toLowerCase() === ownToken.toLowerCase()
        : null,
    };
  }
}

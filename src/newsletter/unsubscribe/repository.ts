/**
 * Newsletter Unsubscribe Repository
 * Handles newsletter unsubscription business logic
 */

import "server-only";

import { and, eq, ne, or } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { scopedTranslation as leadsScopedTranslation } from "next-vibe/identity/lead/i18n";
import { LeadsRepository } from "next-vibe/identity/lead/repository";
import type { EndpointLogger } from "next-vibe/logger/types";

import { LifecycleRepository } from "@/leads/lifecycle/repository";

import { db } from "../../vibe/database";
import { newsletterSubscriptions, platformNewsletterSubscription } from "../db";
import { NewsletterSubscriptionStatus } from "../enum";
import type {
  UnsubscribePostRequestOutput,
  UnsubscribePostResponseOutput,
} from "./definition";
import type { NewsletterUnsubscribeT } from "./i18n";

export class NewsletterUnsubscribeRepository {
  static async unsubscribe(
    data: UnsubscribePostRequestOutput,
    user: JwtPayloadType,
    locale: CountryLanguage,
    logger: EndpointLogger,
    t: NewsletterUnsubscribeT,
  ): Promise<ResponseType<UnsubscribePostResponseOutput>> {
    try {
      const result = await NewsletterUnsubscribeRepository.suppress({
        email: data.email,
        locale,
        logger,
      });
      if (result === "updated") {
        const { sendConfirmationSms, sendAdminNotificationSms } =
          await import("./sms");
        sendConfirmationSms(data, user, locale, logger).catch(
          (smsError: Error) =>
            logger.debug("Confirmation SMS failed but continuing", {
              smsError,
            }),
        );
        sendAdminNotificationSms(data, user, locale, logger).catch(
          (smsError: Error) =>
            logger.debug("Admin SMS failed but continuing", { smsError }),
        );
      }

      return success({ success: true, message: t("response.success") });
    } catch (error) {
      const parsedError = parseError(error);
      logger.error("Newsletter unsubscription failed", {
        error: parsedError.message,
        email: data.email,
      });

      return fail({
        message: t("errors.internal.detail", { error: parsedError.message }),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /**
   * Shared opt-out operation for public, one-click and admin routes.
   * Admin callers scope the write to an existing subscription ID.
   * Delivery belongs to the public caller, outside this operation.
   */
  static async suppress({
    email,
    locale,
    logger,
    subscriptionId,
  }: {
    email: string;
    locale: CountryLanguage;
    logger: EndpointLogger;
    subscriptionId?: string;
  }): Promise<"updated" | "unchanged"> {
    const where = subscriptionId
      ? and(
          eq(newsletterSubscriptions.id, subscriptionId),
          eq(newsletterSubscriptions.email, email),
        )
      : eq(newsletterSubscriptions.email, email);
    const now = new Date();
    const patch = {
      status: NewsletterSubscriptionStatus.UNSUBSCRIBED,
      marketingConsent: false,
      unsubscribedDate: now,
      updatedAt: now,
    };
    const mayChange = or(
      ne(
        newsletterSubscriptions.status,
        NewsletterSubscriptionStatus.UNSUBSCRIBED,
      ),
      eq(newsletterSubscriptions.marketingConsent, true),
    );
    const [updated] = await db
      .update(newsletterSubscriptions)
      .set(patch)
      .where(and(platformNewsletterSubscription, where, mayChange))
      .returning({ id: newsletterSubscriptions.id });

    if (!subscriptionId && !updated) {
      await db
        .insert(newsletterSubscriptions)
        .values({
          email,
          status: NewsletterSubscriptionStatus.UNSUBSCRIBED,
          marketingConsent: false,
          subscriptionDate: now,
          unsubscribedDate: now,
          source: "opt-out",
          createdAt: now,
          updatedAt: now,
        })
        .onConflictDoUpdate({
          target: newsletterSubscriptions.email,
          targetWhere: platformNewsletterSubscription,
          set: patch,
          setWhere: and(platformNewsletterSubscription, mayChange),
        });
    }

    const leadsT = leadsScopedTranslation.scopedT(locale).t;
    const leadResult =
      await LeadsRepository.updateLeadStatusOnNewsletterUnsubscribe(
        email,
        logger,
        leadsT,
      );
    if (!leadResult.success) {
      logger.error(
        "Failed to update lead status during newsletter unsubscribe",
        {
          errorType: leadResult.errorType,
          message: leadResult.message,
        },
      );
    }
    await LifecycleRepository.exitOnUnsubscribe(email, logger);
    return updated ? "updated" : "unchanged";
  }
}

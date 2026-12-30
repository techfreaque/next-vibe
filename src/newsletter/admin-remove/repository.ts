import "server-only";

import { and, eq } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { newsletterSubscriptions, platformNewsletterSubscription } from "../db";
import { NewsletterSubscriptionStatus } from "../enum";
import { NewsletterUnsubscribeRepository } from "../unsubscribe/repository";
import type { AdminRemoveInput, AdminRemoveOutput } from "./definition";
import { scopedTranslation } from "./i18n";

export async function removeNewsletterSubscription(
  data: AdminRemoveInput,
  locale: CountryLanguage,
  logger: EndpointLogger,
): Promise<ResponseType<AdminRemoveOutput>> {
  const { t } = scopedTranslation.scopedT(locale);
  if (!data.email && !data.subscriptionId) {
    return fail({
      message: t("emailRequired"),
      errorType: ErrorResponseTypes.VALIDATION_ERROR,
    });
  }
  try {
    const [subscription] = await db
      .select({
        id: newsletterSubscriptions.id,
        email: newsletterSubscriptions.email,
        name: newsletterSubscriptions.name,
        status: newsletterSubscriptions.status,
        marketingConsent: newsletterSubscriptions.marketingConsent,
      })
      .from(newsletterSubscriptions)
      .where(
        and(
          platformNewsletterSubscription,
          data.subscriptionId
            ? eq(newsletterSubscriptions.id, data.subscriptionId)
            : undefined,
          data.email
            ? eq(newsletterSubscriptions.email, data.email)
            : undefined,
        ),
      )
      .limit(1);
    if (!subscription) {
      return fail({
        message: t("missing"),
        errorType: ErrorResponseTypes.NOT_FOUND,
      });
    }

    const wouldRemove =
      subscription.status !== NewsletterSubscriptionStatus.UNSUBSCRIBED ||
      subscription.marketingConsent;
    const record = {
      subscriptionEmail: subscription.email,
      matchedSubscriptionId: subscription.id,
      subscriberName: subscription.name?.trim() || undefined,
    };
    if (data.dryRun) {
      return success({
        ...record,
        preview: true,
        wouldRemove,
        removed: false,
      });
    }
    const result = await NewsletterUnsubscribeRepository.suppress({
      email: subscription.email,
      locale,
      logger,
      subscriptionId: subscription.id,
    });
    return success({
      ...record,
      preview: false,
      wouldRemove,
      removed: result === "updated",
    });
  } catch (error) {
    logger.error("Newsletter admin removal failed", parseError(error));
    return fail({
      message: t("failed"),
      errorType: ErrorResponseTypes.INTERNAL_ERROR,
    });
  }
}

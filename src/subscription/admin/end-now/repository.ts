import "server-only";

import { eq } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserRole } from "next-vibe/identity/roles/enum";
import type { EndpointLogger } from "next-vibe/logger/types";

import { PaymentProvider } from "@/payment/enum";
import { getPaymentProvider } from "@/payment/providers";
import { StripeProvider } from "@/payment/providers/stripe/repository";
import { getWhopMembership } from "@/payment/providers/whop/api";
import { subscriptions } from "@/subscription/db";
import { SubscriptionStatus } from "@/subscription/enum";

import type {
  EndSubscriptionRequest,
  EndSubscriptionResponse,
} from "./definition";
import { isImmediatelyEnded, terminationPaymentId } from "./eligibility";
import { scopedTranslation } from "./i18n";

async function cancelRecurringMembership(
  provider: typeof PaymentProvider.STRIPE | typeof PaymentProvider.WHOP,
  membershipId: string,
  logger: EndpointLogger,
  locale: CountryLanguage,
): Promise<ResponseType<void>> {
  // A retry can find the provider already ended after a previous local write
  // failed. Check its current state before sending another cancel request.
  const { t } = scopedTranslation.scopedT(locale);
  try {
    if (provider === PaymentProvider.WHOP) {
      const membership = await getWhopMembership(membershipId);
      if (!membership.ok) {
        logger.error(
          "Whop membership lookup failed during immediate termination",
          {
            membershipId,
            status: membership.status,
            error: membership.message,
          },
        );
        return fail({
          message: t("errors.provider"),
          errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
        });
      }
      if (
        ["canceled", "expired", "completed"].includes(membership.data.status)
      ) {
        return success();
      }
    } else {
      const stripe = StripeProvider.getStripe();
      const membership = await stripe?.subscriptions.retrieve(membershipId);
      if (
        membership?.status === "canceled" ||
        membership?.status === "incomplete_expired"
      ) {
        return success();
      }
    }
    return await getPaymentProvider(provider).cancelSubscription(
      membershipId,
      logger,
      locale,
      false,
    );
  } catch (error) {
    logger.error("Provider request failed during immediate termination", {
      membershipId,
      provider,
      error: parseError(error),
    });
    return fail({
      message: t("errors.provider"),
      errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
    });
  }
}

export class EndSubscriptionRepository {
  static async run(
    data: EndSubscriptionRequest,
    user: JwtPrivatePayloadType,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<EndSubscriptionResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    if (!user.roles.includes(UserRole.ADMIN)) {
      return fail({
        message: t("errors.forbidden"),
        errorType: ErrorResponseTypes.FORBIDDEN,
      });
    }
    try {
      return await db.transaction(async (tx) => {
        // Serialize concurrent admins and pin the provider membership while
        // canceling it. A subscription row can be reused by a new checkout.
        const [row] = await tx
          .select({
            id: subscriptions.id,
            provider: subscriptions.provider,
            providerSubscriptionId: subscriptions.providerSubscriptionId,
            endedAt: subscriptions.endedAt,
            currentPeriodEnd: subscriptions.currentPeriodEnd,
          })
          .from(subscriptions)
          .where(eq(subscriptions.id, data.subscriptionId))
          .for("no key update");
        if (!row) {
          return fail({
            message: t("errors.notFound"),
            errorType: ErrorResponseTypes.NOT_FOUND,
          });
        }
        // Read payment evidence after acquiring the lock: a request that
        // waited must validate against the membership it actually locked.
        const [evidence] = await tx
          .select({
            paymentId: terminationPaymentId,
            alreadyEnded: isImmediatelyEnded(new Date()),
          })
          .from(subscriptions)
          .where(eq(subscriptions.id, row.id));
        if (
          evidence?.paymentId !== data.paymentId ||
          !row.providerSubscriptionId
        ) {
          return fail({
            message: t("errors.conflict"),
            errorType: ErrorResponseTypes.CONFLICT,
          });
        }

        if (evidence.alreadyEnded && row.endedAt) {
          return success({ endedSubscriptionId: row.id, endedAt: row.endedAt });
        }

        // NOWPayments plans are prepaid invoices with no recurring mandate.
        if (row.provider !== PaymentProvider.NOWPAYMENTS) {
          const canceled = await cancelRecurringMembership(
            row.provider,
            row.providerSubscriptionId,
            logger,
            locale,
          );
          if (!canceled.success) {
            return canceled;
          }
        }

        const canceledAt = new Date();
        const endedAt =
          row.currentPeriodEnd && row.currentPeriodEnd < canceledAt
            ? row.currentPeriodEnd
            : canceledAt;
        await tx
          .update(subscriptions)
          .set({
            status: SubscriptionStatus.CANCELED,
            cancelAtPeriodEnd: false,
            cancelAt: null,
            canceledAt,
            currentPeriodEnd: endedAt,
            endedAt,
            paymentFailedAt: null,
            gracePeriodEndsAt: null,
            updatedAt: canceledAt,
          })
          .where(eq(subscriptions.id, row.id));

        logger.info("Administrator ended a reversed subscription", {
          subscriptionId: row.id,
          paymentId: data.paymentId,
          adminUserId: user.id,
          provider: row.provider,
        });
        return success({ endedSubscriptionId: row.id, endedAt });
      });
    } catch (error) {
      logger.error("Could not end reversed subscription", {
        subscriptionId: data.subscriptionId,
        paymentId: data.paymentId,
        adminUserId: user.id,
        error: parseError(error),
      });
      return fail({
        message: t("errors.server"),
        errorType: ErrorResponseTypes.DATABASE_ERROR,
      });
    }
  }
}

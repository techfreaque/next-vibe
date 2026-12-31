import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  dayInTimeZone,
  FALLBACK_TIME_ZONE,
  isValidTimeZone,
} from "next-vibe/core/utils/time-zone";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserRole } from "next-vibe/identity/roles/enum";
import { UserRepository } from "next-vibe/identity/user/repository";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";
import { cookies } from "next-vibe/ui/lib/headers";
import { notFound } from "next-vibe/ui/lib/not-found";

import { CreditTransactionType } from "@/credits/enum";
import type { CreditsHistoryGetResponseOutput } from "@/credits/history/definition";
import { scopedTranslation as creditsTranslation } from "@/credits/i18n";
import { CreditRepository } from "@/credits/repository";
import { TIME_ZONE_COOKIE_NAME } from "@/env/constants";
import type { SubscriptionGetResponseOutput } from "@/subscription/definition";

export interface SubscriptionPageData {
  locale: CountryLanguage;
  user: JwtPayloadType;
  platform: Platform;
}

interface LoaderInput {
  locale: CountryLanguage;
  requireAuth?: boolean;
  searchParams: Record<string, string | string[] | undefined>;
}

export async function subscriptionLoader({
  locale,
  requireAuth,
  searchParams,
}: LoaderInput): Promise<SubscriptionPageData> {
  const logger = createEndpointLogger(false, locale);

  const userResponse = await UserRepository.getUserByAuth(
    {
      roles: [UserRole.PUBLIC, UserRole.CUSTOMER, UserRole.ADMIN] as const,
    },
    locale,
    logger,
  );
  if (!userResponse.success) {
    notFound();
  }
  const user = userResponse.data;
  const isAuthenticated = user && !user.isPublic && user.id;

  if (requireAuth && !isAuthenticated) {
    notFound();
  }

  // Handle NOWPayments success redirect.
  const getParam = (key: string): string | undefined => {
    const value = searchParams[key];
    return typeof value === "string" ? value : undefined;
  };

  const paymentType = getParam("type");
  const paymentStatus = getParam("payment");
  const callbackToken = getParam("cbtoken");
  // Stripe fills its Checkout Session placeholder. NOWPayments removes it
  // from its success URL. Stripe subscriptions are reconciled by webhooks.
  const isStripeSubscriptionRedirect =
    paymentType === "subscription" &&
    /^cs_(?:live|test)_[a-zA-Z0-9]+$/.test(getParam("session_id") ?? "");

  if (isAuthenticated && paymentStatus === "success" && callbackToken) {
    if (paymentType === "credits") {
      await CreditRepository.handleNowPaymentsCreditSuccessRedirect(
        callbackToken,
        user.id,
        locale,
        logger,
      );
    } else if (!isStripeSubscriptionRedirect) {
      const { SubscriptionRepository } =
        await import("@/subscription/repository");
      await SubscriptionRepository.handleNowPaymentsSuccessRedirect(
        callbackToken,
        user.id,
        locale,
        logger,
      );
    }
  }

  return {
    locale,
    user,
    platform: Platform.NEXT_PAGE,
  };
}

/** The plan from our own database; no call to a payment provider. */
export async function loadInitialSubscription(
  user: JwtPayloadType,
  locale: CountryLanguage,
): Promise<SubscriptionGetResponseOutput | null> {
  if (user.isPublic) {
    return null;
  }
  const { SubscriptionRepository } = await import("@/subscription/repository");
  const result = await SubscriptionRepository.getSubscription(
    user.id,
    createEndpointLogger(false, locale),
    locale,
    { syncWithProvider: false },
  );
  return result.success ? result.data : null;
}

const DAY_MS = 24 * 60 * 60 * 1000;

/** The newest ledger rows of this viewer. */
export async function loadInitialHistory(
  user: JwtPayloadType,
  locale: CountryLanguage,
  limit: number,
): Promise<CreditsHistoryGetResponseOutput | null> {
  const isAdmin = !user.isPublic && user.roles.includes(UserRole.ADMIN);
  const { t } = creditsTranslation.scopedT(locale);
  const result = await CreditRepository.getTransactionHistory(
    {
      // Without a target an admin gets the ledger lookup, not their own.
      targetUserId: isAdmin ? user.id : undefined,
      grouped: true,
      paginationInfo: { page: 1, limit },
    },
    user,
    createEndpointLogger(false, locale),
    t,
    locale,
  );
  return result.success ? result.data : null;
}

/** The viewer's own time zone, once their browser has told us. */
export async function readViewerTimeZone(): Promise<string | null> {
  const timeZone = (await cookies()).get(TIME_ZONE_COOKIE_NAME)?.value;
  return timeZone && isValidTimeZone(timeZone) ? timeZone : null;
}

/** What this viewer used from a day on, from the ledger. */
export async function loadCreditsUsed(
  user: JwtPayloadType,
  locale: CountryLanguage,
  since: "monthStart" | "last30Days",
): Promise<number | null> {
  const isAdmin = !user.isPublic && user.roles.includes(UserRole.ADMIN);
  const { t } = creditsTranslation.scopedT(locale);
  const timeZone = (await readViewerTimeZone()) ?? FALLBACK_TIME_ZONE;
  const now = new Date();
  const result = await CreditRepository.getTransactionHistory(
    {
      targetUserId: isAdmin ? user.id : undefined,
      from:
        since === "monthStart"
          ? `${dayInTimeZone(now, timeZone).slice(0, 8)}01`
          : dayInTimeZone(new Date(now.getTime() - 30 * DAY_MS), timeZone),
      timeZone,
      // A refunded pack or an expired balance also leaves the account, but
      // nobody used it.
      typeFilter: CreditTransactionType.USAGE,
      paginationInfo: { page: 1, limit: 1 },
    },
    user,
    createEndpointLogger(false, locale),
    t,
    locale,
  );
  return result.success ? (result.data.totals?.spent ?? null) : null;
}

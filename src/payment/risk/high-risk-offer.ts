import "server-only";

import { eq } from "drizzle-orm";
import { db } from "next-vibe/database";
import { users } from "next-vibe/identity/user/db";
import type { EndpointLogger } from "next-vibe/logger/types";

import { ipNetworkLookup } from "@/leads/geo/asn/lookup";
import type { ProductIds } from "@/products/repository-client";

import type { PaymentAttemptAmount } from "./attempt-activity";
import { loadCreditUsageBefore } from "./repository";
import {
  isExpensiveRiskOffer,
  isFreshAccountPlanOffer,
  isHighRiskOfferNetwork,
  mustDeclineHighRiskOffer,
} from "./rules";
import { loadSignupNetwork } from "./signup-evidence";

export interface HighRiskOfferEvaluation {
  declined: boolean;
  accountAgeMinutes: number | null;
  usageCredits: number | null;
  checkoutNetworkKind: string | null;
  signupNetworkKind: string | null;
}

export async function evaluateHighRiskOffer(
  offer: {
    userId: string;
    productId: ProductIds | null;
    prices: readonly PaymentAttemptAmount[];
    checkoutIp?: string | null;
  },
  observedAt: Date,
  logger: EndpointLogger,
): Promise<HighRiskOfferEvaluation> {
  if (!isExpensiveRiskOffer(offer.productId, offer.prices)) {
    return {
      declined: false,
      accountAgeMinutes: null,
      usageCredits: null,
      checkoutNetworkKind: null,
      signupNetworkKind: null,
    };
  }
  const lookup = await ipNetworkLookup(logger);
  const checkout = lookup(offer.checkoutIp);
  const signup = isHighRiskOfferNetwork(checkout.kind)
    ? null
    : await loadSignupNetwork(offer.userId, lookup);
  const network = isHighRiskOfferNetwork(checkout.kind)
    ? checkout
    : (signup ?? checkout);
  const [account] = await db
    .select({ createdAt: users.createdAt })
    .from(users)
    .where(eq(users.id, offer.userId))
    .limit(1);
  const accountAgeMinutes = account
    ? (observedAt.getTime() - account.createdAt.getTime()) / 60_000
    : null;
  if (
    !isHighRiskOfferNetwork(network.kind) &&
    !isFreshAccountPlanOffer(offer.productId, accountAgeMinutes)
  ) {
    return {
      declined: false,
      accountAgeMinutes,
      usageCredits: null,
      checkoutNetworkKind: checkout.kind,
      signupNetworkKind: signup?.kind ?? null,
    };
  }
  const usageCredits = await loadCreditUsageBefore(offer.userId, observedAt);
  const declined = mustDeclineHighRiskOffer({
    ...offer,
    networks: [network.kind],
    usageCredits,
    accountAgeMinutes,
  });
  return {
    declined,
    accountAgeMinutes,
    usageCredits,
    checkoutNetworkKind: checkout.kind,
    signupNetworkKind: signup?.kind ?? null,
  };
}

export async function shouldDeclineHighRiskOffer(
  offer: {
    userId: string;
    productId: ProductIds | null;
    prices: readonly PaymentAttemptAmount[];
    checkoutIp?: string | null;
  },
  observedAt: Date,
  logger: EndpointLogger,
): Promise<boolean> {
  return (await evaluateHighRiskOffer(offer, observedAt, logger)).declined;
}

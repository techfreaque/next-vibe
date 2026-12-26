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
  if (!isExpensiveRiskOffer(offer.productId, offer.prices)) {
    return false;
  }
  const lookup = await ipNetworkLookup(logger);
  const checkout = lookup(offer.checkoutIp);
  const network = isHighRiskOfferNetwork(checkout.kind)
    ? checkout
    : await loadSignupNetwork(offer.userId, lookup);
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
    return false;
  }
  return mustDeclineHighRiskOffer({
    ...offer,
    networks: [network.kind],
    usageCredits: await loadCreditUsageBefore(offer.userId, observedAt),
    accountAgeMinutes,
  });
}

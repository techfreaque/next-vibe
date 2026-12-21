import "server-only";

import type { EndpointLogger } from "next-vibe/logger/types";

import { ipNetworkLookup } from "@/leads/geo/asn/lookup";
import type { ProductIds } from "@/products/repository-client";

import type { PaymentAttemptAmount } from "./attempt-activity";
import { loadCreditUsageBefore } from "./repository";
import {
  isExpensiveRiskOffer,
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
  if (!isHighRiskOfferNetwork(network.kind)) {
    return false;
  }
  return mustDeclineHighRiskOffer({
    ...offer,
    networks: [network.kind],
    usageCredits: await loadCreditUsageBefore(offer.userId, observedAt),
  });
}

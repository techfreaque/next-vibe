/**
 * checkout.opened: a provider checkout was opened for a buyer (plan or
 * credit pack). Stored as a lead engagement so the funnel reads
 * pricing visit -> checkout opened -> paid per lead, and abandoned checkouts
 * split into "never attempted a payment" (row expired, no failure code) and
 * "declined" (failure code on the row). Best effort: a failed write is
 * logged and never blocks the checkout.
 */

import "server-only";

import { eq } from "drizzle-orm";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { leadEngagements, leads } from "next-vibe/identity/lead/db";
import { DeviceType, EngagementTypes } from "next-vibe/identity/lead/enum";
import { firstVisitorOf } from "next-vibe/identity/lead/first-visitor";
import type { EndpointLogger } from "next-vibe/logger/types";

import type { PaymentProviderValue } from "../enum";

/** Metadata keys of a CHECKOUT_OPENED engagement (analytics read them). */
export const CHECKOUT_OPENED_META = {
  kind: "kind",
  device: "device",
  provider: "provider",
  requestedProvider: "requestedProvider",
  productId: "productId",
  planId: "planId",
  interval: "interval",
  /** Plan paid once for 30 days with UPI instead of a subscription. */
  payOnce: "payOnce",
  quantity: "quantity",
  sessionId: "sessionId",
  userId: "userId",
} as const;

export interface CheckoutOpenedEvent {
  leadId: string;
  userId: string;
  kind: "subscription" | "credit_pack";
  provider: typeof PaymentProviderValue;
  requestedProvider: typeof PaymentProviderValue;
  productId: string;
  planId?: string;
  interval: string;
  payOnce?: boolean;
  quantity?: number;
  sessionId: string;
}

export function checkoutOpenedMetadata(
  event: CheckoutOpenedEvent,
): Record<string, string | number | boolean> {
  const meta: Record<string, string | number | boolean> = {
    [CHECKOUT_OPENED_META.kind]: event.kind,
    [CHECKOUT_OPENED_META.provider]: event.provider,
    [CHECKOUT_OPENED_META.requestedProvider]: event.requestedProvider,
    [CHECKOUT_OPENED_META.productId]: event.productId,
    [CHECKOUT_OPENED_META.interval]: event.interval,
    [CHECKOUT_OPENED_META.sessionId]: event.sessionId,
    [CHECKOUT_OPENED_META.userId]: event.userId,
  };
  if (event.planId) {
    meta[CHECKOUT_OPENED_META.planId] = event.planId;
  }
  if (event.payOnce) {
    meta[CHECKOUT_OPENED_META.payOnce] = true;
  }
  if (event.quantity !== undefined) {
    meta[CHECKOUT_OPENED_META.quantity] = event.quantity;
  }
  return meta;
}

export async function recordCheckoutOpened(
  event: CheckoutOpenedEvent,
  logger: EndpointLogger,
): Promise<void> {
  try {
    const [visitor] = await db
      .select({ device: leads.deviceType })
      .from(leads)
      .where(eq(leads.id, event.leadId))
      .limit(1);
    await db.insert(leadEngagements).values({
      leadId: await firstVisitorOf(event.leadId),
      engagementType: EngagementTypes.CHECKOUT_OPENED,
      metadata: {
        ...checkoutOpenedMetadata(event),
        [CHECKOUT_OPENED_META.device]: visitor?.device ?? DeviceType.UNKNOWN,
      },
    });
  } catch (error) {
    logger.error("Failed to record checkout.opened", parseError(error), {
      leadId: event.leadId,
      sessionId: event.sessionId,
    });
  }
}

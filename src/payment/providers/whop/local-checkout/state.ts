import "server-only";

import { and, eq, sql } from "drizzle-orm";
import { coreEnv } from "next-vibe/core/env";
import { db } from "next-vibe/database";
import { Environment } from "next-vibe/env/env-util";
import { z } from "zod";

import {
  RISK_HOLD_METADATA_KEY,
  RiskHoldState,
} from "../../../checkout/risk-hold";
import { paymentTransactions } from "../../../db";
import {
  CheckoutMode,
  PaymentProvider,
  PaymentStatus,
  type PaymentStatusValue,
} from "../../../enum";
import { getWhopCredentials } from "../config";
import { isLoopbackCheckoutOrigin, isWhopCheckoutId } from "./urls";

export interface WhopLocalCheckoutState {
  id: string;
  type: "credits" | "subscription";
  status: typeof PaymentStatusValue;
  paymentId: string | null;
}

export async function readWhopLocalCheckout(
  userId: string,
  id: string,
): Promise<WhopLocalCheckoutState | null> {
  if (
    coreEnv.NODE_ENV !== Environment.DEVELOPMENT ||
    getWhopCredentials().environment !== "sandbox" ||
    !isLoopbackCheckoutOrigin(new URL(coreEnv.NEXT_PUBLIC_APP_URL)) ||
    !isWhopCheckoutId(id)
  ) {
    return null;
  }
  const [checkout] = await db
    .select({
      mode: paymentTransactions.mode,
      metadata: paymentTransactions.metadata,
      status: paymentTransactions.status,
      paymentId: paymentTransactions.providerPaymentIntentId,
    })
    .from(paymentTransactions)
    .where(
      and(
        eq(paymentTransactions.provider, PaymentProvider.WHOP),
        eq(paymentTransactions.userId, userId),
        eq(paymentTransactions.providerSessionId, id),
      ),
    )
    .limit(1);
  if (!checkout) {
    return null;
  }
  const metadata = z
    .object({
      type: z.string().optional(),
      [RISK_HOLD_METADATA_KEY]: z.string().optional(),
    })
    .safeParse(checkout.metadata).data;
  const hold = metadata?.[RISK_HOLD_METADATA_KEY];
  // Whop keeps the checkout reusable after a declined card. The normal
  // webhook writes the decline to an attempt row linked to this checkout.
  const [decline] =
    checkout.status === PaymentStatus.PENDING &&
    hold !== RiskHoldState.HELD &&
    hold !== RiskHoldState.CAPTURED
      ? await db
          .select({ id: paymentTransactions.id })
          .from(paymentTransactions)
          .where(
            and(
              eq(paymentTransactions.provider, PaymentProvider.WHOP),
              eq(paymentTransactions.userId, userId),
              eq(paymentTransactions.status, PaymentStatus.FAILED),
              sql`${paymentTransactions.metadata}->>'checkoutSessionId' = ${id}`,
            ),
          )
          .limit(1)
      : [];
  return {
    id,
    type:
      checkout.mode === CheckoutMode.SUBSCRIPTION ||
      metadata?.type === "subscription"
        ? "subscription"
        : "credits",
    status: decline ? PaymentStatus.FAILED : checkout.status,
    paymentId: checkout.paymentId,
  };
}

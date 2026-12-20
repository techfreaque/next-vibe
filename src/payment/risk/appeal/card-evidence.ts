import "server-only";

import { parseError } from "next-vibe/core/utils/parse-error";
import type { EndpointLogger } from "next-vibe/logger/types";

import type { paymentTransactions } from "@/payment/db";
import { PaymentProvider } from "@/payment/enum";
import { getWhopPayment } from "@/payment/providers/whop/api";
import {
  loadStripeEvidence,
  loadWhopEvidence,
  stripeCardEvidence,
} from "@/payment/risk/provider-evidence";

type AppealPayment = Pick<
  typeof paymentTransactions.$inferSelect,
  "provider" | "providerPaymentIntentId"
>;

export async function loadRefundAppealCard(
  payment: AppealPayment,
  logger: EndpointLogger,
): Promise<{
  holderName: string;
  last4: string;
  issuerCountry: string;
} | null> {
  const { provider, providerPaymentIntentId: id } = payment;
  if (!id) {
    return null;
  }
  const stored =
    provider === PaymentProvider.WHOP
      ? (await loadWhopEvidence([id])).get(id)
      : provider === PaymentProvider.STRIPE
        ? await loadStripeEvidence(id)
        : undefined;
  const evidence =
    provider === PaymentProvider.STRIPE &&
    (!stored?.cardholderName || !stored.last4 || !stored.cardCountry)
      ? await loadStripeAppealCard(id, logger)
      : stored;
  let holderName = evidence?.cardholderName?.trim();
  let last4 = evidence?.last4;
  let issuerCountry = evidence?.cardCountry?.trim().toUpperCase();
  if (
    (!holderName || !last4 || !issuerCountry) &&
    provider === PaymentProvider.WHOP
  ) {
    const providerPayment = await getWhopPayment(id);
    if (!providerPayment.ok) {
      logger.error("Refund appeal could not load Whop card evidence", {
        status: providerPayment.status,
      });
      return null;
    }
    const card = providerPayment.data.payment_instrument?.card;
    holderName = providerPayment.data.billing_address?.name?.trim();
    last4 = card?.last4;
    issuerCountry = card?.issuing_country?.trim().toUpperCase();
  }
  return holderName &&
    last4 &&
    /^\d{4}$/u.test(last4) &&
    issuerCountry &&
    /^[A-Z]{2}$/u.test(issuerCountry)
    ? { holderName, last4, issuerCountry }
    : null;
}

async function loadStripeAppealCard(
  id: string,
  logger: EndpointLogger,
): ReturnType<typeof loadStripeEvidence> {
  const { StripeProvider } =
    await import("@/payment/providers/stripe/repository");
  try {
    const intent = await StripeProvider.getStripe()?.paymentIntents.retrieve(
      id,
      {
        expand: ["latest_charge"],
      },
    );
    const charge = intent?.latest_charge;
    return charge ? stripeCardEvidence(charge) : undefined;
  } catch (error) {
    logger.error("Refund appeal could not load Stripe card evidence", {
      error: parseError(error).name,
    });
    return undefined;
  }
}

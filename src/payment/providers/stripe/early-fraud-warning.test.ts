import { expect, spyOn, test } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";
import Stripe from "stripe";

import { paymentEnv } from "../../env";
import { STRIPE_EARLY_FRAUD_WARNING_EVENT, StripeProvider } from "./repository";

test("a signed Stripe early fraud warning names the payment, its reason and who refunds it", async () => {
  const stripe = new Stripe("sk_test_early_fraud_warning_fixture");
  const secret = "whsec_early_fraud_warning_fixture";
  const configured = paymentEnv.STRIPE_WEBHOOK_SECRET;
  const spy = spyOn(StripeProvider, "getStripe").mockReturnValue(stripe);
  paymentEnv.STRIPE_WEBHOOK_SECRET = secret;
  try {
    for (const actionable of [true, false]) {
      const payload = JSON.stringify({
        id: "evt_fixture",
        object: "event",
        type: STRIPE_EARLY_FRAUD_WARNING_EVENT,
        data: {
          object: {
            id: "issfr_fixture",
            object: "radar.early_fraud_warning",
            actionable,
            charge: "ch_fixture",
            created: 1_766_000_000,
            fraud_type: "made_with_stolen_card",
            livemode: false,
            payment_intent: "pi_fixture",
          },
        },
      });
      const result = await new StripeProvider().verifyWebhook(
        payload,
        await stripe.webhooks.generateTestHeaderStringAsync({
          payload,
          secret,
        }),
        createEndpointLogger(false, defaultLocale),
        defaultLocale,
      );
      expect(result).toMatchObject({
        success: true,
        data: {
          type: STRIPE_EARLY_FRAUD_WARNING_EVENT,
          data: {
            id: "issfr_fixture",
            payment_intent: "pi_fixture",
            reason: "made_with_stolen_card",
            issuerAlert: {
              type: "early_fraud_warning",
              autoRefunded: !actionable,
            },
          },
        },
      });
    }
  } finally {
    paymentEnv.STRIPE_WEBHOOK_SECRET = configured;
    spy.mockRestore();
  }
});

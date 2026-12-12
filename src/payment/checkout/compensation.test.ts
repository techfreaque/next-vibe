import { expect, mock, test } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  success,
} from "next-vibe/core/route/response.schema";
import type { EndpointLogger } from "next-vibe/logger/types";
import Stripe from "stripe";

import { CheckoutMode, PaymentProvider } from "../enum";
import { scopedTranslation } from "../i18n";

const sessionId = "checkout-session-fixture";
const dbError = Object.assign(new Error("transaction fixture details"), {
  code: "23503",
});
const expiryError = new Stripe.errors.StripeAPIError({
  message: "expiration fixture details",
  requestId: "request-fixture",
  statusCode: 503,
});
let expireFails = false;
const expire = mock(async (_sessionId: string): Promise<void> => {
  if (expireFails) {
    return Promise.reject(expiryError);
  }
});

mock.module("next-vibe/database", () => ({
  db: {
    select: () => ({
      from: () => ({
        where: () => ({
          limit: async () => [
            { email: "buyer@example.com", publicName: "Buyer" },
          ],
        }),
      }),
    }),
  },
}));
mock.module("../providers/index", () => ({
  getPaymentProvider: () => ({
    ensureCustomer: async () => success({ customerId: "customer-fixture" }),
  }),
}));
mock.module("../providers/stripe/admin", () => ({ stripeAdminTools: {} }));
mock.module("../providers/stripe/repository", () => ({
  StripeProvider: {
    getStripe: () => ({
      checkout: {
        sessions: { create: async () => ({ id: sessionId }), expire },
      },
    }),
  },
}));
mock.module("./transaction", () => ({
  ensureCheckoutTransaction: () => Promise.reject(dbError),
}));

test.each([false, true])(
  "checkout retains the transaction failure when expiration failure is %s",
  async (shouldFail) => {
    expireFails = shouldFail;
    expire.mockClear();
    const { PaymentRepository } = await import("../repository");
    const error = mock<EndpointLogger["error"]>();
    const logger: EndpointLogger = {
      error,
      info: mock(),
      warn: mock(),
      debug: mock(),
      vibe: mock(),
      isDebugEnabled: false,
    };
    const { t } = scopedTranslation.scopedT(defaultLocale);
    const result = await PaymentRepository.createPaymentSession(
      { mode: CheckoutMode.PAYMENT, priceId: "price-fixture" },
      {
        id: crypto.randomUUID(),
        leadId: crypto.randomUUID(),
        isPublic: false,
        roles: [],
      },
      t,
      logger,
      defaultLocale,
    );
    expect(result).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.INTERNAL_ERROR,
      message: t("create.errors.server.detail", { error: dbError.message }),
    });
    expect(expire).toHaveBeenCalledWith(sessionId);
    expect(error.mock.calls[0]).toEqual([
      "Failed to store transaction, expiring Stripe session",
      { databaseCode: "23503", driverFailure: undefined },
    ]);
    if (shouldFail) {
      expect(error.mock.calls[1]).toEqual([
        "Stripe checkout session could not be expired after transaction failure",
        {
          provider: PaymentProvider.STRIPE,
          status: 503,
          connectionFailed: false,
          recovered: false,
        },
      ]);
    }
    expect(error.mock.calls).toHaveLength(shouldFail ? 2 : 1);
  },
);

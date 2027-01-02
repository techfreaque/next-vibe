/**
 * openCheckoutWithFallback: a card provider that refuses to open a checkout
 * (prod 2026-11-27: Stripe "cannot currently make live charges") falls back
 * to the other enabled card provider, client errors pass through, and with
 * nothing left the buyer gets a clear message, never the raw provider error.
 */

import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { createEndpointLogger } from "next-vibe/logger/server";
import { describe, expect, it } from "vitest";

import { PaymentProvider, type PaymentProviderValue } from "../enum";
import { scopedTranslation } from "./i18n";
import { cardFallbacks, openCheckoutWithFallback } from "./open";

const logger = createEndpointLogger(false, "en-US");
const { t } = scopedTranslation.scopedT("en-US");

const STRIPE_PAUSED = "Your account cannot currently make live charges.";

function opener(
  results: Partial<
    Record<typeof PaymentProviderValue, ResponseType<{ url: string }>>
  >,
): {
  open: (
    provider: typeof PaymentProviderValue,
  ) => Promise<ResponseType<{ url: string }>>;
  calls: (typeof PaymentProviderValue)[];
} {
  const calls: (typeof PaymentProviderValue)[] = [];
  return {
    calls,
    open: (provider) => {
      calls.push(provider);
      return Promise.resolve(
        results[provider] ??
          fail({
            message: "unexpected provider",
            errorType: ErrorResponseTypes.INTERNAL_ERROR,
          }),
      );
    },
  };
}

describe("card fallbacks", () => {
  it("only swaps card providers that are enabled", () => {
    const all = [
      PaymentProvider.STRIPE,
      PaymentProvider.NOWPAYMENTS,
      PaymentProvider.WHOP,
    ];
    expect(cardFallbacks(PaymentProvider.STRIPE, all)).toEqual([
      PaymentProvider.WHOP,
    ]);
    expect(cardFallbacks(PaymentProvider.WHOP, all)).toEqual([
      PaymentProvider.STRIPE,
    ]);
    expect(
      cardFallbacks(PaymentProvider.STRIPE, [PaymentProvider.NOWPAYMENTS]),
    ).toEqual([]);
    // Crypto never switches to card silently.
    expect(cardFallbacks(PaymentProvider.NOWPAYMENTS, all)).toEqual([]);
  });
});

describe("openCheckoutWithFallback", () => {
  it("returns the requested provider's checkout", async () => {
    const { open, calls } = opener({
      [PaymentProvider.WHOP]: success({ url: "https://whop.test/a" }),
    });
    const result = await openCheckoutWithFallback({
      requested: PaymentProvider.WHOP,
      available: [PaymentProvider.WHOP, PaymentProvider.STRIPE],
      open,
      locale: "en-US",
      logger,
    });
    expect(result.success && result.data).toEqual({
      data: { url: "https://whop.test/a" },
      provider: PaymentProvider.WHOP,
      fellBackFrom: null,
    });
    expect(calls).toEqual([PaymentProvider.WHOP]);
  });

  it("falls back to Whop when Stripe refuses live charges", async () => {
    const { open, calls } = opener({
      [PaymentProvider.STRIPE]: fail({
        message: STRIPE_PAUSED,
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      }),
      [PaymentProvider.WHOP]: success({ url: "https://whop.test/b" }),
    });
    const result = await openCheckoutWithFallback({
      requested: PaymentProvider.STRIPE,
      available: [PaymentProvider.STRIPE, PaymentProvider.WHOP],
      open,
      locale: "en-US",
      logger,
    });
    expect(result.success && result.data.provider).toBe(PaymentProvider.WHOP);
    expect(result.success && result.data.fellBackFrom).toBe(
      PaymentProvider.STRIPE,
    );
    expect(calls).toEqual([PaymentProvider.STRIPE, PaymentProvider.WHOP]);
  });

  it("passes client errors through without trying another provider", async () => {
    const alreadySubscribed = fail({
      message: "already subscribed",
      errorType: ErrorResponseTypes.BAD_REQUEST,
    });
    const { open, calls } = opener({
      [PaymentProvider.STRIPE]: alreadySubscribed,
    });
    const result = await openCheckoutWithFallback({
      requested: PaymentProvider.STRIPE,
      available: [PaymentProvider.STRIPE, PaymentProvider.WHOP],
      open,
      locale: "en-US",
      logger,
    });
    expect(result).toEqual(alreadySubscribed);
    expect(calls).toEqual([PaymentProvider.STRIPE]);
  });

  it("answers a paused Stripe without fallback with the card-paused message, not a 500", async () => {
    const { open } = opener({
      [PaymentProvider.STRIPE]: fail({
        message: STRIPE_PAUSED,
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      }),
    });
    const result = await openCheckoutWithFallback({
      requested: PaymentProvider.STRIPE,
      available: [PaymentProvider.STRIPE, PaymentProvider.NOWPAYMENTS],
      open,
      locale: "en-US",
      logger,
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.message).toBe(t("availability.cardPausedError"));
      expect(result.errorType.errorCode).toBe(400);
    }
  });

  it("replaces any other provider failure with a clear message", async () => {
    const { open, calls } = opener({
      [PaymentProvider.WHOP]: fail({
        message: "Whop checkout failed: upstream 502",
        errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
      }),
      [PaymentProvider.STRIPE]: fail({
        message: "Failed to create Stripe checkout session",
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      }),
    });
    const result = await openCheckoutWithFallback({
      requested: PaymentProvider.WHOP,
      available: [PaymentProvider.WHOP, PaymentProvider.STRIPE],
      open,
      locale: "en-US",
      logger,
    });
    expect(calls).toEqual([PaymentProvider.WHOP, PaymentProvider.STRIPE]);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.message).toBe(t("availability.providerFailedError"));
      expect(result.message).not.toContain("502");
    }
  });

  it("never blames the card when crypto was picked", async () => {
    const { open } = opener({
      [PaymentProvider.NOWPAYMENTS]: fail({
        message: "NOWPayments not configured",
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      }),
    });
    const result = await openCheckoutWithFallback({
      requested: PaymentProvider.NOWPAYMENTS,
      available: [PaymentProvider.NOWPAYMENTS, PaymentProvider.WHOP],
      open,
      locale: "en-US",
      logger,
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.message).toBe(t("availability.cryptoFailedError"));
    }
  });
});

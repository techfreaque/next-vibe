/**
 * Opening a checkout with a fallback.
 *
 * A provider can refuse to open a checkout even though availability said
 * yes: prod 2026-11-27, Stripe answered "Your account cannot currently make
 * live charges" for hours and users got raw 500s. Here a card provider's
 * refusal falls back to the other enabled card provider (Stripe <-> Whop);
 * with none left the buyer gets a clear message instead of the provider's
 * raw error. Crypto (NOWPayments) is never picked silently: it is a
 * different flow, the buy UI offers it next to card.
 *
 * Client errors (already subscribed, plan required, bad input) are returned
 * as they are: another provider would refuse them too.
 */

import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import type { EndpointLogger } from "next-vibe/logger/types";

import { PaymentProvider, type PaymentProviderValue } from "../enum";
import { markStripeChargesDisabled } from "../providers/availability";
import { scopedTranslation } from "./i18n";

/** Card providers in fallback order. */
const CARD_PROVIDERS: readonly (typeof PaymentProviderValue)[] = [
  PaymentProvider.WHOP,
  PaymentProvider.STRIPE,
];

/** Errors a different provider would not fix. */
const CLIENT_ERROR_CODES = new Set([400, 401, 402, 403, 404]);

/** Stripe's account-level pause, as its API words it. */
const STRIPE_ACCOUNT_PAUSED = /cannot (currently )?make live charges/i;

export function isProviderRefusal<T>(result: ResponseType<T>): boolean {
  return !result.success && !CLIENT_ERROR_CODES.has(result.errorType.errorCode);
}

/** Other enabled card providers to try after `failed` refused. */
export function cardFallbacks(
  failed: typeof PaymentProviderValue,
  available: readonly (typeof PaymentProviderValue)[],
): (typeof PaymentProviderValue)[] {
  if (!CARD_PROVIDERS.includes(failed)) {
    return [];
  }
  return CARD_PROVIDERS.filter(
    (provider) => provider !== failed && available.includes(provider),
  );
}

export interface OpenedCheckout<T> {
  data: T;
  /** The provider that actually opened it (differs after a fallback). */
  provider: typeof PaymentProviderValue;
  fellBackFrom: typeof PaymentProviderValue | null;
}

export async function openCheckoutWithFallback<T>({
  requested,
  available,
  open,
  locale,
  logger,
}: {
  requested: typeof PaymentProviderValue;
  /** Providers that may open a checkout now (getCheckoutProviders). */
  available: readonly (typeof PaymentProviderValue)[];
  open: (provider: typeof PaymentProviderValue) => Promise<ResponseType<T>>;
  locale: CountryLanguage;
  logger: EndpointLogger;
}): Promise<ResponseType<OpenedCheckout<T>>> {
  const first = await open(requested);
  if (first.success) {
    return success({
      data: first.data,
      provider: requested,
      fellBackFrom: null,
    });
  }
  if (!isProviderRefusal(first)) {
    return first;
  }

  const accountPaused =
    requested === PaymentProvider.STRIPE &&
    STRIPE_ACCOUNT_PAUSED.test(first.message);
  if (accountPaused) {
    markStripeChargesDisabled(logger);
  }
  logger.error("Payment provider refused to open a checkout", {
    provider: requested,
    accountPaused,
    error: first.message,
  });

  for (const fallback of cardFallbacks(requested, available)) {
    const retry = await open(fallback);
    if (retry.success) {
      logger.warn("Checkout opened on fallback provider", {
        requested,
        provider: fallback,
      });
      return success({
        data: retry.data,
        provider: fallback,
        fellBackFrom: requested,
      });
    }
    if (!isProviderRefusal(retry)) {
      return retry;
    }
    logger.error("Fallback provider refused to open a checkout", {
      provider: fallback,
      error: retry.message,
    });
  }

  const { t } = scopedTranslation.scopedT(locale);
  return fail({
    message: accountPaused
      ? t("availability.cardPausedError")
      : CARD_PROVIDERS.includes(requested)
        ? t("availability.providerFailedError")
        : t("availability.cryptoFailedError"),
    errorType: accountPaused
      ? ErrorResponseTypes.BAD_REQUEST
      : ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
  });
}

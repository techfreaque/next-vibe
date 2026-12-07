"use client";

import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import { useApiQuery } from "next-vibe/unified-ui/hooks/use-api-query";

import exchangeRatesDefinition from "@/chart-of-accounts/exchange-rates/list/definition";

import { convertPaymentToDocument, resolveRateFromRows } from "./fx-payment";

export interface FxPaymentPreview {
  /** The payment currency differs from the document currency. */
  foreign: boolean;
  paymentCurrency: string | undefined;
  /** Stored rate for the payment day (1 payment = rate document), if any. */
  storedRate: number | null;
  /** Rate entered, else the stored one. */
  rate: number | null;
  /** Document amount the payment settles at that rate. */
  convertedAmount: number | null;
  /** Rates are loaded and none covers the pair on that day. */
  rateMissing: boolean;
}

function isoDay(value: Date | string | number | undefined): string {
  const date = value === undefined ? new Date() : new Date(value);
  return Number.isFinite(date.getTime())
    ? date.toISOString().slice(0, 10)
    : new Date().toISOString().slice(0, 10);
}

/**
 * Loads the stored rates of both currencies and previews what a payment in
 * another currency settles on the document. The server repeats the same
 * resolution when it posts.
 */
export function useFxPaymentPreview({
  enabled,
  documentCurrency,
  paymentCurrency,
  paymentAmount,
  exchangeRate,
  paidAt,
  logger,
  user,
}: {
  enabled: boolean;
  documentCurrency: string | undefined;
  paymentCurrency: string | undefined;
  paymentAmount: number | undefined;
  exchangeRate: number | undefined;
  paidAt: Date | string | number | undefined;
  logger: EndpointLogger;
  user: JwtPayloadType;
}): FxPaymentPreview {
  const payment = paymentCurrency?.trim().toUpperCase();
  const document = documentCurrency?.toUpperCase();
  const foreign =
    payment !== undefined &&
    /^[A-Z]{3}$/u.test(payment) &&
    document !== undefined &&
    payment !== document;
  const paymentRates = useApiQuery({
    endpoint: exchangeRatesDefinition.GET,
    requestData: { currency: payment, limit: 200 },
    options: {
      enabled: enabled && foreign,
      queryKey: `fx-payment-rates:${payment ?? ""}`,
    },
    logger,
    user,
  });
  const documentRates = useApiQuery({
    endpoint: exchangeRatesDefinition.GET,
    requestData: { currency: document, limit: 200 },
    options: {
      enabled: enabled && foreign,
      queryKey: `fx-payment-rates:${document ?? ""}`,
    },
    logger,
    user,
  });
  const loaded =
    paymentRates.data !== undefined && documentRates.data !== undefined;
  const storedRate =
    foreign && loaded
      ? resolveRateFromRows(
          [
            ...(paymentRates.data?.rates ?? []),
            ...(documentRates.data?.rates ?? []),
          ],
          payment,
          document,
          isoDay(paidAt),
        )
      : null;
  const rate =
    exchangeRate !== undefined && exchangeRate > 0 ? exchangeRate : storedRate;
  return {
    foreign,
    paymentCurrency: payment,
    storedRate,
    rate,
    convertedAmount:
      foreign && rate !== null && paymentAmount !== undefined
        ? convertPaymentToDocument(paymentAmount, rate)
        : null,
    rateMissing: foreign && loaded && storedRate === null,
  };
}

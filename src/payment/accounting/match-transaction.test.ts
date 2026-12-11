import { describe, expect, test } from "bun:test";

import type { paymentTransactions } from "../db";
import {
  CheckoutMode,
  PaymentProvider,
  PaymentStatus,
} from "../enum";
import type { AccountingEvidence } from "./evidence";
import { saleRowMatchesEvidence } from "./match-transaction";

const checkoutId = "ch_link";
const firstPayment = "pay_first";
const secondPayment = "pay_second";

function row(
  overrides: Partial<typeof paymentTransactions.$inferSelect>,
): typeof paymentTransactions.$inferSelect {
  return {
    id: "00000000-0000-4000-8000-000000000001",
    userId: null,
    providerSessionId: checkoutId,
    providerPaymentIntentId: firstPayment,
    providerInvoiceId: null,
    amount: "18.47",
    currency: "EUR",
    status: PaymentStatus.SUCCEEDED,
    provider: PaymentProvider.WHOP,
    mode: CheckoutMode.SUBSCRIPTION,
    metadata: {},
    failureCode: null,
    failureMessage: null,
    createdAt: new Date("2026-12-06T14:35:00Z"),
    updatedAt: new Date("2026-12-06T14:35:00Z"),
    ...overrides,
  };
}

function sale(paymentIntentId: string): AccountingEvidence {
  return {
    provider: PaymentProvider.WHOP,
    merchantId: "production:biz_test",
    sourceKind: "sale",
    externalId: paymentIntentId,
    paymentIntentId,
    checkoutId,
    currency: "EUR",
    grossMinor: 1847,
    sourceDate: new Date("2026-12-06T14:35:30Z"),
  };
}

describe("saleRowMatchesEvidence: a Whop link paid twice", () => {
  test("the first payment matches the checkout row", () => {
    expect(saleRowMatchesEvidence(row({}), sale(firstPayment))).toBe(true);
  });

  test("the second payment matches its own row keyed by its payment id", () => {
    const own = row({
      providerSessionId: secondPayment,
      providerPaymentIntentId: secondPayment,
      metadata: {
        checkoutSessionId: checkoutId,
        secondPaymentOfTransactionId: "00000000-0000-4000-8000-000000000001",
      },
    });
    expect(saleRowMatchesEvidence(own, sale(secondPayment))).toBe(true);
  });

  test("a row of another link still does not match", () => {
    const other = row({
      providerSessionId: secondPayment,
      providerPaymentIntentId: secondPayment,
      metadata: { checkoutSessionId: "ch_other" },
    });
    expect(saleRowMatchesEvidence(other, sale(secondPayment))).toBe(false);
  });

  test("a different amount does not match", () => {
    expect(
      saleRowMatchesEvidence(row({ amount: "8.00" }), sale(firstPayment)),
    ).toBe(false);
  });
});

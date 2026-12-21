import { describe, expect, it } from "vitest";

import { buildNowPaymentsInvoicePayload } from "./invoice-payload";

const invoice = {
  price_amount: 8,
  price_currency: "usd",
  order_id: "user-1_1766000000000",
  order_description: "subscription - 800 credits",
  ipn_callback_url:
    "https://example.com/api/en-GLOBAL/payment/providers/nowpayments/webhook",
  success_url: "https://example.com/en-GLOBAL/subscription/overview",
  cancel_url: "https://example.com/en-GLOBAL/subscription/overview",
  partially_paid_url:
    "https://example.com/en-GLOBAL/subscription/overview?payment=partial",
  is_fee_paid_by_user: true,
};

describe("buildNowPaymentsInvoicePayload", () => {
  it("sends customer_email for a confirmed address", () => {
    const payload = buildNowPaymentsInvoicePayload(
      invoice,
      {
        email: " buyer@example.com ",
        emailVerified: true,
      },
      true,
    );
    expect(payload).toEqual({
      ...invoice,
      customer_email: "buyer@example.com",
    });
    expect(JSON.parse(JSON.stringify(payload))).toHaveProperty(
      "customer_email",
      "buyer@example.com",
    );
  });

  it("omits customer_email for an unconfirmed address", () => {
    const payload = buildNowPaymentsInvoicePayload(
      invoice,
      {
        email: "buyer@example.com",
        emailVerified: false,
      },
      true,
    );
    expect(payload).toEqual(invoice);
    expect("customer_email" in payload).toBe(false);
  });

  it("omits customer_email for a guest without an account", () => {
    const payload = buildNowPaymentsInvoicePayload(invoice, undefined, true);
    expect(JSON.stringify(payload)).not.toContain("customer_email");
  });

  it("omits customer_email when the buyer opted out at checkout", () => {
    const payload = buildNowPaymentsInvoicePayload(
      invoice,
      { email: "buyer@example.com", emailVerified: true },
      false,
    );
    expect(payload).toEqual(invoice);
    expect(JSON.stringify(payload)).not.toContain("buyer@example.com");
  });
});

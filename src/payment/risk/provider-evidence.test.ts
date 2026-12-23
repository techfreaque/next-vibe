import { describe, expect, it } from "bun:test";

import { isCardPaymentMethod, stripeCardEvidence, whopEvidenceFromPayment } from "./provider-evidence";

const charge = {
  created: 1_755_360_000,
  paid: true,
  payment_method_details: {
    type: "card",
    card: { country: "CA", three_d_secure: { result: "authenticated" } },
  },
  billing_details: { address: { country: "CA", state: "ON" } },
  outcome: { risk_score: 70, risk_level: "elevated" },
};

describe("Stripe Charge risk evidence", () => {
  it("reads Radar, issuer country and completed 3DS from the paid charge", () => {
    expect(stripeCardEvidence(charge)).toMatchObject({
      method: "card",
      cardCountry: "CA",
      country: "CA",
      threeDsVerified: true,
      riskScore: 70,
      riskLevel: "elevated",
    });
  });

  it("leaves missing Radar scores unknown and distinguishes PayPal", () => {
    expect(
      stripeCardEvidence({
        ...charge,
        payment_method_details: { type: "card", card: { country: "CA" } },
        outcome: { risk_level: "normal" },
      }),
    ).toMatchObject({ threeDsVerified: false, riskLevel: "normal" });
    expect(stripeCardEvidence({ ...charge, paid: false })).toBeUndefined();
    expect(
      isCardPaymentMethod(
        stripeCardEvidence({
          ...charge,
          payment_method_details: { type: "paypal" },
        })?.method,
      ),
    ).toBe(false);
  });
});

it("uses the bank's cardholder name result when present", () => {
  for (const [result, failed] of [
    ["FAIL", true],
    ["PASS", false],
    ["UNCHECKED", false],
    [null, false],
  ] as const) {
    expect(whopEvidenceFromPayment({
      verification_checks: { card_holder_name: result },
    })).toMatchObject({ cardholderNameCheckFailed: failed });
  }
});

it("flags gibberish ASCII billing street lines without flagging normal or non-ASCII addresses", () => {
  expect(
    whopEvidenceFromPayment({
      billing_address: { line1: "hzbx", country: "SG" },
    })?.gibberishBillingAddress,
  ).toBe(true);
  expect(
    whopEvidenceFromPayment({
      billing_address: { line1: "1202 Paces Ct", country: "US" },
    })?.gibberishBillingAddress,
  ).toBeUndefined();
  expect(
    whopEvidenceFromPayment({
      billing_address: { line1: "名古屋市", country: "JP" },
    })?.gibberishBillingAddress,
  ).toBeUndefined();
});

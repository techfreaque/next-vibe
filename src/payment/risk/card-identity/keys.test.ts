import { describe, expect, it } from "bun:test";

import { stripeCardLinkKeys, whopCardLinkKeys } from "./keys";
import { cardholderTokenKeys } from "./name-tokens";
import { areSamePersonNames, countDistinctCardholders } from "./names";
import { whopCardFingerprint, whopCardNumberKey } from "./whop";

const card = {
  brand: "visa",
  issuer_identification_number: "42424200",
  last4: "4588",
  exp_month: 8,
  exp_year: 2030,
};
const first = {
  payment_instrument: { card },
  billing_address: { name: "Fixture Buyer" },
  user: { id: "user_one", username: "fixture_one" },
  payment_method_id: "payt_fixture_one",
};

describe("card identity evidence", () => {
  it("links a complete instrument across profiles, names and Whop payment methods", () => {
    const firstKeys = whopCardLinkKeys(first);
    const secondKeys = whopCardLinkKeys({
      ...first,
      billing_address: { name: "Different Fixture" },
      payment_instrument: { card: { ...card, exp_month: "08" } },
      user: { id: "user_two", username: "fixture_two" },
      payment_method_id: "payt_fixture_two",
    });
    const matches = firstKeys.filter((key) => secondKeys.includes(key));
    expect(matches).toHaveLength(1);
    expect(matches[0]).toMatch(/^v2:[a-f0-9]{64}$/u);
    expect(JSON.stringify(firstKeys)).not.toContain(card.last4);
  });

  it("requires the full instrument or the same verified Whop profile", () => {
    const keys = whopCardLinkKeys(first);
    for (const other of [
      { ...card, issuer_identification_number: "42424211" },
      { ...card, issuer_identification_number: "424242" },
      { ...card, exp_year: 2031 },
      { ...card, exp_month: 9 },
      { ...card, brand: "mastercard" },
      { last4: card.last4 },
    ]) {
      expect(
        whopCardLinkKeys({
          payment_instrument: { card: other },
          payment_method_id: first.payment_method_id,
          user: { id: "user_two", username: first.user.username },
        }).some((key) => keys.includes(key)),
      ).toBe(false);
    }
    expect(
      whopCardLinkKeys({
        payment_method_type: "card",
        user: { id: first.user.id },
      }).filter((key) => keys.includes(key)),
    ).toHaveLength(1);
    expect(
      whopCardLinkKeys({ payment_method_type: "crypto", user: first.user }),
    ).toEqual([]);
  });

  it("uses the Stripe fingerprint even when a new payment method is issued", () => {
    const details = { type: "card", card: { fingerprint: "stripe_fixture" } };
    const keys = stripeCardLinkKeys({
      payment_method: "pm_one",
      payment_method_details: details,
    });
    expect(keys).toHaveLength(1);
    expect(
      stripeCardLinkKeys({
        payment_method: { id: "pm_two" },
        payment_method_details: details,
      }),
    ).toEqual(keys);
    expect(
      stripeCardLinkKeys({
        payment_method: "pm_one",
        payment_method_details: { type: "card" },
      }),
    ).toEqual([]);
  });

  it("ignores accent, case, spacing and token subsets without merging incompatible full names", () => {
    const shorter = cardholderTokenKeys("  ÉMİLIO ");
    const longer = cardholderTokenKeys("Emilio   Fixture Parra");
    const different = cardholderTokenKeys("Emilio Apples");
    expect(areSamePersonNames({ tokens: shorter }, { tokens: longer })).toBe(
      true,
    );
    expect(areSamePersonNames({ tokens: longer }, { tokens: different })).toBe(
      false,
    );
    expect(
      countDistinctCardholders([
        { tokens: shorter },
        { rawName: "Emilio Fixture Parra", tokens: longer },
        { rawName: "Emilio Apples", tokens: different },
      ]),
    ).toBe(2);
  });
});

// Card shapes as Whop sends them in stored payment_webhooks rows (keys and
// value types only; numbers here are fixtures).
describe("Whop card keys from stored payload shapes", () => {
  const paid = {
    brand: "visa",
    exp_month: 8,
    exp_year: 2030,
    issuer_identification_number: "42424200",
    issuing_country: "US",
    last4: "4588",
    network_transaction_id: "fixture_ntid",
  };
  // payment_intent.payment_failed: issuer number and last4, expiry null.
  const decline = { ...paid, exp_month: null, exp_year: null };
  // Some rows carry expiry but no issuer number, or neither.
  const noBin = { ...paid, issuer_identification_number: null };
  const lastFourOnly = { ...decline, issuer_identification_number: null };

  it("keys a decline without expiry by card number, equal to the paid retry", () => {
    expect(whopCardFingerprint(decline)).toBeUndefined();
    expect(whopCardNumberKey(decline)).toMatch(/^v2:[a-f0-9]{64}$/u);
    expect(whopCardNumberKey(decline)).toBe(whopCardNumberKey(paid));
    expect(whopCardNumberKey({ ...paid, brand: "Visa " })).toBe(
      whopCardNumberKey(paid),
    );
    expect(whopCardNumberKey({ ...paid, last4: "4589" })).not.toBe(
      whopCardNumberKey(paid),
    );
    expect(whopCardNumberKey({ ...paid, brand: "mastercard" })).not.toBe(
      whopCardNumberKey(paid),
    );
    expect(whopCardNumberKey(paid)).not.toBe(whopCardFingerprint(paid));
  });

  it("keeps the full fingerprint stable and accepts 6-digit issuer numbers", () => {
    expect(whopCardFingerprint(paid)).toBe(
      whopCardFingerprint({ ...paid, exp_month: "08", exp_year: "2030" }),
    );
    const sixDigit = { ...paid, issuer_identification_number: "424242" };
    expect(whopCardFingerprint(sixDigit)).toMatch(/^v2:[a-f0-9]{64}$/u);
    expect(whopCardNumberKey(sixDigit)).toMatch(/^v2:[a-f0-9]{64}$/u);
    expect(whopCardNumberKey(sixDigit)).not.toBe(whopCardNumberKey(paid));
    for (const bin of ["4242420", "424242001", "4242 4200", ""]) {
      const card = { ...paid, issuer_identification_number: bin };
      expect(whopCardNumberKey(card)).toBeUndefined();
      expect(whopCardFingerprint(card)).toBeUndefined();
    }
  });

  it("gives no card key without the issuer number", () => {
    for (const card of [noBin, lastFourOnly, null, undefined]) {
      expect(whopCardNumberKey(card)).toBeUndefined();
      expect(whopCardFingerprint(card)).toBeUndefined();
    }
  });

  it("links accounts only on the full instrument, never on a decline's number key", () => {
    const keys = whopCardLinkKeys({ payment_instrument: { card: paid } });
    const fingerprint = whopCardFingerprint(paid);
    expect(fingerprint).toBeDefined();
    expect(keys).toEqual(fingerprint ? [fingerprint] : []);
    expect(whopCardLinkKeys({ payment_instrument: { card: decline } })).toEqual(
      [],
    );
  });
});

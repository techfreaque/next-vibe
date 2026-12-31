import { cardholderTokenKeys } from "./card-identity/name-tokens";
import { describe, expect, it } from "bun:test";

import {
  detectPaymentMethodVelocity,
  detectPurchaseCluster,
  findLowerAmountAfterInsufficientFunds,
  findRecoveredCardDeclines,
  isCardTesting,
  type PaymentAttemptObservation,
  type PaymentMethodObservation,
  summarizePaymentAttempts,
} from "./attempt-rules";

const now = new Date("2026-01-03T12:15:00Z");

function attempt(
  minutesAgo: number,
  failureCode: string | null,
  evidence: Partial<PaymentAttemptObservation> = {},
): PaymentAttemptObservation {
  return {
    attemptedAt: new Date(now.getTime() - minutesAgo * 60_000),
    failed: failureCode !== null,
    failureCode,
    cardIdentity: null,
    cardholderKey: null,
    providerAccount: null,
    ...evidence,
  };
}

describe("processor attempts", () => {
  it("counts block and decline classes for only the completed observation window", () => {
    expect(
      summarizePaymentAttempts(
        [
          attempt(0, "high_risk"),
          attempt(15, "suspected_fraud"),
          attempt(1, "merchant_blacklist"),
          attempt(4, "lost_card"),
          attempt(4, "stolen"),
          attempt(1, "bank_declined"),
          attempt(2, "generic"),
          attempt(3, "do_not_honor"),
          attempt(4, "insufficient_funds"),
          attempt(5, "expired_card"),
          attempt(6, "3ds_failed"),
          attempt(16, "high_risk"),
          attempt(-1, "high_risk"),
          attempt(0, null, { failed: true }),
        ],
        now,
      ),
    ).toMatchObject({
      processorBlockedAttempts: 3,
      hardFraudDeclines: 4,
      softDeclines: 3,
      cardProblemDeclines: 3,
      otherDeclines: 2,
    });
  });

  it("deduplicates paid and declined cards across profiles and detects unrelated names across all attempts", () => {
    const one = { cardIdentity: "card-a", providerAccount: "whop-a" };
    const two = { cardIdentity: "card-b", providerAccount: "whop-b" };
    const three = { cardIdentity: "card-c", providerAccount: "whop-c" };

    // Same person across multiple attempts (future attempt is ignored).
    expect(
      summarizePaymentAttempts(
        [
          attempt(5, "do_not_honor", {
            ...one,
            cardholderName: "Alice Carter",
            cardholderKey: "name-a",
          }),
          attempt(4, "insufficient_funds", {
            ...two,
            cardholderName: "Ms. Alice M. Carter",
            cardholderKey: "name-a-variant",
          }),
          attempt(0, null, two),
          attempt(-2, null, {
            ...three,
            cardholderName: "Unrelated Future",
            cardholderKey: "name-future",
          }),
        ],
        now,
      ),
    ).toMatchObject({
      recentCardCount: 2,
      recentWhopAccountCount: 2,
      differentCardholderNames: false,
    });

    // Three different cards under three unrelated names from three Whop accounts.
    expect(
      summarizePaymentAttempts(
        [
          attempt(10, null, {
            ...one,
            cardholderName: "Alice Carter",
            cardholderTokens: cardholderTokenKeys("Alice Carter"),
          }),
          attempt(5, "do_not_honor", {
            ...two,
            cardholderName: "Daniel Brooks",
            cardholderTokens: cardholderTokenKeys("Daniel Brooks"),
          }),
          attempt(1, null, {
            ...three,
            open: true,
            cardholderName: "Martin Reid",
            cardholderTokens: cardholderTokenKeys("Martin Reid"),
          }),
        ],
        now,
      ),
    ).toMatchObject({
      recentCardCount: 3,
      recentWhopAccountCount: 3,
      differentCardholderNames: true,
      softDeclines: 1,
    });
  });

  it("compares names across paid, failed, open and related-account attempts without requiring card fingerprints", () => {
    // Open attempt without card fingerprint + paid attempt with unrelated name.
    const openAndPaid = summarizePaymentAttempts(
      [
        attempt(5, null, {
          open: true,
          cardholderName: "Alice Carter",
          cardholderTokens: cardholderTokenKeys("Alice Carter"),
        }),
        attempt(1, null, {
          cardIdentity: "card-a",
          cardholderName: "Daniel Brooks",
          cardholderTokens: cardholderTokenKeys("Daniel Brooks"),
        }),
      ],
      now,
    );
    expect(openAndPaid.differentCardholderNames).toBe(true);
    expect(openAndPaid.otherDeclines).toBe(0);

    // Related account uses an unrelated cardholder name; subject decline/card counts stay isolated.
    const withRelated = summarizePaymentAttempts(
      [
        attempt(3, null, {
          cardIdentity: "card-a",
          providerAccount: "whop-a",
          cardholderName: "Alice Carter",
        }),
        attempt(2, "do_not_honor", {
          cardIdentity: "card-rel",
          providerAccount: "whop-rel",
          cardholderName: "Martin Reid",
          relatedAccount: true,
        }),
      ],
      now,
    );
    expect(withRelated.differentCardholderNames).toBe(true);
    expect(withRelated.recentCardCount).toBe(1);
    expect(withRelated.recentWhopAccountCount).toBe(1);
    expect(withRelated.softDeclines).toBe(0);
  });

  it("ignores spelling, prefix, honorific, initial and accent variants of one person", () => {
    const samePersonPairs: ReadonlyArray<readonly [string, string]> = [
      ["Alice Carter", "Ms. Alice Carter"],
      ["John Smith", "Mr. John Smith Jr."],
      ["John Smith", "Jon Smith"],
      ["John Smith", "J. Smith"],
      ["Alex Johnson", "Alexander Johnson"],
      ["Sara Miller", "Sarah Miller"],
      ["Alice Carter", "Alice M. Carter"],
      ["Áda", "Ada Sample"],
    ];
    for (const [first, second] of samePersonPairs) {
      expect(
        summarizePaymentAttempts(
          [
            attempt(5, null, {
              cardholderName: first,
              cardholderTokens: cardholderTokenKeys(first),
            }),
            attempt(2, "do_not_honor", {
              cardholderName: second,
              cardholderTokens: cardholderTokenKeys(second),
            }),
          ],
          now,
        ).differentCardholderNames,
      ).toBe(false);
    }

    const distinctPairs: ReadonlyArray<readonly [string, string]> = [
      ["Alice Carter", "Daniel Brooks"],
      ["John Smith", "Jane Smith"],
      ["Bob Smith", "Rob Smith"],
    ];
    for (const [first, second] of distinctPairs) {
      expect(
        summarizePaymentAttempts(
          [
            attempt(5, null, {
              cardholderName: first,
              cardholderTokens: cardholderTokenKeys(first),
            }),
            attempt(2, null, {
              cardholderName: second,
              cardholderTokens: cardholderTokenKeys(second),
            }),
          ],
          now,
        ).differentCardholderNames,
      ).toBe(true);
    }
  });
});


it("separates other paying Whop profiles only when the names differ", () => {
  const observedAt = new Date("2026-12-10T10:00:00Z");
  const base = { attemptedAt: observedAt, failed: false, cardIdentity: "card", cardholderKey: null, failureCode: null };
  const first = { ...base, providerAccount: "fixture-one", cardholderName: "Áda" };
  const abbreviated = { ...base, providerAccount: "fixture-two", cardholderName: "Ada Fixture" };
  const different = { ...base, providerAccount: "fixture-two", cardholderName: "Different Name" };
  expect(summarizePaymentAttempts([first, abbreviated], observedAt).differentWhopAccountNames).toBeUndefined();
  expect(summarizePaymentAttempts([first, { ...different, failed: true }], observedAt).differentWhopAccountNames).toBeUndefined();
  expect(summarizePaymentAttempts([first, different], observedAt).differentWhopAccountNames).toBe(true);
});

describe("card testing window", () => {
  const person = (name: string, minutesAgo: number, code: string | null) =>
    attempt(minutesAgo, code, {
      cardholderName: name,
      cardholderTokens: cardholderTokenKeys(name),
    });

  it("counts failures and distinct cardholders across a full day, not 15 minutes", () => {
    const summary = summarizePaymentAttempts(
      [
        person("Alice Anders", 20 * 60, "card_account_closed"),
        person("Bob Brandt", 20 * 60, "fraudulent"),
        person("Carla Conti", 19 * 60, "insufficient_funds"),
        person("Dora Dietz", 5, "3ds_failed"),
        person("Dora Dietz", 4, null),
        person("Old Person", 25 * 60, "generic"),
      ],
      now,
    );
    expect(summary.failedAttempts24h).toBe(4);
    expect(summary.cardholderNames24h).toBe(4);
    expect(isCardTesting(summary)).toBe(true);
  });

  it("needs two typed names and two failures", () => {
    const testing = (...attempts: PaymentAttemptObservation[]) =>
      isCardTesting(summarizePaymentAttempts(attempts, now));
    const own = {
      ...person("Alice Anders", 30, "generic"),
      accountName: "Alice Anders",
    };
    const typed = (name: string, code: string | null) => ({
      ...person(name, 20, code),
      accountName: "Alice Anders",
    });
    expect(testing(own, typed("Bob Brandt", "generic"))).toBe(false);
    expect(
      testing(typed("Bob Brandt", "generic"), typed("Carla Conti", null)),
    ).toBe(false);
    expect(
      testing(own, typed("Bob Brandt", "generic"), typed("Carla Conti", null)),
    ).toBe(true);
  });

  it("treats spelling variants and related accounts as no extra people", () => {
    const summary = summarizePaymentAttempts(
      [
        person("John Smith", 60, "generic"),
        person("Jon Smith", 50, "generic"),
        person("J. Smith", 40, "generic"),
        { ...person("Other Family", 30, "generic"), relatedAccount: true },
      ],
      now,
    );
    expect(summary.cardholderNames24h).toBe(1);
    expect(isCardTesting(summary)).toBe(false);
  });
});

describe("cross-script name evidence", () => {
  it.each([
    ["Kawin Silarom", "กวิน ศิลารมย์"],
    ["Mira Tsvetkova", "Мира Цветкова"],
    ["Ishani Devral", "ईशानी देवराल"],
    ["Nikos Asteris", "Νίκος Αστέρης"],
    ["Samir Nouri", "سمير نوري"],
    ["Lin Ruoyu", "林若瑜"],
  ])("keeps incomparable names out of identity churn for %s", (latin, alternate) => {
    const identity = { cardIdentity: "card-a", providerAccount: "profile-a" };
    const decline = attempt(3, "bank_declined", {
      ...identity,
      cardholderTokens: cardholderTokenKeys(latin),
    });
    const paid = attempt(0, null, { ...identity, cardholderName: alternate });
    const recovered = findRecoveredCardDeclines([decline], paid);
    expect(summarizePaymentAttempts([decline, paid], now, recovered)).toMatchObject({
      differentCardholderNames: false,
      cardholderNames24h: 1,
      sameCardRecovered: 1,
    });
    expect(summarizePaymentAttempts([decline, paid], now).differentCardholderNames).toBe(false);
  });

  it("still counts unrelated names in the same script regardless of an incomparable name", () => {
    const observations = [
      attempt(3, null, { cardholderName: "กวิน ศิลารมย์" }),
      attempt(2, "stolen_card", { cardholderName: "Kawin Silarom" }),
      attempt(1, "bank_declined", { cardholderName: "Adrian Fairchild" }),
    ];
    expect(summarizePaymentAttempts(observations, now)).toMatchObject({
      differentCardholderNames: true,
      cardholderNames24h: 2,
    });
  });
});

describe("same-card decline recovery", () => {
  const price = { currency: "EUR", amountMinor: 1875 };
  const identity = { cardIdentity: "card-a", providerAccount: "profile-a", price };
  const paid = attempt(0, null, identity);
  const retry = attempt(3, "insufficient_funds", identity);

  it("credits only recent soft declines on the paid credential and provider account", () => {
    const failures = [
      retry,
      attempt(2, "do_not_honor", identity),
      attempt(1, "BANK_DECLINED", identity),
      attempt(16, "bank_declined", identity),
      attempt(-1, "bank_declined", identity),
      attempt(4, "bank_declined", { ...identity, cardIdentity: "card-b" }),
      attempt(5, "bank_declined", { ...identity, providerAccount: "profile-b" }),
      attempt(6, "generic_decline", { ...identity, cardIdentity: null }),
      attempt(7, "lost_card", { ...identity, cardIdentity: "card-c" }),
    ];
    const recovered = findRecoveredCardDeclines(failures, paid);
    expect(recovered.size).toBe(3);
    expect(summarizePaymentAttempts([...failures, paid], now, recovered)).toMatchObject({
      sameCardRecovered: 2,
      sameAmountAfterInsufficientFunds: 1,
      failedAttempts24h: 5,
      hardFraudDeclines: 1,
      softDeclines: 3,
      cardProblemDeclines: 0,
    });
  });

  it.each(["stolen_card", "lost", "fraudulent", "pickup_card"])(
    "keeps %s and nearby soft declines in the risk counts",
    (code) => {
      const hard = attempt(2, code, identity);
      const recovered = findRecoveredCardDeclines([retry, hard], paid);
      expect(recovered.size).toBe(0);
      expect(summarizePaymentAttempts([retry, hard, paid], now, recovered)).toMatchObject({
        failedAttempts24h: 2,
        hardFraudDeclines: 1,
        cardProblemDeclines: 1,
      });
    },
  );

  it("requires exact same-currency amounts for insufficient-funds recovery", () => {
    expect(findRecoveredCardDeclines([retry], paid).size).toBe(1);
    expect(findRecoveredCardDeclines([retry], { ...paid, price: undefined }).size).toBe(0);
    expect(findRecoveredCardDeclines([retry], {
      ...paid, price: { ...price, currency: "USD" },
    }).size).toBe(0);
    expect(findRecoveredCardDeclines([retry], {
      ...paid, price: { ...price, amountMinor: price.amountMinor - 1 },
    }).size).toBe(0);
  });

  it("counts comparable higher amounts and distinct cards in the same decline window", () => {
    const lower = { currency: "EUR", amountMinor: 747 };
    const repeated = attempt(2, "insufficient_funds", {
      ...identity, cardIdentity: "card-b",
    });
    const higher = attempt(4, "insufficient_funds", {
      ...identity, price: { ...price, amountMinor: 9900 },
    });
    const noise = [
      attempt(3, "bank_declined", identity),
      attempt(16, "insufficient_funds", identity),
      attempt(-1, "insufficient_funds", identity),
      attempt(2, "insufficient_funds", { ...identity, relatedAccount: true }),
      attempt(2, "insufficient_funds", { ...identity, price: { ...price, currency: "USD" } }),
    ];
    expect(findLowerAmountAfterInsufficientFunds(noise, lower, now)).toBeUndefined();
    expect(findLowerAmountAfterInsufficientFunds([retry, repeated, higher, ...noise], lower, now))
      .toEqual({ higherAmounts: 2, cards: 2 });
  });

  it("requires a completed payment and rejects distinct comparable cardholder names", () => {
    expect(findRecoveredCardDeclines([retry], { ...paid, open: true }).size).toBe(0);
    expect(findRecoveredCardDeclines(
      [{ ...retry, cardholderName: "Jonas Windham" }],
      { ...paid, cardholderName: "Amara Castleton" },
    ).size).toBe(0);
  });
});

describe("rapid high-value subscription attempts", () => {
  const purchase = (
    id: string,
    userId: string,
    name: string,
    minutesAgo = 10,
    checkoutIp?: string,
    failureCode: string | null = null,
  ): PaymentAttemptObservation =>
    attempt(minutesAgo, failureCode, {
      highValueSubscription: { id, userId, checkoutIp },
      cardholderName: name,
    });
  const current = purchase("current", "subject", "Alice Smith", 0, "192.0.2.1");
  const sharedIp = purchase("nearby", "peer", "Carol Lane", 20, "192.0.2.1");
  const declined = purchase("declined", "peer", "Diana Wells", 30, undefined, "stolen_card");

  it("counts distinct resolved attempts and names with a strong link", () => {
    expect(
      detectPurchaseCluster([current, sharedIp, declined, declined], current, now),
    ).toEqual({ payments: 3, names: 3 });
  });

  it("requires velocity, distinct people, and observations available at scoring time", () => {
    const differentName = purchase("different", "subject", "Diana Wells");
    const sameName = purchase("variant", "subject", "Dr Alice Smith");
    const third = purchase("third", "subject", "Alice Smith");
    expect(detectPurchaseCluster([current, sameName, differentName], current, now))
      .toEqual({ payments: 3, names: 2 });
    expect(detectPurchaseCluster([current, sameName, third], current, now)).toBeUndefined();
    expect(detectPurchaseCluster([current, sharedIp, { ...declined, attemptedAt: new Date(now.getTime() + 1) }], current, now)).toBeUndefined();
    expect(detectPurchaseCluster([current, sharedIp, { ...declined, attemptedAt: new Date(now.getTime() - 5 * 3_600_000) }], current, now)).toBeUndefined();
    expect(detectPurchaseCluster([current, sharedIp, { ...declined, open: true }], current, now)).toBeUndefined();
    expect(detectPurchaseCluster([current, sharedIp, { ...declined, highValueSubscription: undefined }], current, now)).toBeUndefined();
  });

  it("excludes a peer linked only by broad network evidence", () => {
    const peer = purchase("outside", "outside", "Carol Lane", 5, "192.0.2.2");
    expect(detectPurchaseCluster([current, sharedIp, peer], current, now)).toBeUndefined();
  });
});


it("counts limited card evidence locally without duplicating stronger evidence or crediting recovery", () => {
  const full = attempt(1, null, { cardIdentity: "number-a", cardDisplayKey: "visa-a" });
  const partial = attempt(2, "insufficient_funds", { cardDisplayKey: "visa-a" });
  const second = attempt(3, "bank_declined", { cardDisplayKey: "amex-b" });
  const third = attempt(4, "insufficient_funds", { cardDisplayKey: "discover-c" });
  expect(summarizePaymentAttempts([full, partial, second, third], now)).toMatchObject({
    rapidCardCount: 3,
    recentCardCount: 3,
  });
  expect(summarizePaymentAttempts([full, partial, second, { ...third, relatedAccount: true }], now))
    .toMatchObject({ recentCardCount: 2 });
  expect(findRecoveredCardDeclines([partial], full).size).toBe(0);
});

describe("payment method review", () => {
  function method(
    paymentId: string,
    minutesAgo: number,
    method: string,
    instrument: string | null,
    extras: Partial<PaymentMethodObservation> = {},
  ): PaymentMethodObservation {
    return {
      paymentId,
      checkoutId: paymentId,
      observedAt: new Date(now.getTime() - minutesAgo * 60_000),
      method,
      instrument,
      displayKey: null,
      setup: false,
      ...extras,
    };
  }

  it("alerts on the pending and unfinished bank attempts before the final card settles", () => {
    const attempts = [
      method("pack-ach", 14, "us_bank_account", null),
      method("plan-card", 9, "card", "amex"),
      method("plan-ach", 7, "us_bank_account", "saved-bank"),
      method("pack-card", 0, "card", "mastercard"),
    ];
    expect(detectPaymentMethodVelocity(attempts, now)).toBe(true);
    expect(detectPaymentMethodVelocity(attempts.slice(0, 3), now)).toBe(false);
  });

  it("counts retries on the same payment when Whop supplies separate attempt times", () => {
    const pays = [
      method("same-debit", 17, "us_bank_account", null, { submissionAt: new Date(now.getTime() - 17 * 60_000) }),
      method("same-debit", 12, "us_bank_account", null, { submissionAt: new Date(now.getTime() - 12 * 60_000) }),
      method("same-card", 10, "card", null, { submissionAt: new Date(now.getTime() - 10 * 60_000) }),
      method("same-card", 0, "card", null, { submissionAt: now }),
    ];
    expect(detectPaymentMethodVelocity(pays.slice(0, 3), now)).toBe(false);
    expect(detectPaymentMethodVelocity(pays, now)).toBe(true);
  });

  it("can alert earlier when all three instruments already have evidence", () => {
    expect(detectPaymentMethodVelocity([
      method("pack-ach", 12, "us_bank_account", null),
      method("bank-setup", 13, "us_bank_account", "first-bank", { setup: true, checkoutId: "pack-ach" }),
      method("plan-card", 7, "card", "amex"),
      method("plan-ach", 2, "us_bank_account", "second-bank"),
    ], now)).toBe(true);
  });

  it("does not add an instrument for wallet delivery, setup, repeated debit or late evidence", () => {
    const card = method("card-attempt", 13, "card", "same-card");
    const debit = method("debit-attempt", 8, "sepa_debit", null);
    expect(detectPaymentMethodVelocity([
      card, { ...card, method: "apple_pay" }, { ...card, method: "google_pay" },
      debit, { ...debit, observedAt: now },
      method("setup", 9, "sepa_debit", null, { setup: true, checkoutId: "debit-attempt" }),
      method("older", 21, "paypal", "older-method"),
      method("late-settlement", 0, "paypal", "old-charge", {
        methodAt: new Date(now.getTime() - 3 * 86_400_000),
      }),
      method("future", -1, "paypal", "later-method"),
    ], now)).toBe(false);
  });
});

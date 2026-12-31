import type { PGlite } from "@electric-sql/pglite";
import { createTestDatabase } from "next-vibe/tooling/testing/testing-suite/test-database";
import { afterAll, beforeAll, expect, it, mock } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";

import { PaymentProvider } from "../../enum";
import { encryptWhopAttemptMailEvidence } from "../../providers/whop/attempt-evidence";
import { cardholderTokenKeys } from "./name-tokens";
import { whopCardFingerprint, whopCardNumberKey } from "./whop";

let pg: PGlite;

beforeAll(async () => {
  pg = await createTestDatabase();
  void mock.module("next-vibe/database", () => ({ db: drizzle(pg) }));
});

afterAll(() => pg.close());

it("counts distinct typed names across Whop accounts and failed attempts using only the same card number and evidence known at the time", async () => {
  const { loadWhopEvidence } = await import("../provider-evidence");
  const { loadWhopCardUse } = await import("./global-names");
  const card = {
    brand: "visa",
    issuer_identification_number: "42424200",
    last4: "6842",
    exp_month: 8,
    exp_year: 2030,
  };
  const fingerprint = whopCardFingerprint(card);
  // Declines usually arrive without expiry: only the card number key is set.
  const numberKey = whopCardNumberKey({
    ...card,
    exp_month: null,
    exp_year: null,
  });
  const [own, other] = [crypto.randomUUID(), crypto.randomUUID()];
  await pg.query(
    "INSERT INTO users (id, email, password, private_name, public_name, locale) SELECT id, id::text || '@example.invalid', 'x', name, 'Fixture', 'en-GLOBAL' FROM unnest($1::uuid[], $2::text[]) AS u(id, name)",
    [[own, other], ["Prefilled One", "Prefilled Two"]],
  );
  const recent = "2026-12-10T12:00:00.000Z";
  const future = "2026-12-12T12:00:00.000Z";
  const current = "2026-12-11T12:00:00.000Z";
  for (const [id, name, paidAt, expiry, last4, userId, country] of [
    ["fixture_current", "Áda Sample Name", current, card.exp_year, card.last4, null, null],
    ["fixture_own", "PREFILLED one", recent, card.exp_year, card.last4, own, "US"],
    ["fixture_own_other", "Prefilled Two", recent, card.exp_year, card.last4, other, "IN"],
    ["fixture_same", "Ada", recent, card.exp_year, card.last4, null, null],
    // Reissued card: same number, new expiry.
    ["fixture_reissued", "Reissued Name", recent, card.exp_year + 1, card.last4, null, null],
    ["fixture_other", "Ignored Other Card", recent, card.exp_year, "6843", null, null],
    ["fixture_future", "Future Other Name", future, card.exp_year, card.last4, null, null],
  ] as const) {
    await pg.query(
      "INSERT INTO payment_webhooks (provider_event_id, event_type, data) VALUES ($1,'checkout.session.completed',$2)",
      [
        `whop_payment_${id}`,
        {
          data: {
            id,
            user: { id: `profile_${id}` },
            paid_at: paidAt,
            payment_instrument: {
              card: { ...card, exp_year: expiry, last4 },
            },
            billing_address: { name, country },
            metadata: userId ? { userId } : null,
          },
        },
      ],
    );
  }
  for (const [index, brand] of [1, "mastercard"].entries()) {
    await pg.query(
      "INSERT INTO payment_webhooks (provider_event_id, event_type, data) VALUES ($1,'checkout.session.completed',$2)",
      [
        `whop_payment_fixture_invalid_brand_${String(index)}`,
        {
          data: {
            paid_at: recent,
            payment_instrument: { card: { ...card, brand } },
            billing_address: { name: "Excluded Fixture" },
          },
        },
      ],
    );
  }
  await pg.query("INSERT INTO payment_transactions (provider, metadata, amount, currency) VALUES ($1, $2, 0, 'EUR')", [
    PaymentProvider.WHOP,
    {
      whopAttempt: {
        attemptedAt: recent,
        cardFingerprint: fingerprint,
        cardholderTokens: cardholderTokenKeys("Different Fixture"),
      },
    },
  ]);
  await pg.query(
    "INSERT INTO payment_webhooks (provider_event_id, event_type, data) VALUES ($1,'payment_intent.payment_failed',$2)",
    [
      "whop_fixture_failed",
      {
        data: {
          whopAttempt: {
            attemptedAt: recent,
            cardFingerprint: fingerprint,
            cardholderTokens: cardholderTokenKeys("Third Fixture"),
          },
          cardholderMail: encryptWhopAttemptMailEvidence(
            JSON.stringify({ data: {
              id: "pay_fixture_failed",
              billing_address: { name: "Third Fixture" },
            } }),
            "pay_fixture_failed",
          ),
        },
      },
    ],
  );
  await pg.query("INSERT INTO payment_transactions (provider, metadata, amount, currency) VALUES ($1, $2, 0, 'EUR')", [
    PaymentProvider.WHOP,
    {
      whopAttempt: {
        attemptedAt: recent,
        cardNumberKey: numberKey,
        cardholderTokens: cardholderTokenKeys("Fourth Fixture"),
      },
    },
  ]);
  // A stored decline names its account only through the payment.
  await pg.query("INSERT INTO payment_transactions (user_id, provider, provider_payment_intent_id, metadata, amount, currency) VALUES ($1, $2, 'pay_own', $3, 0, 'EUR')", [
    own,
    PaymentProvider.WHOP,
    {
      whopAttempt: {
        attemptedAt: recent,
        cardNumberKey: numberKey,
        cardholderTokens: cardholderTokenKeys("Prefilled One"),
      },
    },
  ]);
  await pg.query(
    "INSERT INTO payment_webhooks (provider_event_id, event_type, data) VALUES ('whop_own_failed','payment_intent.payment_failed',$1)",
    [
      {
        data: {
          id: "pay_own",
          whopAttempt: {
            attemptedAt: recent,
            cardNumberKey: numberKey,
            cardholderTokens: cardholderTokenKeys("Prefilled One"),
          },
        },
      },
    ],
  );
  const evidence = (await loadWhopEvidence(["fixture_current"])).get(
    "fixture_current",
  );
  expect(evidence?.cardIdentity).toBe(fingerprint);
  expect(evidence?.attemptCardIdentity).toBe(numberKey);
  // Áda/Ada, Reissued, Different (full key), Third, Fourth (number key).
  // The names both accounts had filled in for them count for nobody.
  expect(await loadWhopCardUse(evidence, null, new Date(current))).toEqual({
    cardholderNames: 5,
    billingCountries: 2,
  });
  expect(
    await loadWhopCardUse(evidence, "ada sample name", new Date(future)),
  ).toEqual({ cardholderNames: 6, billingCountries: 2 });
});

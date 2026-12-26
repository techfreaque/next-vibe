import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it, mock } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";

import { PaymentProvider, PaymentStatus } from "../enum";
import {
  cardholderComparisonKey,
  encryptWhopAttemptMailEvidence,
} from "../providers/whop/attempt-evidence";
import { cardholderTokenKeys } from "./card-identity/name-tokens";
import { whopCardFingerprint, whopCardNumberKey } from "./card-identity/whop";

const pg = new PGlite();
const db = drizzle(pg);
void mock.module("next-vibe/database", () => ({ db }));

beforeAll(async () => {
  await pg.exec(`
    CREATE TABLE payment_transactions (
      id uuid PRIMARY KEY,
      user_id uuid,
      provider text NOT NULL,
      provider_payment_intent_id text,
      provider_session_id text,
      mode text NOT NULL DEFAULT 'enums.checkoutMode.payment',
      amount numeric NOT NULL DEFAULT 0,
      currency text NOT NULL DEFAULT 'EUR',
      status text NOT NULL,
      created_at timestamp NOT NULL DEFAULT now(),
      updated_at timestamp NOT NULL DEFAULT now(),
      metadata jsonb,
      failure_code text
    );
    CREATE TABLE payment_webhooks (
      provider_event_id text,
      event_type text,
      data jsonb,
      created_at timestamp NOT NULL DEFAULT now()
    );
  `);
});

afterAll(() => pg.close());

function whopCard(last4: string): {
  brand: string;
  issuer_identification_number: string;
  last4: string;
  exp_month: number;
  exp_year: number;
} {
  return {
    brand: "visa",
    issuer_identification_number: "42424200",
    last4,
    exp_month: 8,
    exp_year: 2030,
  };
}

describe("loadPaymentAttemptActivity multi-name detection", () => {
  it("flags 3 cards under 3 unrelated names from 3 Whop accounts across paid, failed and open attempts", async () => {
    const { loadPaymentAttemptActivity } = await import("./activity");
    const { loadWhopEvidence } = await import("./provider-evidence");

    const userId = crypto.randomUUID();
    const paidId = crypto.randomUUID();
    const failedId = crypto.randomUUID();
    const openId = crypto.randomUUID();
    const paidAt = "2026-12-13T12:10:00.000Z";
    const failedAt = "2026-12-13T12:05:00.000Z";
    const openAt = "2026-12-13T12:00:00.000Z";

    const card1 = whopCard("1111");
    const card2 = whopCard("2222");
    const card3 = whopCard("3333");

    await pg.query(
      `INSERT INTO payment_transactions
         (id, user_id, provider, provider_payment_intent_id, status, created_at, updated_at, metadata, failure_code)
       VALUES
         ($1, $4, $5, 'pay_multi_1', $6, $9, $9, '{}', NULL),
         ($2, $4, $5, 'pay_multi_2', $7, $10, $10, $12, 'do_not_honor'),
         ($3, $4, $5, 'pay_multi_3', $8, $11, $11, $13, NULL)`,
      [
        paidId,
        failedId,
        openId,
        userId,
        PaymentProvider.WHOP,
        PaymentStatus.SUCCEEDED,
        PaymentStatus.FAILED,
        PaymentStatus.PENDING,
        paidAt,
        failedAt,
        openAt,
        {
          whopAttempt: {
            attemptedAt: failedAt,
            cardFingerprint: whopCardFingerprint(card2),
            cardNumberKey: whopCardNumberKey(card2),
            providerAccount: "whop_user_2",
            cardholderTokens: cardholderTokenKeys("Daniel Brooks"),
            cardholderKey: cardholderComparisonKey("Daniel Brooks"),
          },
        },
        {
          whopAttempt: {
            attemptedAt: openAt,
            cardFingerprint: whopCardFingerprint(card3),
            cardNumberKey: whopCardNumberKey(card3),
            providerAccount: "whop_user_3",
            cardholderTokens: cardholderTokenKeys("Martin Reid"),
            cardholderKey: cardholderComparisonKey("Martin Reid"),
          },
        },
      ],
    );
    await pg.query(
      `INSERT INTO payment_webhooks (provider_event_id, event_type, data)
       VALUES ('whop_payment_pay_multi_1', 'checkout.session.completed', $1)`,
      [
        {
          data: {
            id: "pay_multi_1",
            paid_at: paidAt,
            payment_method_type: "card",
            user: { id: "whop_user_1" },
            payment_instrument: { card: card1 },
            billing_address: { name: "Alice Carter" },
          },
        },
      ],
    );

    await pg.query(
      `INSERT INTO payment_webhooks (provider_event_id, event_type, data)
       VALUES ('whop_failure_pay_multi_2', 'payment_intent.payment_failed', $1)`,
      [{
        data: {
          id: "pay_multi_2",
          whopAttempt: { attemptedAt: failedAt },
          cardholderMail: encryptWhopAttemptMailEvidence(
            JSON.stringify({ data: {
              id: "pay_multi_2",
              billing_address: { name: "Daniel Brooks" },
            } }),
            "pay_multi_2",
          ),
        },
      }],
    );

    const currentEvidence = (await loadWhopEvidence(["pay_multi_1"])).get(
      "pay_multi_1",
    );
    const activity = await loadPaymentAttemptActivity({
      userId,
      provider: PaymentProvider.WHOP,
      observedAt: new Date(paidAt),
      currentEvidence,
      currentPaymentId: paidId,
    });

    expect(activity.recentCardCount).toBe(3);
    expect(activity.recentWhopAccountCount).toBe(3);
    expect(activity.differentCardholderNames).toBe(true);
    expect(activity.softDeclines).toBe(1);
    expect(activity.recentPaidCount).toBe(1);
  });

  it("compares cardholder names across related accounts while ignoring spelling/prefix variants", async () => {
    const { loadPaymentAttemptActivity } = await import("./activity");
    const { loadWhopEvidence } = await import("./provider-evidence");

    const subjectId = crypto.randomUUID();
    const relatedSameId = crypto.randomUUID();
    const relatedOtherId = crypto.randomUUID();
    const subjectPayId = crypto.randomUUID();
    const relSamePayId = crypto.randomUUID();
    const relOtherPayId = crypto.randomUUID();
    const now = "2026-12-13T15:00:00.000Z";

    await pg.query(
      `INSERT INTO payment_transactions
         (id, user_id, provider, provider_payment_intent_id, status, created_at, updated_at, metadata)
       VALUES
         ($1, $4, $7, 'pay_rel_sub', $8, $9, $9, '{}'),
         ($2, $5, $7, 'pay_rel_same', $8, $9, $9, '{}'),
         ($3, $6, $7, 'pay_rel_other', $8, $9, $9, '{}')`,
      [
        subjectPayId,
        relSamePayId,
        relOtherPayId,
        subjectId,
        relatedSameId,
        relatedOtherId,
        PaymentProvider.WHOP,
        PaymentStatus.SUCCEEDED,
        now,
      ],
    );
    for (const [id, name, last4] of [
      ["pay_rel_sub", "John Smith", "4444"],
      ["pay_rel_same", "Mr. Jon Smith", "5555"],
      ["pay_rel_other", "Claire Bennett", "6666"],
    ] as const) {
      await pg.query(
        `INSERT INTO payment_webhooks (provider_event_id, event_type, data)
         VALUES ($1, 'checkout.session.completed', $2)`,
        [
          `whop_payment_${id}`,
          {
            data: {
              id,
              paid_at: now,
              payment_method_type: "card",
              user: { id: `user_${id}` },
              payment_instrument: { card: whopCard(last4) },
              billing_address: { name },
            },
          },
        ],
      );
    }

    const currentEvidence = (await loadWhopEvidence(["pay_rel_sub"])).get(
      "pay_rel_sub",
    );
    const samePerson = await loadPaymentAttemptActivity({
      userId: subjectId,
      relatedUserIds: [relatedSameId],
      provider: PaymentProvider.WHOP,
      observedAt: new Date(now),
      currentEvidence,
      currentPaymentId: subjectPayId,
    });
    expect(samePerson.differentCardholderNames).toBe(false);

    const differentPerson = await loadPaymentAttemptActivity({
      userId: subjectId,
      relatedUserIds: [relatedOtherId],
      provider: PaymentProvider.WHOP,
      observedAt: new Date(now),
      currentEvidence,
      currentPaymentId: subjectPayId,
    });
    expect(differentPerson.differentCardholderNames).toBe(true);
    expect(differentPerson.recentCardCount).toBe(1);
  });
});

it("loads signed decline details for ops and identifies the ledger row to exclude from velocity", async () => {
  const { loadPaymentAttemptActivity } = await import("./activity");
  const userId = crypto.randomUUID();
  const paidId = crypto.randomUUID();
  const failedId = crypto.randomUUID();
  const otherId = crypto.randomUUID();
  const paidAt = "2026-01-03T12:15:00.000Z";
  const failedAt = "2026-01-03T12:13:00.000Z";
  const same = { ...whopCard("6842"), issuing_country: "TH" };
  const different = { ...same, last4: "6843" };
  const account = "fixture_same_card";
  for (const [id, intent, card, name, status, code] of [
    [
      failedId,
      "pay_fixture_retry",
      same,
      "Kawin Silarom",
      PaymentStatus.FAILED,
      "insufficient_funds",
    ],
    [
      otherId,
      "pay_fixture_other_retry",
      different,
      "Kawin Silarom",
      PaymentStatus.FAILED,
      "bank_declined",
    ],
    [
      paidId,
      "pay_fixture_captured",
      same,
      "กวิน ศิลารมย์",
      PaymentStatus.SUCCEEDED,
      null,
    ],
  ] as const) {
    const time = code ? failedAt : paidAt;
    // Whop's stored declines carry the issuer number and last4 but null expiry.
    const attemptCard = code
      ? { ...card, exp_month: null, exp_year: null }
      : card;
    const whopAttempt = {
      attemptedAt: time,
      providerAccount: account,
      cardFingerprint: whopCardFingerprint(attemptCard),
      cardNumberKey: whopCardNumberKey(attemptCard),
      cardholderTokens: cardholderTokenKeys(name),
      cardholderKey: cardholderComparisonKey(name),
    };
    await pg.query(
      `INSERT INTO payment_transactions
        (id, user_id, provider, provider_payment_intent_id, status, created_at, updated_at, metadata, failure_code, amount)
        VALUES ($1,$2,$3,$4,$5,$6,$6,$7,$8,18.75)`,
      [
        id,
        userId,
        PaymentProvider.WHOP,
        intent,
        status,
        time,
        code ? { whopAttempt } : {},
        code,
      ],
    );
    const providerData = {
      id: intent,
      paid_at: code ? null : paidAt,
      payment_instrument: { card: attemptCard },
      user: { id: account },
      billing_address: { name, country: "TH" },
    };
    const mail = code
      ? encryptWhopAttemptMailEvidence(
          JSON.stringify({ data: providerData }),
          intent,
        )
      : undefined;
    if (code) {
      expect(mail).toBeDefined();
      expect(mail).not.toContain(name);
    }
    await pg.query(
      "INSERT INTO payment_webhooks (provider_event_id,event_type,data) VALUES ($1,$2,$3)",
      [
        code ? `whop_failure_${intent}` : `whop_payment_${intent}`,
        code ? "payment_intent.payment_failed" : "checkout.session.completed",
        {
          data: code
            ? { id: intent, whopAttempt, cardholderMail: mail }
            : providerData,
        },
      ],
    );
  }
  const input = {
    userId,
    provider: PaymentProvider.WHOP,
    observedAt: new Date(paidAt),
    currentPaymentId: paidId,
  };
  const scoring = await loadPaymentAttemptActivity(input);
  const review = await loadPaymentAttemptActivity({
    ...input,
    includeCardholderAttempts: true,
  });
  const { cardholderAttempts, ...metrics } = review;
  expect(metrics).toEqual(scoring);
  expect(metrics).toMatchObject({
    recoveredAttemptIds: [failedId],
    sameAmountAfterInsufficientFunds: 1,
    softDeclines: 1,
    failedAttempts24h: 1,
    cardholderNames24h: 1,
    differentCardholderNames: false,
  });
  expect(cardholderAttempts).toHaveLength(3);
  expect(cardholderAttempts).toContainEqual({
    attemptedAt: new Date(failedAt),
    name: "Kawin Silarom",
    last4: "6842",
    country: "TH",
    status: "failed",
  });
  expect(cardholderAttempts).toContainEqual({
    attemptedAt: new Date(paidAt),
    name: "กวิน ศิลารมย์",
    last4: "6842",
    country: "TH",
    status: "paid",
  });
});

it("includes the current high-value authorization in the cluster before the checkout has a payment intent", async () => {
  const { loadPaymentAttemptActivity } = await import("./activity");
  const userId = crypto.randomUUID();
  const currentId = crypto.randomUUID();
  const authorizedAt = new Date("2026-12-20T23:10:00Z");
  const priorAt = new Date("2026-12-20T23:02:00Z");
  const prior = [
    { intent: "pay_cluster_prior_one", name: "Alice Smith" },
    { intent: "pay_cluster_prior_two", name: "Thomas Lang" },
  ];
  for (const { intent, name } of prior) {
    await pg.query(
      `insert into payment_transactions
        (id, user_id, provider, provider_payment_intent_id, mode, amount, status, created_at, updated_at)
        values (gen_random_uuid(), $1, $2, $3, 'enums.checkoutMode.subscription', 94, $4, $5, $5)`,
      [userId, PaymentProvider.WHOP, intent, PaymentStatus.SUCCEEDED, priorAt],
    );
    await pg.query(
      "insert into payment_webhooks (provider_event_id, event_type, data, created_at) values ($1,$2,$3,$4)",
      [
        `whop_payment_${intent}`,
        "invoice.paid",
        {
          data: {
            paid_at: priorAt.toISOString(),
            payment_method_type: "card",
            billing_address: { name },
          },
        },
        priorAt,
      ],
    );
  }
  await pg.query(
    `insert into payment_transactions
      (id, user_id, provider, mode, amount, status, created_at, updated_at)
      values ($1, $2, $3, 'enums.checkoutMode.subscription', 94, $4, $5, $5)`,
    [
      currentId,
      userId,
      PaymentProvider.WHOP,
      PaymentStatus.PENDING,
      authorizedAt,
    ],
  );
  const activity = await loadPaymentAttemptActivity({
    userId,
    provider: PaymentProvider.WHOP,
    observedAt: authorizedAt,
    currentPaymentId: currentId,
    authorizedPaymentId: "pay_cluster_current",
    currentEvidence: {
      paidAt: authorizedAt.toISOString(),
      method: "card",
      cardholderName: "Jane Jones",
    },
  });
  expect(activity.purchaseCluster).toEqual({ payments: 3, names: 3 });
  expect(activity.recentPaidCount).toBe(2);
});

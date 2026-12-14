import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it, mock } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";

import { PaymentProvider, PaymentStatus } from "../enum";
import { cardholderComparisonKey } from "../providers/whop/attempt-evidence";
import { cardholderTokenKeys } from "./card-identity/name-tokens";
import { whopCardFingerprint } from "./card-identity/whop";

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

function whopCard(last4: string) {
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
            providerAccount: "whop_user_2",
            cardholderTokens: cardholderTokenKeys("Daniel Brooks"),
            cardholderKey: cardholderComparisonKey("Daniel Brooks"),
          },
        },
        {
          whopAttempt: {
            attemptedAt: openAt,
            cardFingerprint: whopCardFingerprint(card3),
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

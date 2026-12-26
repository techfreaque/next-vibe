import { describe, expect, it } from "bun:test";
import { eq, inArray } from "drizzle-orm";
import { db } from "next-vibe/database";
import { pgliteReady } from "next-vibe/database/client";
import { createEndpointLogger } from "next-vibe/logger/server";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";

import { paymentDisputes, paymentTransactions, paymentWebhooks } from "../db";
import {
  CheckoutMode,
  DisputeStatus,
  PaymentProvider,
  PaymentStatus,
} from "../enum";
import { mapWhopWebhook, WHOP_ISSUER_ALERT_EVENT } from "../providers/whop/events";
import {
  decideIssuerFlag,
  type IssuerFlagCandidate,
  reviewIssuerFlag,
} from "./issuer-flag";
import { WHOP_PAYMENT_PREFIX } from "./provider-evidence";

const logger = createEndpointLogger(false, "en-US");
const card = {
  attemptCardIdentity: "card-1",
  providerAccount: "buyer-1",
  threeDsVerified: false,
};
const flagged = { userId: "u1", reason: "dispute_alert", evidence: card };
const candidate = (
  id: string,
  userId: string,
  evidence: IssuerFlagCandidate["evidence"],
): IssuerFlagCandidate => ({ id, userId, evidence });

function split(
  source: Parameters<typeof decideIssuerFlag>[0],
  rows: IssuerFlagCandidate[],
): { refund: string[]; review: string[] } {
  const { refund, review } = decideIssuerFlag(source, rows);
  return {
    refund: refund.map(({ id }) => id),
    review: review.map(({ id }) => id),
  };
}

describe("decideIssuerFlag", () => {
  it("clears the same card anywhere and the same buyer on the same account", () => {
    expect(
      split(flagged, [
        candidate("same-card", "u1", card),
        candidate("other-card", "u1", { ...card, attemptCardIdentity: "c2" }),
        candidate("linked-card", "u2", { ...card, providerAccount: "b2" }),
      ]),
    ).toEqual({ refund: ["same-card", "other-card", "linked-card"], review: [] });
  });

  it("leaves verified, unknown and linked other-card payments to a person", () => {
    expect(
      split(flagged, [
        candidate("verified", "u1", { ...card, threeDsVerified: true }),
        candidate("unknown", "u1", undefined),
        candidate("linked", "u2", { ...card, attemptCardIdentity: "c2" }),
      ]),
    ).toEqual({ refund: [], review: ["verified", "unknown", "linked"] });
  });

  it("never clears on a dispute that is not about fraud, or without evidence", () => {
    const rows = [candidate("same-card", "u1", card)];
    expect(
      split({ ...flagged, reason: "product_not_received" }, rows).refund,
    ).toEqual([]);
    expect(split({ userId: "u1", reason: "fraud" }, rows).refund).toEqual([]);
    expect(
      split({ userId: "u1", reason: "fraud", evidence: {} }, [
        candidate("empty", "u1", {}),
      ]).refund,
    ).toEqual([]);
  });
});

it("maps a Whop early fraud warning to the issuer alert event", () => {
  const mapped = mapWhopWebhook(
    {
      id: "msg_fixture",
      type: "dispute_alert.created",
      data: {
        id: "dspa_fixture",
        payment_id: "pay_fixture",
        type: "early_fraud_warning",
        reason: "fraud",
      },
    },
    { membership: null, payment: null },
  );
  expect(mapped).toEqual({
    kind: "event",
    event: {
      id: "whop_alert_dspa_fixture",
      type: WHOP_ISSUER_ALERT_EVENT,
      data: {
        id: "dspa_fixture",
        payment_intent: "pay_fixture",
        reason: "fraud",
        status: "early_fraud_warning",
      },
    },
  });
});

it("reviews only open payments and refunds nothing while switched off", async () => {
  await pgliteReady;
  const created = await createTestUser(
    `issuer-flag-${crypto.randomUUID()}@example.test`,
  );
  expect(created.success).toBe(true);
  if (!created.success) {
    return;
  }
  const userId = created.data.user.id;
  const intents: string[] = [];
  const pay = async (
    status: (typeof PaymentStatus)[keyof typeof PaymentStatus],
  ): Promise<string> => {
    const intent = `pay_${crypto.randomUUID().replaceAll("-", "")}`;
    intents.push(intent);
    await db.insert(paymentWebhooks).values({
      providerEventId: `${WHOP_PAYMENT_PREFIX}${intent}`,
      eventType: "checkout.session.completed",
      processed: true,
      data: JSON.stringify({
        data: {
          id: intent,
          payment_method_type: "card",
          three_ds_verified: false,
          user: { id: `user_${userId}` },
          payment_instrument: {
            card: {
              brand: "visa",
              issuer_identification_number: "42424242",
              last4: "4242",
              exp_month: 1,
              exp_year: 2030,
            },
          },
        },
      }),
    });
    const [row] = await db
      .insert(paymentTransactions)
      .values({
        userId,
        providerSessionId: `ch_${intent}`,
        providerPaymentIntentId: intent,
        amount: "20.00",
        currency: "USD",
        provider: PaymentProvider.WHOP,
        mode: CheckoutMode.PAYMENT,
        status,
      })
      .returning({ id: paymentTransactions.id });
    return row?.id ?? "";
  };
  try {
    const flaggedId = await pay(PaymentStatus.REFUNDED);
    const open = await pay(PaymentStatus.SUCCEEDED);
    const disputed = await pay(PaymentStatus.SUCCEEDED);
    await pay(PaymentStatus.REFUNDED);
    await db.insert(paymentDisputes).values({
      userId,
      transactionId: disputed,
      providerDisputeId: `dp_${disputed}`,
      amount: "20.00",
      currency: "USD",
      status: DisputeStatus.NEEDS_RESPONSE,
      reason: "fraudulent",
    });
    const alerts: string[] = [];
    const refunds: string[][] = [];
    const deps = {
      autoRefund: false,
      alert: async ({ paymentId }: { paymentId: string }): Promise<boolean> => {
        alerts.push(paymentId);
        return true;
      },
      refund: async ({ paymentIds }: { paymentIds: string[] }): Promise<void> => {
        refunds.push(paymentIds);
      },
    };
    const input = { transactionId: flaggedId, reason: "dispute_alert" };
    expect(await reviewIssuerFlag(input, logger, deps)).toEqual({
      refund: [open],
      review: [],
    });
    expect(alerts).toEqual([flaggedId]);
    expect(refunds).toEqual([]);

    await reviewIssuerFlag(input, logger, { ...deps, autoRefund: true });
    expect(refunds).toEqual([[open]]);

    // A warning without a refund or dispute leaves the flagged payment open.
    const warning = { transactionId: open, reason: "fraud" };
    expect((await reviewIssuerFlag(warning, logger, deps)).refund).toEqual([
      open,
    ]);
  } finally {
    await deleteTestUser(userId);
    await db
      .delete(paymentTransactions)
      .where(inArray(paymentTransactions.providerPaymentIntentId, intents));
    for (const intent of intents) {
      await db
        .delete(paymentWebhooks)
        .where(
          eq(
            paymentWebhooks.providerEventId,
            `${WHOP_PAYMENT_PREFIX}${intent}`,
          ),
        );
    }
  }
}, 30_000);

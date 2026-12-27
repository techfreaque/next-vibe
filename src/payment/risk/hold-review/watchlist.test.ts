import { afterEach, beforeEach, describe, expect, it } from "bun:test";
import { eq, inArray } from "drizzle-orm";
import { db } from "next-vibe/database";
import { pgliteReady } from "next-vibe/database/client";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";

import { creditTransactions, creditWallets } from "@/credits/db";
import { CreditTransactionType } from "@/credits/enum";

import { paymentTransactions, paymentWebhooks } from "../../db";
import { CheckoutMode, PaymentProvider, PaymentStatus } from "../../enum";
import { encryptWhopAttemptMailEvidence } from "../../providers/whop/attempt-evidence";
import { cardholderTokenKeys } from "../card-identity/name-tokens";
import { loadSavedCardWatchEmails } from "./watchlist";
import { whopPaymentNeedsWatch } from "./watchlist-trigger";

let buyerId: string | null = null;
let buyerEmail: string;
const failedEvents: string[] = [];

beforeEach(async () => {
  await pgliteReady;
  buyerEmail = `whop-watch-${crypto.randomUUID()}@example.test`;
  const created = await createTestUser(buyerEmail);
  expect(created.success).toBe(true);
  buyerId = created.success ? created.data.user.id : null;
});

afterEach(async () => {
  const userId = buyerId;
  buyerId = null;
  if (failedEvents.length > 0) {
    await db
      .delete(paymentWebhooks)
      .where(inArray(paymentWebhooks.providerEventId, failedEvents));
    failedEvents.length = 0;
  }
  if (userId) {
    await deleteTestUser(userId);
  }
});

describe("card-testing watch", () => {
  it("watches failures under unrelated names on distinct cards", async () => {
    const userId = buyerId;
    expect(userId).not.toBeNull();
    if (!userId) {
      return;
    }
    const observedAt = new Date();
    const attemptedAt = new Date(observedAt.getTime() - 1_000);
    const failed = async (card: string, name: string): Promise<void> => {
      const id = `pay_${crypto.randomUUID().replaceAll("-", "")}`;
      const providerEventId = `whop_failure_${id}`;
      const whopAttempt = {
        attemptedAt: attemptedAt.toISOString(),
        cardNumberKey: card,
        cardholderTokens: cardholderTokenKeys(name),
      };
      await db.insert(paymentTransactions).values({
        userId,
        providerPaymentIntentId: id,
        amount: "7.48",
        currency: "EUR",
        provider: PaymentProvider.WHOP,
        mode: CheckoutMode.SUBSCRIPTION,
        status: PaymentStatus.FAILED,
        metadata: { whopAttempt },
        createdAt: attemptedAt,
        updatedAt: attemptedAt,
      });
      failedEvents.push(providerEventId);
      await db.insert(paymentWebhooks).values({
        providerEventId,
        eventType: "payment_intent.payment_failed",
        createdAt: attemptedAt,
        data: {
          data: {
            id,
            whopAttempt,
            cardholderMail: encryptWhopAttemptMailEvidence(
              JSON.stringify({ data: { id, billing_address: { name } } }),
              id,
            ),
          },
        },
      });
    };
    const watched = async (): Promise<boolean> =>
      (await loadSavedCardWatchEmails(observedAt)).includes(buyerEmail);
    await failed("fixture-card-1", "Célia Sutter");
    expect(await watched()).toBe(false);
    await failed("fixture-card-2", "Celia Sutter");
    expect(await watched()).toBe(false);
    await failed("fixture-card-3", "Boris Finch");
    expect(await watched()).toBe(true);
  });
});

describe("unused first-period plan watch", () => {
  it("watches unverified first-period subscriptions until 10% of credits are used", async () => {
    const userId = buyerId;
    expect(userId).not.toBeNull();
    if (!userId) {
      return;
    }
    const observedAt = new Date();
    const grantedAt = new Date(observedAt.getTime() - 60_000);
    const payId = `pay_${crypto.randomUUID().replaceAll("-", "")}`;
    const providerEventId = `whop_payment_${payId}`;
    failedEvents.push(providerEventId);
    const webhookBody = JSON.stringify({
      id: `msg_${payId}`,
      type: "payment.succeeded",
      data: {
        id: payId,
        payment_method_type: "card",
        three_ds_verified: false,
        avs_check: "UNAVAILABLE",
        billing_reason: "subscription_create",
        customer_email: buyerEmail,
        metadata: { type: "subscription" },
      },
    });
    expect(whopPaymentNeedsWatch(webhookBody)).toBe(true);
    expect(
      whopPaymentNeedsWatch(
        JSON.stringify({
          id: `msg_verified_${payId}`,
          type: "payment.succeeded",
          data: {
            id: payId,
            payment_method_type: "card",
            three_ds_verified: true,
            avs_check: "PASS",
            billing_reason: "subscription_create",
            metadata: { type: "subscription" },
          },
        }),
      ),
    ).toBe(false);

    await db.insert(paymentTransactions).values({
      userId,
      providerPaymentIntentId: payId,
      amount: "7.50",
      currency: "EUR",
      provider: PaymentProvider.WHOP,
      mode: CheckoutMode.SUBSCRIPTION,
      status: PaymentStatus.SUCCEEDED,
      metadata: { type: "subscription" },
      createdAt: grantedAt,
      updatedAt: grantedAt,
    });
    await db.insert(paymentWebhooks).values({
      providerEventId,
      eventType: "checkout.session.completed",
      data: webhookBody,
      createdAt: grantedAt,
    });
    const [existingWallet] = await db
      .select({ id: creditWallets.id })
      .from(creditWallets)
      .where(eq(creditWallets.userId, userId))
      .limit(1);
    const wallet =
      existingWallet ??
      (
        await db
          .insert(creditWallets)
          .values({ userId, balance: 800 })
          .returning({ id: creditWallets.id })
      )[0];
    await db.insert(creditTransactions).values({
      walletId: wallet.id,
      amount: 800,
      balanceAfter: 800,
      type: CreditTransactionType.SUBSCRIPTION,
      metadata: { sessionId: "renewal_mem_fixture_1" },
      createdAt: grantedAt,
    });

    expect((await loadSavedCardWatchEmails(observedAt)).includes(buyerEmail)).toBe(true);

    // Once >= 10% (80 credits) are used, the buyer drops off the unused-plan watch.
    await db.insert(creditTransactions).values({
      walletId: wallet.id,
      amount: -85,
      balanceAfter: 715,
      type: CreditTransactionType.USAGE,
      createdAt: new Date(grantedAt.getTime() + 10_000),
    });
    expect((await loadSavedCardWatchEmails(observedAt)).includes(buyerEmail)).toBe(false);
  });
});

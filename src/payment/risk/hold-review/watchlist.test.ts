import { afterEach, beforeEach, describe, expect, it } from "bun:test";
import { inArray } from "drizzle-orm";
import { db } from "next-vibe/database";
import { pgliteReady } from "next-vibe/database/client";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";

import { paymentTransactions, paymentWebhooks } from "../../db";
import { CheckoutMode, PaymentProvider, PaymentStatus } from "../../enum";
import { encryptWhopAttemptMailEvidence } from "../../providers/whop/attempt-evidence";
import { cardholderTokenKeys } from "../card-identity/name-tokens";
import { loadSavedCardWatchEmails } from "./watchlist";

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
    const failed = async (card: string, name: string): Promise<void> => {
      const id = `pay_${crypto.randomUUID().replaceAll("-", "")}`;
      const providerEventId = `whop_failure_${id}`;
      const whopAttempt = {
        attemptedAt: new Date().toISOString(),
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
      });
      failedEvents.push(providerEventId);
      await db.insert(paymentWebhooks).values({
        providerEventId,
        eventType: "payment_intent.payment_failed",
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
      (await loadSavedCardWatchEmails()).includes(buyerEmail);
    await failed("fixture-card-1", "Célia Sutter");
    expect(await watched()).toBe(false);
    await failed("fixture-card-2", "Celia Sutter");
    expect(await watched()).toBe(false);
    await failed("fixture-card-3", "Boris Finch");
    expect(await watched()).toBe(true);
  });
});

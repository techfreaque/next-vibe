import { afterEach, beforeEach, describe, expect, it } from "bun:test";
import { db } from "next-vibe/database";
import { pgliteReady } from "next-vibe/database/client";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";

import { paymentTransactions } from "../../db";
import { CheckoutMode, PaymentProvider, PaymentStatus } from "../../enum";
import { loadSavedCardWatchEmails } from "./watchlist";

let buyerId: string | null = null;

beforeEach(async () => {
  await pgliteReady;
  const created = await createTestUser(
    `whop-watch-${crypto.randomUUID()}@example.test`,
  );
  expect(created.success).toBe(true);
  buyerId = created.success ? created.data.user.id : null;
});

afterEach(async () => {
  const userId = buyerId;
  buyerId = null;
  if (userId) {
    await deleteTestUser(userId);
  }
});

describe("card-testing watch", () => {
  it("watches an account after two failed card attempts, not after one", async () => {
    const userId = buyerId;
    expect(userId).not.toBeNull();
    if (!userId) {
      return;
    }
    const failed = (): Promise<unknown> =>
      db.insert(paymentTransactions).values({
        userId,
        amount: "7.48",
        currency: "EUR",
        provider: PaymentProvider.WHOP,
        mode: CheckoutMode.SUBSCRIPTION,
        status: PaymentStatus.FAILED,
      });
    const watched = async (): Promise<boolean> =>
      (await loadSavedCardWatchEmails()).some((email) =>
        email.startsWith("whop-watch-"),
      );
    await failed();
    expect(await watched()).toBe(false);
    await failed();
    expect(await watched()).toBe(true);
  });
});

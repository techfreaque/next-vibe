/**
 * Pending checkouts older than the cutoff become EXPIRED (real DB); fresh,
 * settling and paid rows stay untouched; a dry run only counts.
 */

import { inArray } from "drizzle-orm";
import { db } from "next-vibe/database";
import { pgliteReady } from "next-vibe/database/client";
import { createEndpointLogger } from "next-vibe/logger/server";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { paymentTransactions } from "../db";
import { CheckoutMode, PaymentProvider, PaymentStatus } from "../enum";
import { scopedTranslation } from "./i18n";
import { PaymentExpirePendingRepository } from "./repository";

const logger = createEndpointLogger(false, "en-US");
const { t } = scopedTranslation.scopedT("en-US");
const HOUR = 60 * 60 * 1000;

describe("expire pending payments", () => {
  let userId = "";
  const ids: Record<string, string> = {};

  beforeAll(async () => {
    await pgliteReady;
    const created = await createTestUser(
      `expire-pending-${crypto.randomUUID()}@example.test`,
    );
    if (!created.success) {
      throw new Error("test user setup failed");
    }
    userId = created.data.user.id;
    const now = Date.now();
    const rows = [
      ["stale", PaymentStatus.PENDING, now - 30 * HOUR],
      ["fresh", PaymentStatus.PENDING, now - 2 * HOUR],
      ["settling", PaymentStatus.PROCESSING, now - 30 * HOUR],
      ["paid", PaymentStatus.SUCCEEDED, now - 30 * HOUR],
    ] as const;
    for (const [key, status, createdAt] of rows) {
      const [row] = await db
        .insert(paymentTransactions)
        .values({
          userId,
          providerSessionId: `ch_expire_${key}_${crypto.randomUUID()}`,
          amount: "8.00",
          currency: "USD",
          provider: PaymentProvider.WHOP,
          mode: CheckoutMode.SUBSCRIPTION,
          status,
          createdAt: new Date(createdAt),
        })
        .returning({ id: paymentTransactions.id });
      ids[key] = row.id;
    }
  });

  afterAll(async () => {
    if (userId) {
      await deleteTestUser(userId);
    }
  });

  async function statuses(): Promise<Record<string, string>> {
    const rows = await db
      .select({ id: paymentTransactions.id, status: paymentTransactions.status })
      .from(paymentTransactions)
      .where(inArray(paymentTransactions.id, Object.values(ids)));
    const byId = new Map(rows.map((row) => [row.id, row.status]));
    return Object.fromEntries(
      Object.entries(ids).map(([key, id]) => [key, byId.get(id) ?? ""]),
    );
  }

  it("counts without changing anything on a dry run", async () => {
    const result = await PaymentExpirePendingRepository.expire(
      { olderThanHours: 24, dryRun: true },
      logger,
      t,
    );
    expect(result.success && result.data.dryRunApplied).toBe(true);
    expect(result.success && result.data.expiredCount).toBeGreaterThanOrEqual(1);
    expect((await statuses()).stale).toBe(PaymentStatus.PENDING);
  });

  it("expires only pending rows older than the cutoff", async () => {
    const result = await PaymentExpirePendingRepository.expire(
      { olderThanHours: 24, dryRun: false },
      logger,
      t,
    );
    expect(result.success, JSON.stringify(result)).toBe(true);
    expect(await statuses()).toEqual({
      stale: PaymentStatus.EXPIRED,
      fresh: PaymentStatus.PENDING,
      settling: PaymentStatus.PROCESSING,
      paid: PaymentStatus.SUCCEEDED,
    });
  });
});

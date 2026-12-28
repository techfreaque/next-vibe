/** Overlapping expiry runs on the real database settle a pack once. */

import "server-only";

import { and, eq, sql } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { createEndpointLogger } from "next-vibe/logger/server";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";
import { expect, it, vi } from "vitest";

import { creditPacks, creditTransactions, creditWallets } from "../db";
import { CreditTransactionType } from "../enum";
import { scopedTranslation } from "../i18n";
import { CreditRepository } from "../repository";

const logger = createEndpointLogger(false, defaultLocale);
const { t } = scopedTranslation.scopedT(defaultLocale);
const DAY_MS = 24 * 60 * 60 * 1000;

it("settles an expired pack once and without an error when runs overlap", async () => {
  const stamp = crypto.randomUUID();
  const created = await createTestUser(`expire-${stamp}@example.com`);
  if (!created.success) {
    throw new Error(created.message);
  }
  const userId = created.data.user.id;
  try {
    for (const name of ["ending", "current"]) {
      const granted = await CreditRepository.addUserCredits(
        userId,
        800,
        "subscription",
        logger,
        t,
        new Date(Date.now() + DAY_MS),
        `${name}-${stamp}`,
      );
      expect(granted.success).toBe(true);
    }
    const [ended] = await db
      .update(creditPacks)
      .set({ expiresAt: new Date(Date.now() - DAY_MS) })
      .where(sql`${creditPacks.metadata}->>'sessionId' = ${`ending-${stamp}`}`)
      .returning({ walletId: creditPacks.walletId });
    const walletId = ended?.walletId ?? "";

    const errors = vi.spyOn(logger, "error");
    const runs = await Promise.all(
      Array.from({ length: 6 }, () =>
        CreditRepository.expireCredits(logger, t),
      ),
    );
    expect(runs.every((run) => run.success)).toBe(true);
    expect(errors).not.toHaveBeenCalled();

    const [wallet] = await db
      .select({ balance: creditWallets.balance })
      .from(creditWallets)
      .where(eq(creditWallets.id, walletId));
    expect(Number(wallet?.balance)).toBe(800);
    const expiries = await db
      .select({ amount: creditTransactions.amount })
      .from(creditTransactions)
      .where(
        and(
          eq(creditTransactions.walletId, walletId),
          eq(creditTransactions.type, CreditTransactionType.EXPIRY),
        ),
      );
    expect(expiries.map(({ amount }) => Number(amount))).toEqual([-800]);
  } finally {
    await deleteTestUser(userId);
  }
}, 30_000);

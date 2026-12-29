/** Purchases count once, canceled ones not, and an unrecorded amount is unknown. */
import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, it, mock } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import type { SenseResult } from "next-vibe/dataflow/views/contracts/schema";
import { users } from "next-vibe/identity/user/db";
import { createEndpointLogger } from "next-vibe/logger/server";
import { looseTable } from "next-vibe/tooling/testing/testing-suite/loose-table";

import { creditPacks, creditTransactions, creditWallets } from "@/credits/db";
import { CreditPackType } from "@/credits/enum";

import {
  payoutRequests,
  REFERRAL_EARNING_CURRENCY,
  referralCodes,
  referralEarnings,
  userReferrals,
} from "../db";
import { PayoutCurrency, PayoutStatus, ReferralEarningStatus } from "../enum";

const pg = new PGlite();
const testDb = drizzle({ client: pg });
void mock.module("next-vibe/database", () => ({ db: testDb }));

const PARTNER = crypto.randomUUID();
const LEGACY_PARTNER = crypto.randomUUID();
const BUYER = crypto.randomUUID();

function value(result: SenseResult | undefined): number | string | null {
  return result?.kind === "scalar" ? result.current.value : null;
}

async function figures(userId: string): Promise<(number | string | null)[]> {
  const { ReferralFiguresRepository } = await import("./repository");
  const answer = await ReferralFiguresRepository.read(
    userId,
    {},
    createEndpointLogger(false, "en-US"),
    "en-US",
  );
  if (!answer.success) {
    expect.unreachable(answer.message);
  }
  const { signups, purchaseValue, earned, available } = answer.data;
  return [signups, purchaseValue, earned, available].map(value);
}

beforeAll(async () => {
  for (const table of [
    users,
    referralCodes,
    referralEarnings,
    userReferrals,
    payoutRequests,
    creditWallets,
    creditPacks,
    creditTransactions,
  ]) {
    await pg.exec(looseTable(table));
  }
  await pg.query("INSERT INTO users (id) VALUES ($1), ($2)", [
    PARTNER,
    LEGACY_PARTNER,
  ]);
  const earning = (
    earnerUserId: string,
    transactionId: string,
    amountCents: number,
    baseAmountUsdCents: number | null,
    status: typeof referralEarnings.$inferInsert.status = ReferralEarningStatus.CONFIRMED,
  ): typeof referralEarnings.$inferInsert => ({
    earnerUserId,
    sourceUserId: BUYER,
    transactionId,
    level: 0,
    amountCents,
    baseAmountUsdCents,
    currency: REFERRAL_EARNING_CURRENCY,
    status,
  });
  const twice = crypto.randomUUID();
  await testDb
    .insert(referralEarnings)
    .values([
      earning(PARTNER, twice, 1700, 12345),
      { ...earning(PARTNER, twice, 300, 12345), level: 1 },
      earning(PARTNER, crypto.randomUUID(), 300, 2500),
      earning(
        PARTNER,
        crypto.randomUUID(),
        800,
        99999,
        ReferralEarningStatus.CANCELED,
      ),
      earning(LEGACY_PARTNER, crypto.randomUUID(), 500, null),
    ]);
  await testDb.insert(userReferrals).values({
    referrerUserId: PARTNER,
    referredUserId: BUYER,
    referralCodeId: crypto.randomUUID(),
  });
  const walletId = crypto.randomUUID();
  await testDb.insert(creditWallets).values({ id: walletId, userId: PARTNER });
  await testDb.insert(creditPacks).values([
    {
      walletId,
      originalAmount: 2000,
      remaining: 1250,
      type: CreditPackType.EARNED,
    },
    {
      walletId,
      originalAmount: 900,
      remaining: 900,
      type: CreditPackType.BONUS,
    },
  ]);
  await testDb.insert(payoutRequests).values({
    userId: PARTNER,
    amountCents: 450,
    currency: PayoutCurrency.USDC,
    status: PayoutStatus.PENDING,
  });
});
afterAll(async () => {
  await pg.close();
});

it("adds up signups, purchases, commissions and the free balance", async () => {
  expect(await figures(PARTNER)).toEqual([1, 14845, 2300, 800]);
});

it("leaves the purchase value open when no amount was recorded", async () => {
  expect(await figures(LEGACY_PARTNER)).toEqual([0, null, 500, 0]);
});

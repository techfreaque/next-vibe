/**
 * Credit grant idempotency — integration tests against the real DB.
 *
 * Concurrent addUserCredits calls with the same idempotency key (webhook +
 * success redirect + parallel getSubscription safety nets) must mint exactly
 * one pack, one ledger row and one balance increment. Guarded by the unique
 * index uq_packs_session_id + ON CONFLICT DO NOTHING.
 */

import "server-only";

import { eq, inArray, sql } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { leads, userLeadLinks } from "next-vibe/identity/lead/db";
import { LeadSource, LeadStatus } from "next-vibe/identity/lead/enum";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import {
  createTestUser,
  deleteTestUser,
  type TestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { creditPacks, creditTransactions, creditWallets } from "./db";
import { CreditTransactionType } from "./enum";
import { scopedTranslation as creditsScopedTranslation } from "./i18n";
import { CreditRepository } from "./repository";

const logger = createEndpointLogger(false, defaultLocale);
const creditsT = creditsScopedTranslation.scopedT(defaultLocale).t;
const stamp = Date.now();
const CONCURRENCY = 10;
const GRANT = 800;

let buyer: TestUser;

async function walletBalance(userId: string): Promise<number> {
  const [wallet] = await db
    .select({ balance: creditWallets.balance })
    .from(creditWallets)
    .where(eq(creditWallets.userId, userId));
  return wallet?.balance ?? 0;
}

async function packsFor(key: string): Promise<string[]> {
  const rows = await db
    .select({ id: creditPacks.id })
    .from(creditPacks)
    .where(sql`${creditPacks.metadata}->>'sessionId' = ${key}`);
  return rows.map((r) => r.id);
}

async function grantRowsFor(packIds: string[]): Promise<number> {
  let count = 0;
  for (const packId of packIds) {
    const rows = await db
      .select({ id: creditTransactions.id })
      .from(creditTransactions)
      .where(eq(creditTransactions.packId, packId));
    count += rows.length;
  }
  return count;
}

describe("CreditRepository.addUserCredits idempotency", () => {
  beforeAll(async () => {
    const created = await createTestUser(`grant-idem-${stamp}@example.com`);
    expect(created.success).toBe(true);
    if (!created.success) {
      return;
    }
    buyer = created.data;
    // Create the wallet up front so the race is on the grant, not wallet creation
    const pool = await CreditRepository.getUserPool(
      buyer.user.id,
      logger,
      creditsT,
      defaultLocale,
    );
    expect(pool.success).toBe(true);
  });

  afterAll(async () => {
    await deleteTestUser(buyer.user.id);
  });

  it("concurrent grants with the same key mint exactly one pack", async () => {
    const key = `renewal_sub_test_race_${stamp}_1797164525000`;
    const before = await walletBalance(buyer.user.id);

    const results = await Promise.all(
      Array.from({ length: CONCURRENCY }, () =>
        CreditRepository.addUserCredits(
          buyer.user.id,
          GRANT,
          "subscription",
          logger,
          creditsT,
          new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
          key,
        ),
      ),
    );

    for (const result of results) {
      expect(result.success, JSON.stringify(result)).toBe(true);
    }
    const successes = results.flatMap((r) => (r.success ? [r.data] : []));
    const winners = successes.filter((r) => r.granted);
    expect(winners).toHaveLength(1);
    // Every caller gets the same (winning) pack back
    const packIds = new Set(successes.map((r) => r.packId));
    expect(packIds.size).toBe(1);

    const packs = await packsFor(key);
    expect(packs).toEqual([winners[0].packId]);
    expect(await grantRowsFor(packs)).toBe(1);
    expect(await walletBalance(buyer.user.id)).toBe(before + GRANT);
  });

  it("a later retry with the same key is a no-op returning the existing pack", async () => {
    const key = `cs_test_grant_idem_retry_${stamp}`;
    const first = await CreditRepository.addUserCredits(
      buyer.user.id,
      500,
      "permanent",
      logger,
      creditsT,
      undefined,
      key,
    );
    expect(first.success && first.data.granted).toBe(true);
    const afterFirst = await walletBalance(buyer.user.id);

    const retry = await CreditRepository.addUserCredits(
      buyer.user.id,
      500,
      "permanent",
      logger,
      creditsT,
      undefined,
      key,
    );
    expect(retry.success).toBe(true);
    if (!first.success || !retry.success) {
      return;
    }
    expect(retry.data).toEqual({ packId: first.data.packId, granted: false });
    expect(await walletBalance(buyer.user.id)).toBe(afterFirst);
    expect(await packsFor(key)).toHaveLength(1);
  });

  it("unkeyed grants are never deduplicated", async () => {
    const before = await walletBalance(buyer.user.id);
    const results = await Promise.all(
      Array.from({ length: 3 }, () =>
        CreditRepository.addUserCredits(
          buyer.user.id,
          10,
          "permanent",
          logger,
          creditsT,
        ),
      ),
    );
    expect(results.every((r) => r.success && r.data.granted)).toBe(true);
    expect(await walletBalance(buyer.user.id)).toBe(before + 30);
  });
});

describe("CreditRepository lead wallet creation concurrency and archived grant keys", () => {
  it("creates a single lead wallet and initial grant under concurrent balance reads", async () => {
    const [lead] = await db
      .insert(leads)
      .values({
        businessName: "",
        country: "GLOBAL",
        language: "en",
        source: LeadSource.WEBSITE,
        status: LeadStatus.NEW,
      })
      .returning({ id: leads.id });
    expect(lead).toBeDefined();
    if (!lead) {
      return;
    }
    const leadLogger = createEndpointLogger(false, defaultLocale);
    const errorSpy = vi
      .spyOn(leadLogger, "error")
      .mockImplementation(() => undefined);
    const warnSpy = vi
      .spyOn(leadLogger, "warn")
      .mockImplementation(() => undefined);
    try {
      const guest = {
        isPublic: true as const,
        leadId: lead.id,
        roles: [UserPermissionRole.PUBLIC],
      };
      const results = await Promise.all(
        Array.from({ length: CONCURRENCY }, () =>
          CreditRepository.getBalance(
            guest,
            leadLogger,
            creditsT,
            defaultLocale,
          ),
        ),
      );
      for (const result of results) {
        expect(result.success, JSON.stringify(result)).toBe(true);
      }
      const wallets = await db
        .select()
        .from(creditWallets)
        .where(eq(creditWallets.leadId, lead.id));
      expect(wallets).toHaveLength(1);
      const now = new Date();
      const periodId = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
      const grantKey = `free:lead:${lead.id}:${periodId}:initial`;
      const grants = await db
        .select({ id: creditTransactions.id })
        .from(creditTransactions)
        .where(sql`${creditTransactions.metadata}->>'grantKey' = ${grantKey}`);
      expect(grants).toHaveLength(1);
      expect(errorSpy).not.toHaveBeenCalled();
      expect(warnSpy).not.toHaveBeenCalled();
    } finally {
      errorSpy.mockRestore();
      warnSpy.mockRestore();
      const wallets = await db
        .select({ id: creditWallets.id })
        .from(creditWallets)
        .where(eq(creditWallets.leadId, lead.id));
      if (wallets.length > 0) {
        await db.delete(creditWallets).where(
          inArray(
            creditWallets.id,
            wallets.map((w) => w.id),
          ),
        );
      }
      await db.delete(leads).where(eq(leads.id, lead.id));
    }
  });

  it("recreates a lead wallet cleanly without duplicate-key rollback when an archived wallet still holds the period grantKey", async () => {
    const created = await createTestUser(`grant-archived-${stamp}@example.com`);
    expect(created.success).toBe(true);
    if (!created.success) {
      return;
    }
    const recreatedUser = created.data;
    const leadId = recreatedUser.user.leadId;
    const now = new Date();
    const periodId = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
    const grantKey = `free:lead:${leadId}:${periodId}:initial`;
    let archivedWalletId: string | undefined;
    const poolLogger = createEndpointLogger(false, defaultLocale);
    const errorSpy = vi
      .spyOn(poolLogger, "error")
      .mockImplementation(() => undefined);
    const warnSpy = vi
      .spyOn(poolLogger, "warn")
      .mockImplementation(() => undefined);
    try {
      // Remove any wallet created for this lead and simulate a pre-existing
      // archived lead wallet whose grantKey still occupies uq_transactions_grant_key
      // (prod 2026-12-14 11:33 UTC incident).
      await db.delete(creditWallets).where(eq(creditWallets.leadId, leadId));
      const [archivedWallet] = await db
        .insert(creditWallets)
        .values({
          userId: null,
          leadId: null,
          balance: 0,
          freeCreditsRemaining: 10,
          freePeriodStart: now,
          freePeriodId: periodId,
        })
        .returning({ id: creditWallets.id });
      archivedWalletId = archivedWallet?.id;
      expect(archivedWalletId).toBeDefined();
      if (!archivedWalletId) {
        return;
      }
      await db.insert(creditTransactions).values({
        walletId: archivedWalletId,
        amount: 20,
        balanceAfter: 0,
        type: CreditTransactionType.FREE_GRANT,
        freePeriodId: periodId,
        metadata: {
          reason: "initial_grant",
          grantKey,
        },
      });
      await db
        .insert(userLeadLinks)
        .values({
          userId: recreatedUser.user.id,
          leadId,
          linkReason: "signup",
        })
        .onConflictDoNothing();

      const results = await Promise.all(
        Array.from({ length: CONCURRENCY }, () =>
          CreditRepository.getUserPool(
            recreatedUser.user.id,
            poolLogger,
            creditsT,
            defaultLocale,
          ),
        ),
      );
      for (const result of results) {
        expect(result.success, JSON.stringify(result)).toBe(true);
        if (result.success) {
          expect(result.data.leadWallets).toHaveLength(1);
          expect(result.data.leadWallets[0]?.leadId).toBe(leadId);
          expect(result.data.leadWallets[0]?.freeCreditsRemaining).toBe(0);
        }
      }
      const grants = await db
        .select({ id: creditTransactions.id })
        .from(creditTransactions)
        .where(sql`${creditTransactions.metadata}->>'grantKey' = ${grantKey}`);
      expect(grants).toHaveLength(1);
      expect(errorSpy).not.toHaveBeenCalled();
      expect(warnSpy).not.toHaveBeenCalled();
    } finally {
      errorSpy.mockRestore();
      warnSpy.mockRestore();
      if (archivedWalletId) {
        await db
          .delete(creditWallets)
          .where(eq(creditWallets.id, archivedWalletId));
      }
      await deleteTestUser(recreatedUser.user.id);
    }
  });
});

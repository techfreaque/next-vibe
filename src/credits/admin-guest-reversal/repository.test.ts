import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, it, mock } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { permissionsRegistry } from "next-vibe/core/permissions/registry";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";

import { CreditFundingType, CreditTransactionType } from "../enum";
import { CreditUsageChannel } from "../usage-channel";
import definition from "./definition";
import { scopedTranslation } from "./i18n";
import { guestDebitWalletSetHash } from "./receipt";

const pg = new PGlite();
const db = drizzle(pg);
const logger = createEndpointLogger(false, defaultLocale);
const t = scopedTranslation.scopedT(defaultLocale).t;
const actorUserId = crypto.randomUUID();
const actorLeadId = crypto.randomUUID();
const admin: JwtPayloadType = {
  id: actorUserId,
  leadId: actorLeadId,
  isPublic: false,
  roles: [UserRole.ADMIN],
};
const originalCost = 8.234567;
const now = new Date();
const activePeriod = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;

beforeAll(async () => {
  const database = { ...(await import("next-vibe/database/index")) };
  const client = { ...(await import("next-vibe/database/client")) };
  void mock.module("next-vibe/database/index", () => ({
    ...database,
    db,
    isPglite: true,
    supportsAdvancedSql: false,
  }));
  void mock.module("next-vibe/database/client", () => ({ ...client, pool: pg }));
  await pg.exec(`
    CREATE TABLE users (id uuid PRIMARY KEY);
    CREATE TABLE leads (id uuid PRIMARY KEY, converted_user_id uuid, is_bot boolean DEFAULT false, metadata jsonb DEFAULT '{}');
    CREATE TABLE lead_lead_links (
      lead_id_1 uuid REFERENCES leads, lead_id_2 uuid REFERENCES leads, link_reason text
    );
    CREATE TABLE user_lead_links (
      user_id uuid REFERENCES users, lead_id uuid REFERENCES leads, created_at timestamp DEFAULT now()
    );
    CREATE TABLE credit_wallets (
      id uuid PRIMARY KEY, user_id uuid, lead_id uuid REFERENCES leads, deleted_user_ref text,
      balance numeric(16, 6), free_credits_remaining numeric(16, 6),
      free_period_start timestamp DEFAULT now(), free_period_id text,
      created_at timestamp DEFAULT now(), updated_at timestamp DEFAULT now()
    );
    CREATE TABLE credit_transactions (
      id uuid PRIMARY KEY, wallet_id uuid REFERENCES credit_wallets ON DELETE CASCADE,
      amount numeric(16, 6), balance_after numeric(16, 6), type text, model_id text,
      feature text, message_id uuid, provider_job_id text, pack_id uuid, free_period_id text,
      funding_type text, grant_reason text, journal_entry_id uuid, metadata jsonb, created_at timestamp DEFAULT now()
    );
    CREATE TABLE free_pool_claims (kind text, pool_key text, period text);
  `);
  for (const migration of [
    "20261220002617_public_onslaught",
    "20261220023421_powerful_magdalene",
    "20261221135031_special_archangel",
  ]) {
    await pg.exec(await Bun.file(`drizzle/${migration}.sql`).text());
  }
  await pg.query("INSERT INTO users VALUES ($1)", [actorUserId]);
});

afterAll(async () => {
  await pg.close();
});

async function createDebit(freePeriodId: string = activePeriod): Promise<{
  debitId: string;
  spendingLeadId: string;
  walletLeadId: string;
  walletId: string;
  caseReference: string;
}> {
  const debitId = crypto.randomUUID();
  const spendingLeadId = crypto.randomUUID();
  const walletLeadId = crypto.randomUUID();
  const walletId = crypto.randomUUID();
  await pg.query("INSERT INTO leads (id) VALUES ($1), ($2)", [spendingLeadId, walletLeadId]);
  await pg.query("INSERT INTO lead_lead_links VALUES ($1, $2, 'ip_match')", [spendingLeadId, walletLeadId]);
  await pg.query(
    `INSERT INTO credit_wallets (id, lead_id, free_credits_remaining, free_period_id, balance)
     VALUES ($1, $2, 20 - $3::numeric, $4, 0)`,
    [walletId, walletLeadId, originalCost, freePeriodId],
  );
  await pg.query(
    `INSERT INTO credit_transactions
     (id, wallet_id, amount, balance_after, type, free_period_id, funding_type, metadata)
     VALUES ($1, $2, -$3::numeric, 20 - $3::numeric, $4, $5, $6, $7::jsonb)`,
    [
      debitId,
      walletId,
      originalCost,
      CreditTransactionType.USAGE,
      freePeriodId,
      CreditFundingType.FREE_ALLOWANCE,
      JSON.stringify({
        cost: 9,
        freeCreditsUsed: originalCost,
        packCreditsUsed: 0,
        actorLeadId: spendingLeadId,
        channel: CreditUsageChannel.GUEST,
        publicCapPoolKey: `lead:${walletLeadId}`,
        guestDebitWalletSetHash: guestDebitWalletSetHash([{ id: walletId, leadId: walletLeadId }]),
      }),
    ],
  );
  return { debitId, spendingLeadId, walletLeadId, walletId, caseReference: "T-synthetic" };
}

async function reverse(data: typeof definition.POST.types.RequestOutput): ReturnType<
  (typeof import("../repository"))["CreditRepository"]["reverseGuestDebit"]
> {
  const { CreditRepository } = await import("../repository");
  return CreditRepository.reverseGuestDebit(data, admin, Platform.CLI, logger, t);
}

it("restricts the route to admins and hides it from AI", () => {
  const customer: JwtPayloadType = { ...admin, roles: [UserRole.CUSTOMER] };
  const guest: JwtPayloadType = { leadId: actorLeadId, isPublic: true, roles: [UserRole.PUBLIC] };
  expect(permissionsRegistry.validateEndpointAccess(definition.POST, admin, Platform.CLI).allowed).toBe(true);
  expect(permissionsRegistry.validateEndpointAccess(definition.POST, admin, Platform.AI).allowed).toBe(false);
  expect(permissionsRegistry.validateEndpointAccess(definition.POST, customer, Platform.NEXT_API).allowed).toBe(false);
  expect(permissionsRegistry.validateEndpointAccess(definition.POST, guest, Platform.NEXT_API).allowed).toBe(false);
});

it("restores wallet and monthly capacity once, keeps gross usage and replays after source deletion", async () => {
  const debit = await createDebit();
  const { getPoolBalance } = await import("../db-functions");
  const params = { p_user_id: null, p_lead_id: debit.spendingLeadId, p_free_cap: 20 };
  expect((await getPoolBalance.call(params, logger)).free).toBeCloseTo(20 - originalCost, 6);
  const responses = await Promise.all([reverse(debit), reverse(debit), reverse(debit)]);
  expect(responses.every((response) => response.success)).toBe(true);
  expect(responses.filter((response) => response.success && !response.data.replayed)).toHaveLength(1);
  expect((await getPoolBalance.call(params, logger)).free).toBe(20);
  expect(
    (await pg.query(
      "SELECT balance::text, free_credits_remaining::text FROM credit_wallets WHERE id = $1",
      [debit.walletId],
    )).rows,
  ).toEqual([{ balance: "0.000000", free_credits_remaining: "20.000000" }]);
  expect(
    (await pg.query(
      "SELECT amount::text FROM credit_transactions WHERE id = $1",
      [debit.debitId],
    )).rows,
  ).toEqual([{ amount: "-8.234567" }]);
  expect(
    (await pg.query(
      `SELECT spending_lead_id, wallet_lead_id, pool_lead_id, actor_user_id, case_reference
       FROM credit_guest_debit_reversals WHERE original_debit_id = $1`,
      [debit.debitId],
    )).rows,
  ).toEqual([{
    spending_lead_id: debit.spendingLeadId,
    wallet_lead_id: debit.walletLeadId,
    pool_lead_id: debit.walletLeadId,
    actor_user_id: actorUserId,
    case_reference: debit.caseReference,
  }]);
  await pg.query("DELETE FROM credit_wallets WHERE id = $1", [debit.walletId]);
  expect(await reverse(debit)).toMatchObject({ success: true, data: { replayed: true } });
  expect((await reverse({ ...debit, spendingLeadId: debit.walletLeadId })).success).toBe(false);
  await pg.query("DELETE FROM lead_lead_links WHERE lead_id_1 = $1", [debit.spendingLeadId]);
  await pg.query("DELETE FROM leads WHERE id IN ($1, $2)", [debit.spendingLeadId, debit.walletLeadId]);
  expect(
    (await pg.query(
      `SELECT spending_lead_id, wallet_lead_id, pool_lead_id
       FROM credit_guest_debit_reversals WHERE original_debit_id = $1`,
      [debit.debitId],
    )).rows,
  ).toEqual([{ spending_lead_id: null, wallet_lead_id: null, pool_lead_id: null }]);
  expect((await reverse(debit)).success).toBe(false);

});

it("restores two different debits on the same wallet without losing either adjustment", async () => {
  const first = await createDebit();
  const secondId = crypto.randomUUID();
  const secondAmount = 2.5;
  await pg.query(
    `INSERT INTO credit_transactions
       (id, wallet_id, amount, balance_after, type, free_period_id, funding_type, metadata)
     SELECT $2, wallet_id, -$3::numeric, balance_after - $3::numeric, type, free_period_id,
       funding_type, jsonb_set(metadata, '{freeCreditsUsed}', to_jsonb($3::numeric))
     FROM credit_transactions WHERE id = $1`,
    [first.debitId, secondId, secondAmount],
  );
  await pg.query(
    "UPDATE credit_wallets SET free_credits_remaining = free_credits_remaining - $2::numeric WHERE id = $1",
    [first.walletId, secondAmount],
  );
  const results = await Promise.all([
    reverse(first),
    reverse({ ...first, debitId: secondId }),
  ]);
  expect(results.map((result) => result.success && result.data.restored)).toEqual([
    originalCost,
    secondAmount,
  ]);
  expect(
    (await pg.query(
      "SELECT free_credits_remaining::float8 AS remaining FROM credit_wallets WHERE id = $1",
      [first.walletId],
    )).rows,
  ).toEqual([{ remaining: 20 }]);
});

it("refuses an expired debit, a wallet reassignment, and a converted spender", async () => {
  const expired = await createDebit("2000-01");
  const changedOwner = await createDebit();
  await pg.query("UPDATE credit_wallets SET lead_id = $2 WHERE id = $1", [
    changedOwner.walletId,
    changedOwner.spendingLeadId,
  ]);
  const converted = await createDebit();
  await pg.query("UPDATE leads SET converted_user_id = $2 WHERE id = $1", [
    converted.spendingLeadId,
    actorUserId,
  ]);

  for (const debit of [expired, changedOwner, converted]) {
    expect((await reverse(debit)).success).toBe(false);
    expect(
      (await pg.query(
        "SELECT original_debit_id FROM credit_guest_debit_reversals WHERE original_debit_id = $1",
        [debit.debitId],
      )).rows,
    ).toHaveLength(0);
    expect(
      (await pg.query(
        "SELECT free_credits_remaining::float8 AS remaining FROM credit_wallets WHERE id = $1",
        [debit.walletId],
      )).rows,
    ).toEqual([{ remaining: 20 - originalCost }]);
  }
});

it("rolls the wallet update back when the audit insert fails", async () => {
  const debit = await createDebit();
  const { CreditRepository } = await import("../repository");
  const result = await CreditRepository.reverseGuestDebit(debit, { ...admin, id: crypto.randomUUID() }, Platform.CLI, logger, t);
  expect(result.success).toBe(false);
  expect(
    (await pg.query(
      "SELECT free_credits_remaining::float8 AS remaining FROM credit_wallets WHERE id = $1",
      [debit.walletId],
    )).rows,
  ).toEqual([{ remaining: 20 - originalCost }]);
  expect(await reverse(debit)).toMatchObject({ success: true, data: { replayed: false } });
});

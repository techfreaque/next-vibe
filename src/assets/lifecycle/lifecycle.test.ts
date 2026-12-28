import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, mock, test } from "bun:test";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { createEndpointLogger } from "next-vibe/logger/server";

import { journalEntries, journalEntryLines } from "@/chart-of-accounts/db";
import {
  AccountSubtype,
  AccountType,
  JournalEntryStatus,
  LineType,
  PeriodStatus,
} from "@/chart-of-accounts/enum";
import { CompanyMemberRole } from "@/companies/enum";

import { AssetStatus } from "../enum";
import { fixedAssetLifecycleEvents } from "./db";

const pg = new PGlite();
const db = drizzle(pg);
mock.module("next-vibe/database", () => ({ db }));

let AssetLifecyclePostRepository: (typeof import("./post/repository"))["AssetLifecyclePostRepository"];
let AssetLifecycleListRepository: (typeof import("./list/repository"))["AssetLifecycleListRepository"];

beforeAll(async () => {
  ({ AssetLifecyclePostRepository } = await import("./post/repository"));
  ({ AssetLifecycleListRepository } = await import("./list/repository"));
});

const logger = createEndpointLogger(false, defaultLocale);
const accountantId = crypto.randomUUID();
const viewerId = crypto.randomUUID();
const outsiderId = crypto.randomUUID();

beforeAll(async () => {
  await pg.exec(`
    CREATE TABLE users (
      id uuid PRIMARY KEY
    );
    CREATE TABLE companies (
      id uuid PRIMARY KEY,
      name text NOT NULL DEFAULT 'Lifecycle Fixture Co',
      country text,
      currency text,
      is_active boolean NOT NULL DEFAULT true,
      fiscal_year_start integer DEFAULT 1
    );
    CREATE TABLE company_members (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      company_id uuid NOT NULL,
      user_id uuid NOT NULL,
      role text NOT NULL,
      is_active boolean NOT NULL DEFAULT true,
      invited_by_user_id uuid,
      joined_at timestamp DEFAULT now(),
      created_at timestamp DEFAULT now(),
      updated_at timestamp DEFAULT now()
    );
    CREATE TABLE accounting_periods (
      id uuid PRIMARY KEY,
      company_id uuid NOT NULL,
      name text NOT NULL DEFAULT 'FY',
      start_date timestamp NOT NULL,
      end_date timestamp NOT NULL,
      status text NOT NULL
    );
    CREATE TABLE account_nodes (
      id uuid PRIMARY KEY,
      company_id uuid NOT NULL,
      code text NOT NULL,
      name text NOT NULL,
      type text NOT NULL,
      subtype text NOT NULL,
      is_active boolean NOT NULL DEFAULT true,
      is_postable boolean NOT NULL DEFAULT true
    );
    CREATE TABLE journal_entries (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      company_id uuid NOT NULL,
      period_id uuid NOT NULL REFERENCES accounting_periods(id),
      date timestamp NOT NULL,
      entry_number text NOT NULL,
      description text NOT NULL,
      status text NOT NULL,
      source_type text NOT NULL,
      source_id uuid,
      reversal_of_id uuid,
      reversed_by_id uuid,
      posted_at timestamp,
      posted_by_user_id uuid,
      memo text,
      created_at timestamp DEFAULT now(),
      updated_at timestamp DEFAULT now()
    );
    CREATE TABLE journal_entry_lines (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      journal_entry_id uuid NOT NULL REFERENCES journal_entries(id),
      account_id uuid NOT NULL REFERENCES account_nodes(id),
      type text NOT NULL,
      amount numeric(14,4) NOT NULL,
      currency text NOT NULL,
      functional_amount numeric(14,4),
      functional_currency text,
      exchange_rate numeric(16,8),
      sort_order int NOT NULL DEFAULT 0,
      description text,
      created_at timestamp DEFAULT now()
    );
  `);

  for (const migration of [
    "20261206223246_fixed_asset_register",
    "20261207002500_accounting_year_closings",
  ]) {
    const file = new URL(`../../../drizzle/${migration}.sql`, import.meta.url);
    for (const statement of (await Bun.file(file).text()).split(
      "--> statement-breakpoint",
    )) {
      await pg.exec(statement);
    }
  }

  await pg.exec(`
    CREATE TABLE fixed_asset_lifecycle_events (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      company_id uuid NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
      asset_id uuid NOT NULL REFERENCES fixed_assets(id) ON DELETE RESTRICT,
      event_type text NOT NULL,
      event_date date NOT NULL,
      currency text NOT NULL,
      amount_cents integer NOT NULL,
      accumulated_depreciation_cents integer NOT NULL DEFAULT 0,
      proceeds_cents integer NOT NULL DEFAULT 0,
      net_book_value_cents integer NOT NULL DEFAULT 0,
      gain_or_loss_cents integer NOT NULL DEFAULT 0,
      journal_entry_id uuid NOT NULL REFERENCES journal_entries(id) ON DELETE RESTRICT,
      notes text,
      idempotency_key text NOT NULL,
      created_by_user_id uuid NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
      created_at timestamp NOT NULL DEFAULT now(),
      CONSTRAINT uq_fixed_asset_lifecycle_company_idempotency UNIQUE (company_id, idempotency_key),
      CONSTRAINT uq_fixed_asset_lifecycle_journal_entry UNIQUE (journal_entry_id),
      CONSTRAINT ck_fixed_asset_lifecycle_amount_positive CHECK (amount_cents > 0),
      CONSTRAINT ck_fixed_asset_lifecycle_non_negative CHECK (
        accumulated_depreciation_cents >= 0 AND proceeds_cents >= 0 AND net_book_value_cents >= 0
      ),
      CONSTRAINT ck_fixed_asset_lifecycle_currency CHECK (currency ~ '^[A-Z]{3}$'),
      CONSTRAINT ck_fixed_asset_lifecycle_idempotency_key CHECK (length(btrim(idempotency_key)) BETWEEN 1 AND 128)
    );
  `);

  await pg.query("INSERT INTO users (id) VALUES ($1), ($2), ($3)", [
    accountantId,
    viewerId,
    outsiderId,
  ]);
});

afterAll(async () => {
  await pg.close();
});

async function seedCompanyFixture() {
  const companyId = crypto.randomUUID();
  const assetId = crypto.randomUUID();
  const openPeriodId = crypto.randomUUID();
  const closedPeriodId = crypto.randomUUID();

  const assetAccId = crypto.randomUUID();
  const clearingAccId = crypto.randomUUID();
  const accumDepAccId = crypto.randomUUID();
  const receivableAccId = crypto.randomUUID();
  const gainAccId = crypto.randomUUID();
  const lossAccId = crypto.randomUUID();

  await pg.query(
    "INSERT INTO companies (id, country, currency) VALUES ($1, 'SK', 'EUR')",
    [companyId],
  );
  await pg.query(
    "INSERT INTO company_members (company_id, user_id, role) VALUES ($1, $2, $3), ($1, $4, $5)",
    [
      companyId,
      accountantId,
      CompanyMemberRole.ACCOUNTANT,
      viewerId,
      CompanyMemberRole.VIEWER,
    ],
  );
  await pg.query(
    `INSERT INTO accounting_periods (id, company_id, name, start_date, end_date, status) VALUES
      ($1, $2, 'FY 2026', '2026-01-01', '2026-12-31', $3),
      ($4, $2, 'FY 2025 Closed', '2025-01-01', '2025-12-31', $5)`,
    [
      openPeriodId,
      companyId,
      PeriodStatus.OPEN,
      closedPeriodId,
      PeriodStatus.CLOSED,
    ],
  );
  await pg.query(
    `INSERT INTO account_nodes (id, company_id, code, name, type, subtype) VALUES
      ($1, $2, '022', 'Machinery', $3, $4),
      ($5, $2, '042', 'Acquisition Clearing', $3, $4),
      ($6, $2, '082', 'Accumulated Depreciation', $3, $4),
      ($7, $2, '315', 'Other Receivables', $3, $8),
      ($9, $2, '641', 'Gain on Disposal', $10, $11),
      ($12, $2, '541', 'Loss on Disposal', $13, $14)`,
    [
      assetAccId,
      companyId,
      AccountType.ASSET,
      AccountSubtype.FIXED_ASSET,
      clearingAccId,
      accumDepAccId,
      receivableAccId,
      AccountSubtype.ACCOUNTS_RECEIVABLE,
      gainAccId,
      AccountType.REVENUE,
      AccountSubtype.OTHER,
      lossAccId,
      AccountType.EXPENSE,
      AccountSubtype.OTHER,
    ],
  );
  await pg.query(
    `INSERT INTO fixed_assets (
      id, company_id, inventory_number, name, acquisition_cost, currency, acquired_on,
      location, responsible_person, status
    ) VALUES ($1, $2, 'FA-200', 'Hydraulic Press', '10000.0000', 'EUR', '2026-01-05', 'Plant 1', 'J. Novak', $3)`,
    [assetId, companyId, AssetStatus.ACQUIRED],
  );

  return {
    companyId,
    assetId,
    openPeriodId,
    closedPeriodId,
    accounts: {
      assetAccId,
      clearingAccId,
      accumDepAccId,
      receivableAccId,
      gainAccId,
      lossAccId,
    },
  };
}

async function assertJournalBalanced(journalEntryId: string) {
  const [entry] = await db
    .select()
    .from(journalEntries)
    .where(eq(journalEntries.id, journalEntryId));
  expect(entry?.status).toBe(JournalEntryStatus.POSTED);

  const lines = await db
    .select()
    .from(journalEntryLines)
    .where(eq(journalEntryLines.journalEntryId, journalEntryId));
  expect(lines.length).toBeGreaterThanOrEqual(2);

  let drCents = 0;
  let crCents = 0;
  for (const line of lines) {
    const cents = Math.round(Number(line.amount) * 100);
    if (line.type === LineType.DEBIT) {
      drCents += cents;
    } else {
      crCents += cents;
    }
  }
  expect(drCents).toBe(crCents);
  return { lines, drCents, crCents };
}

describe("Asset lifecycle GL postings (DB integration on isolated PGlite)", () => {
  test("posts ACQUISITION_POST and TECHNICAL_IMPROVEMENT with balanced GL lines and idempotent replay", async () => {
    const fx = await seedCompanyFixture();

    const acq = await AssetLifecyclePostRepository.post(
      {
        companyId: fx.companyId,
        assetId: fx.assetId,
        eventType: "ACQUISITION_POST",
        eventDate: "2026-01-15",
        amountCents: 1_000_000,
        accumulatedDepreciationCents: 0,
        proceedsCents: 0,
        assetAccountId: fx.accounts.assetAccId,
        clearingAccountId: fx.accounts.clearingAccId,
        notes: "Initial acquisition",
        idempotencyKey: "acq-001",
      },
      accountantId,
      logger,
      defaultLocale,
    );

    expect(acq.success).toBe(true);
    if (!acq.success) {
      return;
    }
    expect(acq.data.idempotentReplay).toBe(false);
    expect(acq.data.totalDebitCents).toBe(1_000_000);
    expect(acq.data.totalCreditCents).toBe(1_000_000);
    const acqGl = await assertJournalBalanced(acq.data.journalEntryId);
    expect(acqGl.drCents).toBe(1_000_000);
    expect(acqGl.lines).toHaveLength(2);

    // Idempotent replay with same idempotencyKey must NOT create a second journal entry
    const replay = await AssetLifecyclePostRepository.post(
      {
        companyId: fx.companyId,
        assetId: fx.assetId,
        eventType: "ACQUISITION_POST",
        eventDate: "2026-01-15",
        amountCents: 1_000_000,
        accumulatedDepreciationCents: 0,
        proceedsCents: 0,
        assetAccountId: fx.accounts.assetAccId,
        clearingAccountId: fx.accounts.clearingAccId,
        idempotencyKey: "acq-001",
      },
      accountantId,
      logger,
      defaultLocale,
    );
    expect(replay.success).toBe(true);
    if (!replay.success) {
      return;
    }
    expect(replay.data.idempotentReplay).toBe(true);
    expect(replay.data.id).toBe(acq.data.id);
    expect(replay.data.journalEntryId).toBe(acq.data.journalEntryId);

    // TECHNICAL_IMPROVEMENT
    const ti = await AssetLifecyclePostRepository.post(
      {
        companyId: fx.companyId,
        assetId: fx.assetId,
        eventType: "TECHNICAL_IMPROVEMENT",
        eventDate: "2026-04-10",
        amountCents: 250_000,
        accumulatedDepreciationCents: 0,
        proceedsCents: 0,
        assetAccountId: fx.accounts.assetAccId,
        clearingAccountId: fx.accounts.clearingAccId,
        notes: "Servo control upgrade",
        idempotencyKey: "ti-001",
      },
      accountantId,
      logger,
      defaultLocale,
    );
    expect(ti.success).toBe(true);
    if (!ti.success) {
      return;
    }
    const tiGl = await assertJournalBalanced(ti.data.journalEntryId);
    expect(tiGl.drCents).toBe(250_000);

    // List filters by eventType
    const listedAll = await AssetLifecycleListRepository.list(
      { companyId: fx.companyId },
      viewerId,
      logger,
      defaultLocale,
    );
    expect(listedAll.success).toBe(true);
    if (listedAll.success) {
      expect(listedAll.data.total).toBe(2);
      expect(listedAll.data.canWrite).toBe(false);
    }

    const listedTi = await AssetLifecycleListRepository.list(
      { companyId: fx.companyId, eventType: "TECHNICAL_IMPROVEMENT" },
      accountantId,
      logger,
      defaultLocale,
    );
    expect(listedTi.success).toBe(true);
    if (listedTi.success) {
      expect(listedTi.data.total).toBe(1);
      expect(listedTi.data.events[0]?.id).toBe(ti.data.id);
    }
  });

  test("posts DISPOSAL_SCRAP with exact NBV write-off loss and balanced GL lines", async () => {
    const fx = await seedCompanyFixture();

    // Gross cost 1,000,000; Accum Dep 725,000 => NBV = 275,000 => Loss = -275,000
    const scrap = await AssetLifecyclePostRepository.post(
      {
        companyId: fx.companyId,
        assetId: fx.assetId,
        eventType: "DISPOSAL_SCRAP",
        eventDate: "2026-06-30",
        amountCents: 1_000_000,
        accumulatedDepreciationCents: 725_000,
        proceedsCents: 0,
        assetAccountId: fx.accounts.assetAccId,
        accumulatedDepAccountId: fx.accounts.accumDepAccId,
        disposalLossAccountId: fx.accounts.lossAccId,
        notes: "Scrapped due to frame crack",
        idempotencyKey: "scrap-001",
      },
      accountantId,
      logger,
      defaultLocale,
    );

    expect(scrap.success).toBe(true);
    if (!scrap.success) {
      return;
    }
    expect(scrap.data.netBookValueCents).toBe(275_000);
    expect(scrap.data.gainOrLossCents).toBe(-275_000);
    expect(scrap.data.totalDebitCents).toBe(1_000_000);
    expect(scrap.data.totalCreditCents).toBe(1_000_000);
    expect(scrap.data.postedLines).toHaveLength(3);

    const gl = await assertJournalBalanced(scrap.data.journalEntryId);
    expect(gl.drCents).toBe(1_000_000);
    expect(gl.lines).toHaveLength(3);
  });

  test("posts DISPOSAL_SALE for both GAIN (proceeds > NBV) and LOSS (proceeds < NBV) to the exact cent", async () => {
    const fx = await seedCompanyFixture();

    // GAIN case: Gross 1,000,000; Accum Dep 600,000 => NBV 400,000; Proceeds 525,033 => Gain +125,033
    const saleGain = await AssetLifecyclePostRepository.post(
      {
        companyId: fx.companyId,
        assetId: fx.assetId,
        eventType: "DISPOSAL_SALE",
        eventDate: "2026-07-15",
        amountCents: 1_000_000,
        accumulatedDepreciationCents: 600_000,
        proceedsCents: 525_033,
        assetAccountId: fx.accounts.assetAccId,
        accumulatedDepAccountId: fx.accounts.accumDepAccId,
        receivableOrClearingAccountId: fx.accounts.receivableAccId,
        disposalGainAccountId: fx.accounts.gainAccId,
        disposalLossAccountId: fx.accounts.lossAccId,
        notes: "Sold at gain",
        idempotencyKey: "sale-gain-001",
      },
      accountantId,
      logger,
      defaultLocale,
    );

    expect(saleGain.success).toBe(true);
    if (!saleGain.success) {
      return;
    }
    expect(saleGain.data.netBookValueCents).toBe(400_000);
    expect(saleGain.data.gainOrLossCents).toBe(125_033);
    // DR: 525_033 (Rec) + 600_000 (Accum) = 1_125_033
    // CR: 1_000_000 (Asset) + 125_033 (Gain) = 1_125_033
    expect(saleGain.data.totalDebitCents).toBe(1_125_033);
    expect(saleGain.data.totalCreditCents).toBe(1_125_033);
    const gainGl = await assertJournalBalanced(saleGain.data.journalEntryId);
    expect(gainGl.drCents).toBe(1_125_033);
    expect(gainGl.lines).toHaveLength(4);

    // LOSS case: Gross 1,000,000; Accum Dep 400,000 => NBV 600,000; Proceeds 450,017 => Loss -149,983
    const saleLoss = await AssetLifecyclePostRepository.post(
      {
        companyId: fx.companyId,
        assetId: fx.assetId,
        eventType: "DISPOSAL_SALE",
        eventDate: "2026-08-20",
        amountCents: 1_000_000,
        accumulatedDepreciationCents: 400_000,
        proceedsCents: 450_017,
        assetAccountId: fx.accounts.assetAccId,
        accumulatedDepAccountId: fx.accounts.accumDepAccId,
        receivableOrClearingAccountId: fx.accounts.receivableAccId,
        disposalGainAccountId: fx.accounts.gainAccId,
        disposalLossAccountId: fx.accounts.lossAccId,
        notes: "Sold at loss",
        idempotencyKey: "sale-loss-001",
      },
      accountantId,
      logger,
      defaultLocale,
    );

    expect(saleLoss.success).toBe(true);
    if (!saleLoss.success) {
      return;
    }
    expect(saleLoss.data.netBookValueCents).toBe(600_000);
    expect(saleLoss.data.gainOrLossCents).toBe(-149_983);
    // DR: 450_017 (Rec) + 400_000 (Accum) + 149_983 (Loss) = 1_000_000
    // CR: 1_000_000 (Asset)
    expect(saleLoss.data.totalDebitCents).toBe(1_000_000);
    expect(saleLoss.data.totalCreditCents).toBe(1_000_000);
    const lossGl = await assertJournalBalanced(saleLoss.data.journalEntryId);
    expect(lossGl.drCents).toBe(1_000_000);
    expect(lossGl.lines).toHaveLength(4);
  });

  test("rejects closed period, foreign company accounts/assets, and VIEWER/outsider access", async () => {
    const fxA = await seedCompanyFixture();
    const fxB = await seedCompanyFixture();

    // Closed period (2025-06-15) -> CONFLICT and no rows written
    const closedPeriodRes = await AssetLifecyclePostRepository.post(
      {
        companyId: fxA.companyId,
        assetId: fxA.assetId,
        eventType: "ACQUISITION_POST",
        eventDate: "2025-06-15",
        amountCents: 500_000,
        accumulatedDepreciationCents: 0,
        proceedsCents: 0,
        assetAccountId: fxA.accounts.assetAccId,
        clearingAccountId: fxA.accounts.clearingAccId,
        idempotencyKey: "closed-period-1",
      },
      accountantId,
      logger,
      defaultLocale,
    );
    expect(closedPeriodRes.success).toBe(false);
    if (!closedPeriodRes.success) {
      expect(closedPeriodRes.errorType).toBe(ErrorResponseTypes.CONFLICT);
    }

    // Foreign company account rejected with VALIDATION_ERROR
    const foreignAccountRes = await AssetLifecyclePostRepository.post(
      {
        companyId: fxA.companyId,
        assetId: fxA.assetId,
        eventType: "ACQUISITION_POST",
        eventDate: "2026-03-01",
        amountCents: 500_000,
        accumulatedDepreciationCents: 0,
        proceedsCents: 0,
        assetAccountId: fxA.accounts.assetAccId,
        clearingAccountId: fxB.accounts.clearingAccId,
        idempotencyKey: "foreign-acc-1",
      },
      accountantId,
      logger,
      defaultLocale,
    );
    expect(foreignAccountRes.success).toBe(false);
    if (!foreignAccountRes.success) {
      expect(foreignAccountRes.errorType).toBe(
        ErrorResponseTypes.VALIDATION_ERROR,
      );
    }

    // Foreign company asset rejected with NOT_FOUND
    const foreignAssetRes = await AssetLifecyclePostRepository.post(
      {
        companyId: fxA.companyId,
        assetId: fxB.assetId,
        eventType: "ACQUISITION_POST",
        eventDate: "2026-03-01",
        amountCents: 500_000,
        accumulatedDepreciationCents: 0,
        proceedsCents: 0,
        assetAccountId: fxA.accounts.assetAccId,
        clearingAccountId: fxA.accounts.clearingAccId,
        idempotencyKey: "foreign-asset-1",
      },
      accountantId,
      logger,
      defaultLocale,
    );
    expect(foreignAssetRes.success).toBe(false);
    if (!foreignAssetRes.success) {
      expect(foreignAssetRes.errorType).toBe(ErrorResponseTypes.NOT_FOUND);
    }

    // VIEWER cannot post
    const viewerPostRes = await AssetLifecyclePostRepository.post(
      {
        companyId: fxA.companyId,
        assetId: fxA.assetId,
        eventType: "ACQUISITION_POST",
        eventDate: "2026-03-01",
        amountCents: 500_000,
        accumulatedDepreciationCents: 0,
        proceedsCents: 0,
        assetAccountId: fxA.accounts.assetAccId,
        clearingAccountId: fxA.accounts.clearingAccId,
        idempotencyKey: "viewer-denied-1",
      },
      viewerId,
      logger,
      defaultLocale,
    );
    expect(viewerPostRes.success).toBe(false);
    if (!viewerPostRes.success) {
      expect(viewerPostRes.errorType).toBe(ErrorResponseTypes.FORBIDDEN);
    }

    // Outsider cannot list
    const outsiderListRes = await AssetLifecycleListRepository.list(
      { companyId: fxA.companyId },
      outsiderId,
      logger,
      defaultLocale,
    );
    expect(outsiderListRes.success).toBe(false);
    if (!outsiderListRes.success) {
      expect(outsiderListRes.errorType).toBe(ErrorResponseTypes.FORBIDDEN);
    }

    // Confirm zero rows leaked into fixed_asset_lifecycle_events for fxA
    const rowsA = await db
      .select()
      .from(fixedAssetLifecycleEvents)
      .where(eq(fixedAssetLifecycleEvents.companyId, fxA.companyId));
    expect(rowsA).toHaveLength(0);
  });
});

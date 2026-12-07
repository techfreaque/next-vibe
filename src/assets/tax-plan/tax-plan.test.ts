import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, mock, test } from "bun:test";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { createEndpointLogger } from "next-vibe/logger/server";

import {
  AccountSubtype,
  AccountType,
  JournalEntryStatus,
  JournalSourceType,
  PeriodStatus,
} from "@/chart-of-accounts/enum";
import { CompanyMemberRole } from "@/companies/enum";

import { AssetStatus, BOOK_POLICY } from "../enum";
import {
  computeTaxDepreciationSchedule,
  reconcileAssetBookVsTax,
  summarizeCompanyReconciliation,
  validateTaxProfileConfig,
} from "./calculator";
import { fixedAssetTaxProfiles } from "./db";
import { TAX_DEPRECIATION_DISCLAIMER } from "./enum";

const pg = new PGlite();
const db = drizzle(pg);
mock.module("next-vibe/database", () => ({ db }));

const { AssetTaxPlanConfigureRepository } =
  await import("./configure/repository");
const { AssetTaxPlanListRepository } = await import("./list/repository");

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
      name text NOT NULL DEFAULT 'Tax Fixture Co',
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
  `);

  for (const migration of [
    "20261206223246_fixed_asset_register",
    "20261207011500_asset_depreciation_postings",
  ]) {
    const file = new URL(`../../../drizzle/${migration}.sql`, import.meta.url);
    for (const statement of (await Bun.file(file).text()).split(
      "--> statement-breakpoint",
    )) {
      await pg.exec(statement);
    }
  }

  await pg.exec(`
    CREATE TABLE fixed_asset_tax_profiles (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      company_id uuid NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
      asset_id uuid NOT NULL REFERENCES fixed_assets(id) ON DELETE RESTRICT,
      country_profile text NOT NULL,
      tax_group text NOT NULL,
      useful_life_years integer NOT NULL,
      tax_method text NOT NULL,
      tax_cost_basis_cents integer NOT NULL,
      tax_start_year integer NOT NULL,
      tax_start_month integer NOT NULL,
      interrupted_years jsonb NOT NULL DEFAULT '[]'::jsonb,
      notes text,
      updated_by_user_id uuid NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
      created_at timestamp NOT NULL DEFAULT now(),
      updated_at timestamp NOT NULL DEFAULT now(),
      CONSTRAINT uq_fixed_asset_tax_profiles_asset UNIQUE (asset_id),
      CONSTRAINT ck_fixed_asset_tax_profiles_life_positive CHECK (useful_life_years > 0 AND useful_life_years <= 100),
      CONSTRAINT ck_fixed_asset_tax_profiles_basis_positive CHECK (tax_cost_basis_cents > 0),
      CONSTRAINT ck_fixed_asset_tax_profiles_start_year CHECK (tax_start_year BETWEEN 1900 AND 2999),
      CONSTRAINT ck_fixed_asset_tax_profiles_start_month CHECK (tax_start_month BETWEEN 1 AND 12)
    );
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
      CONSTRAINT uq_fixed_asset_lifecycle_company_idempotency UNIQUE (company_id, idempotency_key)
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

describe("Tax depreciation calculator (pure integer-cent math)", () => {
  test("straight-line Year-1 pro-rata + extra final-year residual absorption has zero rounding drift", () => {
    const result = computeTaxDepreciationSchedule({
      countryProfile: "SK",
      taxGroup: "GROUP_1",
      usefulLifeYears: 4,
      taxMethod: "STRAIGHT_LINE",
      taxCostBasisCents: 1_000_003,
      taxStartYear: 2026,
      taxStartMonth: 4, // 9 months in Year 1
      interruptedYears: [],
    });

    expect(result.verificationStatus).toBe("DRAFT_NEEDS_ACCOUNTANT_REVIEW");
    expect(result.disclaimer).toBe(TAX_DEPRECIATION_DISCLAIMER);
    expect(result.rows).toHaveLength(5);
    // Year 1: floor(1_000_003 * 9 / 48) = 187_500
    expect(result.rows[0]?.calendarYear).toBe(2026);
    expect(result.rows[0]?.taxChargeCents).toBe(187_500);
    // Years 2..4: floor(1_000_003 / 4) = 250_000 each
    expect(result.rows[1]?.taxChargeCents).toBe(250_000);
    expect(result.rows[2]?.taxChargeCents).toBe(250_000);
    expect(result.rows[3]?.taxChargeCents).toBe(250_000);
    // Extra final year absorbs exact remainder: 1_000_003 - 187_500 - 750_000 = 62_503
    expect(result.rows[4]?.calendarYear).toBe(2030);
    expect(result.rows[4]?.taxChargeCents).toBe(62_503);
    expect(result.rows[4]?.closingTaxValueCents).toBe(0);

    const sum = result.rows.reduce((acc, row) => acc + row.taxChargeCents, 0);
    expect(sum).toBe(1_000_003);
    expect(result.totalTaxDepreciationCents).toBe(1_000_003);
  });

  test("SK accelerated Group 2 (k1=6, k2=7) and Group 3 (k1=8, k2=9) sum exactly to basis", () => {
    const g2 = computeTaxDepreciationSchedule({
      countryProfile: "SK",
      taxGroup: "GROUP_2",
      usefulLifeYears: 6,
      taxMethod: "ACCELERATED",
      taxCostBasisCents: 1_200_000,
      taxStartYear: 2026,
      taxStartMonth: 1,
      interruptedYears: [],
    });

    expect(g2.rows.map((r) => r.taxChargeCents)).toEqual([
      200_000,
      333_333,
      266_666,
      200_000,
      133_334,
      66_667,
    ]);
    expect(g2.totalTaxDepreciationCents).toBe(1_200_000);
    expect(g2.rows[g2.rows.length - 1]?.closingTaxValueCents).toBe(0);

    const g3ProRata = computeTaxDepreciationSchedule({
      countryProfile: "SK",
      taxGroup: "GROUP_3",
      usefulLifeYears: 8,
      taxMethod: "ACCELERATED",
      taxCostBasisCents: 2_400_005,
      taxStartYear: 2026,
      taxStartMonth: 7, // 6 months in Year 1
      interruptedYears: [],
    });

    expect(g3ProRata.rows).toHaveLength(8);
    expect(g3ProRata.rows[0]?.taxChargeCents).toBe(150_000);
    expect(g3ProRata.totalTaxDepreciationCents).toBe(2_400_005);
    expect(
      g3ProRata.rows[g3ProRata.rows.length - 1]?.closingTaxValueCents,
    ).toBe(0);
  });

  test("rejects accelerated method for ineligible SK groups and non-SK country profiles", () => {
    const skGroup1 = validateTaxProfileConfig({
      countryProfile: "SK",
      taxGroup: "GROUP_1",
      taxMethod: "ACCELERATED",
      taxCostBasisCents: 500_000,
      taxStartYear: 2026,
      taxStartMonth: 1,
      interruptedYears: [],
    });
    expect(skGroup1).toEqual({
      valid: false,
      code: "ACCELERATED_NOT_ELIGIBLE",
    });

    const skGroup4 = validateTaxProfileConfig({
      countryProfile: "SK",
      taxGroup: "GROUP_4",
      taxMethod: "ACCELERATED",
      taxCostBasisCents: 500_000,
      taxStartYear: 2026,
      taxStartMonth: 1,
      interruptedYears: [],
    });
    expect(skGroup4).toEqual({
      valid: false,
      code: "ACCELERATED_NOT_ELIGIBLE",
    });

    const deGroup2 = validateTaxProfileConfig({
      countryProfile: "DE",
      taxGroup: "GROUP_2",
      usefulLifeYears: 6,
      taxMethod: "ACCELERATED",
      taxCostBasisCents: 500_000,
      taxStartYear: 2026,
      taxStartMonth: 1,
      interruptedYears: [],
    });
    expect(deGroup2).toEqual({
      valid: false,
      code: "ACCELERATED_NOT_ELIGIBLE",
    });
  });

  test("multi-year statutory interruption suspends charge and extends schedule cleanly; forbids Year 1 interruption", () => {
    const invalidYear1 = validateTaxProfileConfig({
      countryProfile: "SK",
      taxGroup: "GROUP_1",
      taxMethod: "STRAIGHT_LINE",
      taxCostBasisCents: 1_200_000,
      taxStartYear: 2026,
      taxStartMonth: 1,
      interruptedYears: [2026],
    });
    expect(invalidYear1).toEqual({
      valid: false,
      code: "INTERRUPTION_YEAR_ONE_FORBIDDEN",
    });

    const invalidBeforeStart = validateTaxProfileConfig({
      countryProfile: "SK",
      taxGroup: "GROUP_1",
      taxMethod: "STRAIGHT_LINE",
      taxCostBasisCents: 1_200_000,
      taxStartYear: 2026,
      taxStartMonth: 1,
      interruptedYears: [2025],
    });
    expect(invalidBeforeStart).toEqual({
      valid: false,
      code: "INTERRUPTION_BEFORE_START",
    });

    const valid = validateTaxProfileConfig({
      countryProfile: "SK",
      taxGroup: "GROUP_1",
      taxMethod: "STRAIGHT_LINE",
      taxCostBasisCents: 1_200_000,
      taxStartYear: 2026,
      taxStartMonth: 1,
      interruptedYears: [2028, 2027],
    });
    expect(valid.valid).toBe(true);
    if (!valid.valid) {
      return;
    }
    expect(valid.normalizedInterruptedYears).toEqual([2027, 2028]);

    const schedule = computeTaxDepreciationSchedule({
      countryProfile: "SK",
      taxGroup: "GROUP_1",
      usefulLifeYears: valid.resolvedUsefulLifeYears,
      taxMethod: "STRAIGHT_LINE",
      taxCostBasisCents: 1_200_000,
      taxStartYear: 2026,
      taxStartMonth: 1,
      interruptedYears: valid.normalizedInterruptedYears,
    });

    expect(schedule.rows.map((r) => r.calendarYear)).toEqual([
      2026, 2027, 2028, 2029, 2030, 2031,
    ]);
    expect(schedule.rows[1]?.isInterrupted).toBe(true);
    expect(schedule.rows[1]?.taxChargeCents).toBe(0);
    expect(schedule.rows[2]?.isInterrupted).toBe(true);
    expect(schedule.rows[2]?.taxChargeCents).toBe(0);
    expect(schedule.totalTaxDepreciationCents).toBe(1_200_000);
  });

  test("technical improvement steps up depreciable base from improvement year onward", () => {
    const schedule = computeTaxDepreciationSchedule({
      countryProfile: "SK",
      taxGroup: "GROUP_1",
      usefulLifeYears: 4,
      taxMethod: "STRAIGHT_LINE",
      taxCostBasisCents: 1_200_000,
      taxStartYear: 2026,
      taxStartMonth: 1,
      interruptedYears: [],
      improvements: [{ year: 2028, amountCents: 400_000 }],
    });

    expect(schedule.improvementsTotalCents).toBe(400_000);
    expect(schedule.totalDepreciableBasisCents).toBe(1_600_000);
    expect(schedule.totalTaxDepreciationCents).toBe(1_600_000);
    expect(schedule.rows.map((r) => r.taxChargeCents)).toEqual([
      300_000,
      300_000,
      400_000,
      400_000,
      200_000,
    ]);
    expect(schedule.rows[2]?.improvementCents).toBe(400_000);
    expect(schedule.rows[4]?.closingTaxValueCents).toBe(0);
  });

  test("reconciliation computes exact bookMinusTaxDeltaCents add-back, deduction, and company totals", () => {
    const schedule = computeTaxDepreciationSchedule({
      countryProfile: "SK",
      taxGroup: "GROUP_2",
      usefulLifeYears: 6,
      taxMethod: "STRAIGHT_LINE",
      taxCostBasisCents: 1_200_000,
      taxStartYear: 2026,
      taxStartMonth: 1,
      interruptedYears: [],
    });

    // Book > Tax => ADD_BACK
    const addBack = reconcileAssetBookVsTax({
      fiscalYear: 2026,
      postedBookDepreciationCents: 300_000,
      hasBookPlan: true,
      plannedBookDepreciationCents: 240_000,
      scheduleRows: schedule.rows,
    });
    expect(addBack.bookSource).toBe("POSTED");
    expect(addBack.bookMinusTaxDeltaCents).toBe(100_000);
    expect(addBack.adjustmentType).toBe("ADD_BACK");

    // Book < Tax => DEDUCTION
    const deduction = reconcileAssetBookVsTax({
      fiscalYear: 2026,
      postedBookDepreciationCents: 0,
      hasBookPlan: true,
      plannedBookDepreciationCents: 150_000,
      scheduleRows: schedule.rows,
    });
    expect(deduction.bookSource).toBe("BOOK_PLAN");
    expect(deduction.bookMinusTaxDeltaCents).toBe(-50_000);
    expect(deduction.adjustmentType).toBe("DEDUCTION");

    const summary = summarizeCompanyReconciliation(2026, [
      { hasProfile: true, reconciliation: addBack },
      { hasProfile: true, reconciliation: deduction },
    ]);
    expect(summary.totalBookDepreciationCents).toBe(450_000);
    expect(summary.totalTaxDepreciationCents).toBe(400_000);
    expect(summary.totalBookMinusTaxDeltaCents).toBe(50_000);
    expect(summary.totalAddBackCents).toBe(100_000);
    expect(summary.totalDeductionCents).toBe(50_000);
  });
});

describe("Tax depreciation DB persistence, reconciliation, RBAC & company isolation", () => {
  async function seedCompanyWithAsset(country = "SK") {
    const companyId = crypto.randomUUID();
    const assetId = crypto.randomUUID();
    const periodId = crypto.randomUUID();
    const expenseAccId = crypto.randomUUID();
    const accumAccId = crypto.randomUUID();

    await pg.query(
      "INSERT INTO companies (id, country, currency) VALUES ($1, $2, 'EUR')",
      [companyId, country],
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
      "INSERT INTO accounting_periods (id, company_id, start_date, end_date, status) VALUES ($1, $2, '2026-01-01', '2026-12-31', $3)",
      [periodId, companyId, PeriodStatus.OPEN],
    );
    await pg.query(
      "INSERT INTO account_nodes (id, company_id, code, name, type, subtype) VALUES ($1, $2, '551', 'Dep Exp', $3, $4), ($5, $2, '082', 'Accum Dep', $6, $7)",
      [
        expenseAccId,
        companyId,
        AccountType.EXPENSE,
        AccountSubtype.OTHER,
        accumAccId,
        AccountType.ASSET,
        AccountSubtype.FIXED_ASSET,
      ],
    );
    await pg.query(
      `INSERT INTO fixed_assets (
        id, company_id, inventory_number, name, acquisition_cost, currency, acquired_on,
        location, responsible_person, status, commissioned_on, depreciation_start_on,
        useful_life_months, residual_value, fiscal_start_month, book_policy
      ) VALUES (
        $1, $2, 'FA-100', 'Industrial Laser', '12000.0000', 'EUR', '2026-01-01',
        'Hall A', 'M. Kovac', $3, '2026-01-01', '2026-01-01',
        48, '0.0000', 1, $4
      )`,
      [assetId, companyId, AssetStatus.COMMISSIONED, BOOK_POLICY],
    );

    return { companyId, assetId, periodId, expenseAccId, accumAccId };
  }

  test("persists & updates tax profile, integrates TECHNICAL_IMPROVEMENT events, and reconciles against book depreciation", async () => {
    const { companyId, assetId, periodId } = await seedCompanyWithAsset("SK");

    // Configure SK Group 2 Accelerated with 2027 interruption
    const configured = await AssetTaxPlanConfigureRepository.configure(
      {
        companyId,
        assetId,
        countryProfile: "SK",
        taxGroup: "GROUP_2",
        usefulLifeYears: 6,
        taxMethod: "ACCELERATED",
        taxCostBasisCents: 1_200_000,
        taxStartYear: 2026,
        taxStartMonth: 1,
        interruptedYears: [2027],
        notes: "Group 2 manufacturing laser",
      },
      accountantId,
      logger,
      defaultLocale,
    );

    expect(configured.success).toBe(true);
    if (!configured.success) {
      return;
    }
    expect(configured.data.verificationStatus).toBe(
      "DRAFT_NEEDS_ACCOUNTANT_REVIEW",
    );
    expect(configured.data.disclaimer).toBe(TAX_DEPRECIATION_DISCLAIMER);
    expect(configured.data.interruptedYearsOut).toEqual([2027]);
    expect(configured.data.totalTaxDepreciationCents).toBe(1_200_000);

    // Insert a TECHNICAL_IMPROVEMENT lifecycle event in 2028 (+300,000 cents)
    const jeId = crypto.randomUUID();
    await pg.query(
      `INSERT INTO journal_entries (id, company_id, period_id, date, entry_number, description, status, source_type)
       VALUES ($1, $2, $3, '2028-03-15', 'JE-2028-0001', 'TI', $4, $5)`,
      [jeId, companyId, periodId, JournalEntryStatus.POSTED, JournalSourceType.MANUAL],
    );
    await pg.query(
      `INSERT INTO fixed_asset_lifecycle_events (
        company_id, asset_id, event_type, event_date, currency, amount_cents,
        journal_entry_id, idempotency_key, created_by_user_id
      ) VALUES ($1, $2, 'TECHNICAL_IMPROVEMENT', '2028-03-15', 'EUR', 300000, $3, 'ti-2028', $4)`,
      [companyId, assetId, jeId, accountantId],
    );

    // List for fiscalYear 2026: daily-straight-line book plan across 2026..2029 (1461 days incl. 2028 leap day)
    // gives 12,000 * 365 / 1461 = 2997.9466... => 299,795 cents;
    // tax charge in 2026 (Group 2 accel yr 1) = 12,000 / 6 = 2,000 EUR (200,000 cents),
    // delta = +99,795 cents (ADD_BACK)
    const listed2026 = await AssetTaxPlanListRepository.list(
      { companyId, fiscalYear: 2026 },
      accountantId,
      logger,
      defaultLocale,
    );
    expect(listed2026.success).toBe(true);
    if (!listed2026.success) {
      return;
    }
    expect(listed2026.data.disclaimer).toBe(TAX_DEPRECIATION_DISCLAIMER);
    expect(listed2026.data.assets).toHaveLength(1);
    const assetRow = listed2026.data.assets[0];
    expect(assetRow?.improvementsTotalCents).toBe(300_000);
    expect(assetRow?.totalDepreciableBasisCents).toBe(1_500_000);
    expect(assetRow?.totalTaxDepreciationCents).toBe(1_500_000);
    expect(assetRow?.reconciliation.annualBookDepreciationCents).toBe(299_795);
    expect(assetRow?.reconciliation.annualTaxDepreciationCents).toBe(200_000);
    expect(assetRow?.reconciliation.bookMinusTaxDeltaCents).toBe(99_795);
    expect(assetRow?.reconciliation.adjustmentType).toBe("ADD_BACK");
    expect(listed2026.data.reconciliationSummary.totalAddBackCents).toBe(
      99_795,
    );

    // List for interrupted year 2027: tax charge = 0, book = 299,795 => delta = +299,795
    const listed2027 = await AssetTaxPlanListRepository.list(
      { companyId, fiscalYear: 2027 },
      viewerId,
      logger,
      defaultLocale,
    );
    expect(listed2027.success).toBe(true);
    if (!listed2027.success) {
      return;
    }
    expect(listed2027.data.canWrite).toBe(false);
    expect(
      listed2027.data.assets[0]?.reconciliation.annualTaxDepreciationCents,
    ).toBe(0);
    expect(
      listed2027.data.assets[0]?.reconciliation.bookMinusTaxDeltaCents,
    ).toBe(299_795);

    // Upsert updates existing row rather than duplicating
    const updated = await AssetTaxPlanConfigureRepository.configure(
      {
        companyId,
        assetId,
        countryProfile: "SK",
        taxGroup: "GROUP_2",
        usefulLifeYears: 6,
        taxMethod: "STRAIGHT_LINE",
        taxCostBasisCents: 1_200_000,
        taxStartYear: 2026,
        taxStartMonth: 1,
        interruptedYears: [],
      },
      accountantId,
      logger,
      defaultLocale,
    );
    expect(updated.success).toBe(true);
    const persisted = await db
      .select()
      .from(fixedAssetTaxProfiles)
      .where(eq(fixedAssetTaxProfiles.assetId, assetId));
    expect(persisted).toHaveLength(1);
    expect(persisted[0]?.taxMethod).toBe("STRAIGHT_LINE");
  });

  test("enforces RBAC (VIEWER denied configure) and cross-company isolation", async () => {
    const companyA = await seedCompanyWithAsset("SK");
    const companyB = await seedCompanyWithAsset("SK");

    // VIEWER cannot configure
    const viewerWrite = await AssetTaxPlanConfigureRepository.configure(
      {
        companyId: companyA.companyId,
        assetId: companyA.assetId,
        countryProfile: "SK",
        taxGroup: "GROUP_1",
        taxMethod: "STRAIGHT_LINE",
        taxCostBasisCents: 1_200_000,
        taxStartYear: 2026,
        taxStartMonth: 1,
        interruptedYears: [],
      },
      viewerId,
      logger,
      defaultLocale,
    );
    expect(viewerWrite.success).toBe(false);
    if (!viewerWrite.success) {
      expect(viewerWrite.errorType).toBe(ErrorResponseTypes.FORBIDDEN);
    }

    // Outsider cannot read
    const outsiderRead = await AssetTaxPlanListRepository.list(
      { companyId: companyA.companyId, fiscalYear: 2026 },
      outsiderId,
      logger,
      defaultLocale,
    );
    expect(outsiderRead.success).toBe(false);
    if (!outsiderRead.success) {
      expect(outsiderRead.errorType).toBe(ErrorResponseTypes.FORBIDDEN);
    }

    // Cross-company assetId rejected with NOT_FOUND
    const crossCompany = await AssetTaxPlanConfigureRepository.configure(
      {
        companyId: companyA.companyId,
        assetId: companyB.assetId,
        countryProfile: "SK",
        taxGroup: "GROUP_1",
        taxMethod: "STRAIGHT_LINE",
        taxCostBasisCents: 1_200_000,
        taxStartYear: 2026,
        taxStartMonth: 1,
        interruptedYears: [],
      },
      accountantId,
      logger,
      defaultLocale,
    );
    expect(crossCompany.success).toBe(false);
    if (!crossCompany.success) {
      expect(crossCompany.errorType).toBe(ErrorResponseTypes.NOT_FOUND);
    }
  });
});

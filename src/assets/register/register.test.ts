/**
 * Fixed asset register operations on isolated PGlite with the real migration
 * SQL: low-value policy and expensing (asserting the journal rows), custody
 * transfers with history, and a physical count from start to approval.
 */

import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, mock, test } from "bun:test";
import { and, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { createEndpointLogger } from "next-vibe/logger/server";

import { journalEntryLines } from "@/chart-of-accounts/db";
import {
  AccountSubtype,
  AccountType,
  LineType,
  PeriodStatus,
} from "@/chart-of-accounts/enum";
import { CompanyMemberRole } from "@/companies/enum";

import { fixedAssets } from "../db";
import { AssetStatus } from "../enum";
import { fixedAssetLifecycleEvents } from "../lifecycle/db";
import { fixedAssetAssignments, fixedAssetTransfers } from "./db";
import {
  AssetCountResult,
  AssetCountStatus,
  AssetTransferSource,
  LowValueState,
} from "./enum";
import { getLowValueProfile } from "./profile";

const pg = new PGlite();
const db = drizzle(pg);
mock.module("next-vibe/database", () => ({ db }));

const logger = createEndpointLogger(false, defaultLocale);
const locale = defaultLocale;
const accountant = crypto.randomUUID();
const member = crypto.randomUUID();
const viewer = crypto.randomUUID();
const outsider = crypto.randomUUID();
const companyId = crypto.randomUUID();
const otherCompanyId = crypto.randomUUID();
const expenseAccount = crypto.randomUUID();
const clearingAccount = crypto.randomUUID();
const assetAccount = crypto.randomUUID();
const laptop = crypto.randomUUID();
const press = crypto.randomUUID();
const usdTool = crypto.randomUUID();
const chair = crypto.randomUUID();
const production = crypto.randomUUID();
const logistics = crypto.randomUUID();
const eva = crypto.randomUUID();

async function runMigration(tag: string): Promise<void> {
  const file = new URL(`../../../drizzle/${tag}.sql`, import.meta.url);
  for (const statement of (await Bun.file(file).text()).split(
    "--> statement-breakpoint",
  )) {
    await pg.exec(statement);
  }
}

let LowValueListRepository: (typeof import("./low-value/list/repository"))["LowValueListRepository"];
let LowValuePolicyRepository: (typeof import("./low-value/policy/repository"))["LowValuePolicyRepository"];
let LowValueExpenseRepository: (typeof import("./low-value/expense/repository"))["LowValueExpenseRepository"];
let AssetTransferCreateRepository: (typeof import("./transfers/create/repository"))["AssetTransferCreateRepository"];
let AssetTransfersRepository: (typeof import("./transfers/list/repository"))["AssetTransfersRepository"];
let AssetCountCreateRepository: (typeof import("./counts/create/repository"))["AssetCountCreateRepository"];
let AssetCountsRepository: (typeof import("./counts/list/repository"))["AssetCountsRepository"];
let AssetCountDetailRepository: (typeof import("./counts/[countId]/repository"))["AssetCountDetailRepository"];
let AssetCountRecordRepository: (typeof import("./counts/[countId]/record/repository"))["AssetCountRecordRepository"];
let AssetCountApproveRepository: (typeof import("./counts/[countId]/approve/repository"))["AssetCountApproveRepository"];
let AssetRepository: (typeof import("../repository"))["AssetRepository"];
let AssetLifecyclePostRepository: (typeof import("../lifecycle/post/repository"))["AssetLifecyclePostRepository"];

beforeAll(async () => {
  await pg.exec(`
    CREATE TABLE users (id uuid PRIMARY KEY);
    CREATE TABLE companies (
      id uuid PRIMARY KEY,
      name text NOT NULL DEFAULT 'Register Fixture Co',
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
    CREATE TABLE hr_departments (
      id uuid PRIMARY KEY,
      company_id uuid NOT NULL,
      name text NOT NULL,
      is_active boolean NOT NULL DEFAULT true
    );
    CREATE TABLE hr_employees (
      id uuid PRIMARY KEY,
      company_id uuid NOT NULL,
      name text NOT NULL,
      is_active boolean NOT NULL DEFAULT true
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
  await runMigration("20261206223246_fixed_asset_register");
  await runMigration("20261207002500_accounting_year_closings");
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
      journal_entry_id uuid NOT NULL REFERENCES journal_entries(id),
      notes text,
      idempotency_key text NOT NULL,
      created_by_user_id uuid NOT NULL REFERENCES users(id),
      created_at timestamp NOT NULL DEFAULT now(),
      CONSTRAINT uq_fixed_asset_lifecycle_company_idempotency UNIQUE (company_id, idempotency_key)
    );
  `);
  await runMigration("20261211160457_fixed_asset_register_ops");

  await pg.query("INSERT INTO users (id) VALUES ($1), ($2), ($3), ($4)", [
    accountant,
    member,
    viewer,
    outsider,
  ]);
  await pg.query(
    `INSERT INTO companies (id, country, currency) VALUES ($1, 'SK', 'EUR'), ($2, 'US', 'USD')`,
    [companyId, otherCompanyId],
  );
  await pg.query(
    `INSERT INTO company_members (company_id, user_id, role) VALUES
      ($1, $2, $3), ($1, $4, $5), ($1, $6, $7), ($8, $9, $3)`,
    [
      companyId,
      accountant,
      CompanyMemberRole.ACCOUNTANT,
      member,
      CompanyMemberRole.MEMBER,
      viewer,
      CompanyMemberRole.VIEWER,
      otherCompanyId,
      outsider,
    ],
  );
  await pg.query(
    `INSERT INTO hr_departments (id, company_id, name) VALUES ($1, $3, 'Production'), ($2, $3, 'Logistics')`,
    [production, logistics, companyId],
  );
  await pg.query(
    `INSERT INTO hr_employees (id, company_id, name) VALUES ($1, $2, 'Eva Horvath')`,
    [eva, companyId],
  );
  await pg.query(
    `INSERT INTO accounting_periods (id, company_id, name, start_date, end_date, status) VALUES
      ($1, $2, 'FY 2026', '2026-01-01', '2026-12-31', $3)`,
    [crypto.randomUUID(), companyId, PeriodStatus.OPEN],
  );
  await pg.query(
    `INSERT INTO account_nodes (id, company_id, code, name, type, subtype) VALUES
      ($1, $4, '501', 'Small equipment', $5, $6),
      ($2, $4, '042', 'Acquisition clearing', $7, $8),
      ($3, $4, '022', 'Machinery', $7, $8)`,
    [
      expenseAccount,
      clearingAccount,
      assetAccount,
      companyId,
      AccountType.EXPENSE,
      AccountSubtype.OTHER,
      AccountType.ASSET,
      AccountSubtype.FIXED_ASSET,
    ],
  );
  await pg.query(
    `INSERT INTO fixed_assets (id, company_id, inventory_number, name, acquisition_cost, currency,
      acquired_on, location, responsible_person, status) VALUES
      ($1, $5, 'DHM-01', 'Laptop', '1199.0000', 'EUR', '2026-03-02', 'Office', 'Jana Novak', $6),
      ($2, $5, 'FA-01', 'Hydraulic press', '25000.0000', 'EUR', '2026-02-01', 'Workshop', 'Alex Novak', $6),
      ($3, $5, 'FA-02', 'US tool', '300.0000', 'USD', '2026-02-01', 'Workshop', 'Alex Novak', $6),
      ($4, $5, 'DHM-02', 'Office chair', '240.0000', 'EUR', '2026-01-10', 'Office', 'Jana Novak', $6)`,
    [laptop, press, usdTool, chair, companyId, AssetStatus.ACQUIRED],
  );

  ({ LowValueListRepository } = await import("./low-value/list/repository"));
  ({ LowValuePolicyRepository } = await import("./low-value/policy/repository"));
  ({ LowValueExpenseRepository } = await import("./low-value/expense/repository"));
  ({ AssetTransferCreateRepository } = await import("./transfers/create/repository"));
  ({ AssetTransfersRepository } = await import("./transfers/list/repository"));
  ({ AssetCountCreateRepository } = await import("./counts/create/repository"));
  ({ AssetCountsRepository } = await import("./counts/list/repository"));
  ({ AssetCountDetailRepository } = await import("./counts/[countId]/repository"));
  ({ AssetCountRecordRepository } = await import("./counts/[countId]/record/repository"));
  ({ AssetCountApproveRepository } = await import("./counts/[countId]/approve/repository"));
  ({ AssetRepository } = await import("../repository"));
  ({ AssetLifecyclePostRepository } = await import("../lifecycle/post/repository"));
});

afterAll(async () => {
  await pg.close();
});

describe("low-value assets", () => {
  test("country defaults are drafts per country, none for unknown countries", () => {
    expect(getLowValueProfile("sk")?.threshold).toBe("1700");
    expect(getLowValueProfile("DE")?.threshold).toBe("800");
    expect(getLowValueProfile("US")).toBeNull();
    expect(getLowValueProfile(null)).toBeNull();
  });

  test("lists assets at or below the country default, other currencies only counted", async () => {
    const list = await LowValueListRepository.list({ companyId }, viewer, logger, locale);
    expect(list.success).toBe(true);
    if (!list.success) {
      return;
    }
    expect(list.data.thresholdSource).toBe("profile");
    expect(list.data.threshold).toBe("1700");
    expect(list.data.otherCurrencyCount).toBe(1);
    expect(list.data.canManage).toBe(false);
    expect(list.data.items.map((item) => item.inventoryNumber)).toEqual(["DHM-02", "DHM-01"]);
    expect(list.data.items.every((item) => item.state === LowValueState.CANDIDATE)).toBe(true);
  });

  test("a company policy overrides the default; viewers cannot set it", async () => {
    const denied = await LowValuePolicyRepository.save(
      { companyId, threshold: "500", currency: "EUR" },
      viewer,
      logger,
      locale,
    );
    expect(denied.success).toBe(false);
    const saved = await LowValuePolicyRepository.save(
      { companyId, threshold: "500", currency: "EUR" },
      accountant,
      logger,
      locale,
    );
    expect(saved.success).toBe(true);
    const list = await LowValueListRepository.list({ companyId }, accountant, logger, locale);
    expect(list.success && list.data.thresholdSource).toBe("company");
    expect(list.success && list.data.items.map((item) => item.inventoryNumber)).toEqual(["DHM-02"]);
  });

  test("refuses an asset above the limit, then expenses one below with a balanced entry", async () => {
    const above = await LowValueExpenseRepository.expense(
      {
        companyId,
        assetId: laptop,
        eventDate: "2026-03-02",
        expenseAccountId: expenseAccount,
        clearingAccountId: clearingAccount,
      },
      accountant,
      logger,
      locale,
    );
    expect(above).toMatchObject({ success: false, errorType: ErrorResponseTypes.VALIDATION_ERROR });

    await LowValuePolicyRepository.save(
      { companyId, threshold: "1700", currency: "EUR" },
      accountant,
      logger,
      locale,
    );
    const byViewer = await LowValueExpenseRepository.expense(
      {
        companyId,
        assetId: laptop,
        eventDate: "2026-03-02",
        expenseAccountId: expenseAccount,
        clearingAccountId: clearingAccount,
      },
      viewer,
      logger,
      locale,
    );
    expect(byViewer.success).toBe(false);

    const booked = await LowValueExpenseRepository.expense(
      {
        companyId,
        assetId: laptop,
        eventDate: "2026-03-02",
        expenseAccountId: expenseAccount,
        clearingAccountId: clearingAccount,
        notes: "Bought with the March bill",
      },
      accountant,
      logger,
      locale,
    );
    expect(booked.success).toBe(true);
    if (!booked.success) {
      return;
    }
    expect(booked.data.idempotentReplay).toBe(false);
    expect(booked.data.amount).toBe("1199.0000");
    const lines = await db
      .select()
      .from(journalEntryLines)
      .where(eq(journalEntryLines.journalEntryId, booked.data.journalEntryId));
    expect(
      lines
        .map((line) => [line.accountId, line.type, Number(line.amount)])
        .toSorted((a, b) => String(a[1]).localeCompare(String(b[1]))),
    ).toEqual([
      [clearingAccount, LineType.CREDIT, 1199],
      [expenseAccount, LineType.DEBIT, 1199],
    ]);

    const replay = await LowValueExpenseRepository.expense(
      {
        companyId,
        assetId: laptop,
        eventDate: "2026-03-05",
        expenseAccountId: expenseAccount,
        clearingAccountId: clearingAccount,
      },
      accountant,
      logger,
      locale,
    );
    expect(replay.success && replay.data.idempotentReplay).toBe(true);
    expect(replay.success && replay.data.journalEntryId).toBe(booked.data.journalEntryId);
    const events = await db
      .select()
      .from(fixedAssetLifecycleEvents)
      .where(eq(fixedAssetLifecycleEvents.assetId, laptop));
    expect(events.map((event) => [event.eventType, event.amountCents, event.netBookValueCents])).toEqual([
      ["LOW_VALUE_EXPENSE", 119_900, 0],
    ]);

    const list = await LowValueListRepository.list({ companyId }, accountant, logger, locale);
    const item = list.success ? list.data.items.find((row) => row.assetId === laptop) : undefined;
    expect(item?.state).toBe(LowValueState.EXPENSED);
    expect(item?.expensedOn).toBe("2026-03-02");
  });

  test("an expensed asset cannot be capitalized, commissioned or posted again", async () => {
    const [asset] = await db.select().from(fixedAssets).where(eq(fixedAssets.id, laptop));
    const commission = await AssetRepository.change(
      laptop,
      {
        kind: "commission",
        input: {
          companyId,
          revision: asset?.revision ?? 1,
          commissionedOn: "2026-03-03",
          depreciationStartOn: "2026-03-03",
          usefulLifeMonths: 24,
          residualValue: "0",
        },
      },
      { userId: accountant, logger, locale },
    );
    expect(commission).toMatchObject({ success: false, errorType: ErrorResponseTypes.CONFLICT });
    const post = await AssetLifecyclePostRepository.post(
      {
        companyId,
        assetId: laptop,
        eventType: "ACQUISITION_POST",
        eventDate: "2026-03-02",
        amountCents: 119_900,
        accumulatedDepreciationCents: 0,
        proceedsCents: 0,
        assetAccountId: assetAccount,
        clearingAccountId: clearingAccount,
        idempotencyKey: "acq-laptop",
      },
      accountant,
      logger,
      locale,
    );
    expect(post).toMatchObject({ success: false, errorType: ErrorResponseTypes.CONFLICT });
  });
});

describe("asset transfers", () => {
  test("moves an asset to a department and custodian and keeps the history", async () => {
    const moved = await AssetTransferCreateRepository.create(
      {
        companyId,
        assetId: press,
        transferDate: "2026-04-01",
        toLocation: "Warehouse",
        toDepartmentId: logistics,
        toEmployeeId: eva,
        reason: "Moved to the logistics team",
      },
      accountant,
      logger,
      locale,
    );
    expect(moved.success).toBe(true);
    expect(moved.success && moved.data.responsiblePerson).toBe("Eva Horvath");
    const [asset] = await db.select().from(fixedAssets).where(eq(fixedAssets.id, press));
    expect([asset?.location, asset?.responsiblePerson, asset?.revision]).toEqual([
      "Warehouse",
      "Eva Horvath",
      2,
    ]);
    const [assignment] = await db
      .select()
      .from(fixedAssetAssignments)
      .where(eq(fixedAssetAssignments.assetId, press));
    expect([assignment?.departmentId, assignment?.custodianEmployeeId]).toEqual([logistics, eva]);

    const same = await AssetTransferCreateRepository.create(
      { companyId, assetId: press, transferDate: "2026-04-02", toLocation: "Warehouse", reason: "again" },
      accountant,
      logger,
      locale,
    );
    expect(same).toMatchObject({ success: false, errorType: ErrorResponseTypes.VALIDATION_ERROR });
    const backdated = await AssetTransferCreateRepository.create(
      { companyId, assetId: press, transferDate: "2026-03-15", toLocation: "Workshop", reason: "late entry" },
      accountant,
      logger,
      locale,
    );
    expect(backdated).toMatchObject({ success: false, errorType: ErrorResponseTypes.VALIDATION_ERROR });
    const foreignDepartment = await AssetTransferCreateRepository.create(
      { companyId: otherCompanyId, assetId: press, transferDate: "2026-04-03", toLocation: "X", reason: "r" },
      outsider,
      logger,
      locale,
    );
    expect(foreignDepartment).toMatchObject({ success: false, errorType: ErrorResponseTypes.NOT_FOUND });

    const list = await AssetTransfersRepository.list(
      { companyId, departmentId: logistics },
      viewer,
      logger,
      locale,
    );
    expect(list.success).toBe(true);
    if (!list.success) {
      return;
    }
    expect(list.data.transfers).toHaveLength(1);
    expect(list.data.transfers[0]).toMatchObject({
      fromLocation: "Workshop",
      toLocation: "Warehouse",
      fromDepartment: null,
      toDepartment: "Logistics",
      toEmployee: "Eva Horvath",
      source: AssetTransferSource.TRANSFER,
    });
  });

  test("editing the asset card records an edit in the history", async () => {
    const [asset] = await db.select().from(fixedAssets).where(eq(fixedAssets.id, chair));
    const edited = await AssetRepository.change(
      chair,
      {
        kind: "edit",
        input: {
          companyId,
          revision: asset?.revision ?? 1,
          name: "Office chair",
          location: "Meeting room",
          responsiblePerson: "Jana Novak",
          inventoryNumber: "DHM-02",
        },
      },
      { userId: accountant, logger, locale },
    );
    expect(edited.success).toBe(true);
    const history = await db
      .select()
      .from(fixedAssetTransfers)
      .where(and(eq(fixedAssetTransfers.assetId, chair), eq(fixedAssetTransfers.companyId, companyId)));
    expect(history.map((row) => [row.source, row.fromLocation, row.toLocation])).toEqual([
      [AssetTransferSource.EDIT, "Office", "Meeting room"],
    ]);
  });
});

describe("physical asset count", () => {
  test("start, record, approve: moves applied, missing listed, count closed", async () => {
    const byViewer = await AssetCountCreateRepository.create(
      { companyId, countDate: "2026-12-31" },
      viewer,
      logger,
      locale,
    );
    expect(byViewer.success).toBe(false);
    const empty = await AssetCountCreateRepository.create(
      { companyId, countDate: "2026-12-31", scopeLocation: "Mars" },
      accountant,
      logger,
      locale,
    );
    expect(empty).toMatchObject({ success: false, errorType: ErrorResponseTypes.VALIDATION_ERROR });

    const created = await AssetCountCreateRepository.create(
      { companyId, countDate: "2026-12-31" },
      accountant,
      logger,
      locale,
    );
    expect(created.success).toBe(true);
    if (!created.success) {
      return;
    }
    expect(created.data.countNumber).toBe("AC-2026-001");
    expect(created.data.lineCount).toBe(4);
    const countId = created.data.countId;

    const detail = await AssetCountDetailRepository.get(countId, member, logger, locale);
    expect(detail.success).toBe(true);
    if (!detail.success) {
      return;
    }
    expect(detail.data.canRecord).toBe(true);
    expect(detail.data.canManage).toBe(false);
    const lineOf = (assetId: string): string =>
      detail.data.lines.find((line) => line.assetId === assetId)?.id ?? "";

    const outsiderView = await AssetCountDetailRepository.get(countId, outsider, logger, locale);
    expect(outsiderView).toMatchObject({ success: false, errorType: ErrorResponseTypes.NOT_FOUND });
    const viewerRecord = await AssetCountRecordRepository.record(
      countId,
      { lineId: lineOf(laptop), result: AssetCountResult.FOUND },
      viewer,
      logger,
      locale,
    );
    expect(viewerRecord.success).toBe(false);

    const movedNoPlace = await AssetCountRecordRepository.record(
      countId,
      { lineId: lineOf(chair), result: AssetCountResult.MOVED },
      member,
      logger,
      locale,
    );
    expect(movedNoPlace).toMatchObject({ success: false, errorType: ErrorResponseTypes.VALIDATION_ERROR });

    for (const [assetId, result, observedLocation] of [
      [laptop, AssetCountResult.FOUND, undefined],
      [chair, AssetCountResult.MOVED, "Reception"],
      [usdTool, AssetCountResult.MISSING, undefined],
    ] as const) {
      const recorded = await AssetCountRecordRepository.record(
        countId,
        { lineId: lineOf(assetId), result, observedLocation },
        member,
        logger,
        locale,
      );
      expect(recorded.success).toBe(true);
    }
    const extra = await AssetCountRecordRepository.record(
      countId,
      {
        result: AssetCountResult.UNREGISTERED,
        description: "Projector without a label",
        observedLocation: "Meeting room",
      },
      member,
      logger,
      locale,
    );
    expect(extra.success && extra.data.pending).toBe(1);

    const early = await AssetCountApproveRepository.approve(countId, {}, accountant, logger, locale);
    expect(early).toMatchObject({ success: false, errorType: ErrorResponseTypes.CONFLICT });

    // The press was transferred after the count started: its recorded move is skipped.
    await AssetCountRecordRepository.record(
      countId,
      { lineId: lineOf(press), result: AssetCountResult.DAMAGED, note: "Cracked guard" },
      member,
      logger,
      locale,
    );
    const byMember = await AssetCountApproveRepository.approve(countId, {}, member, logger, locale);
    expect(byMember.success).toBe(false);
    const approved = await AssetCountApproveRepository.approve(
      countId,
      { approvalNote: "Year-end count" },
      accountant,
      logger,
      locale,
    );
    expect(approved.success).toBe(true);
    if (!approved.success) {
      return;
    }
    expect(approved.data).toMatchObject({ movedApplied: 1, movedSkipped: 0, damaged: 1, unregistered: 1 });
    expect(approved.data.missingAssets.map((asset) => asset.inventoryNumber)).toEqual(["FA-02"]);

    const [chairRow] = await db.select().from(fixedAssets).where(eq(fixedAssets.id, chair));
    expect(chairRow?.location).toBe("Reception");
    const countTransfers = await db
      .select()
      .from(fixedAssetTransfers)
      .where(eq(fixedAssetTransfers.countId, countId));
    expect(countTransfers.map((row) => [row.source, row.transferDate, row.toLocation, row.reason])).toEqual([
      [AssetTransferSource.COUNT, "2026-12-31", "Reception", "AC-2026-001"],
    ]);

    const again = await AssetCountApproveRepository.approve(countId, {}, accountant, logger, locale);
    expect(again).toMatchObject({ success: false, errorType: ErrorResponseTypes.CONFLICT });
    const late = await AssetCountRecordRepository.record(
      countId,
      { lineId: lineOf(laptop), result: AssetCountResult.MISSING },
      member,
      logger,
      locale,
    );
    expect(late).toMatchObject({ success: false, errorType: ErrorResponseTypes.CONFLICT });

    const finalDetail = await AssetCountDetailRepository.get(countId, viewer, logger, locale);
    expect(finalDetail.success && finalDetail.data.missingCost).toEqual([
      { currency: "USD", amount: "300.0000" },
    ]);
    const list = await AssetCountsRepository.list({ companyId }, viewer, logger, locale);
    expect(list.success && list.data.counts[0]).toMatchObject({
      countNumber: "AC-2026-001",
      status: AssetCountStatus.APPROVED,
      tallies: { expected: 4, pending: 0, found: 1, moved: 1, damaged: 1, missing: 1, unregistered: 1 },
    });
  });

  test("a move recorded in a count is skipped when the asset was transferred after the count date", async () => {
    const created = await AssetCountCreateRepository.create(
      { companyId, countDate: "2026-03-31", scopeDepartmentId: logistics },
      accountant,
      logger,
      locale,
    );
    expect(created.success && created.data.lineCount).toBe(1);
    if (!created.success) {
      return;
    }
    expect(created.data.countNumber).toBe("AC-2026-002");
    const detail = await AssetCountDetailRepository.get(created.data.countId, accountant, logger, locale);
    const lineId = detail.success ? (detail.data.lines[0]?.id ?? "") : "";
    await AssetCountRecordRepository.record(
      created.data.countId,
      { lineId, result: AssetCountResult.MOVED, observedLocation: "Yard" },
      accountant,
      logger,
      locale,
    );
    const approved = await AssetCountApproveRepository.approve(created.data.countId, {}, accountant, logger, locale);
    expect(approved.success && approved.data.movedSkipped).toBe(1);
    const [pressRow] = await db.select().from(fixedAssets).where(eq(fixedAssets.id, press));
    expect(pressRow?.location).toBe("Warehouse");
  });
});

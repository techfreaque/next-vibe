import {
  applyTestMigrations, applyTestMigrationStatements } from "next-vibe/tooling/testing/testing-suite/test-database";
/**
 * Payment plan on isolated PGlite with the real migration SQL for
 * payment_bill_schedules: computed pay dates (due date, reachable Skonto,
 * overdue), hand overrides and holds, and the release into a payment batch.
 */

import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it, mock } from "bun:test";
import { looseTable } from "next-vibe/tooling/testing/testing-suite/loose-table";
import { CHART_TEST_DDL } from "@/chart-of-accounts/tests/chart-ddl";
import { accountingImportApplications } from "@/finance/accounting-import/db";
import { accountingOriginals } from "@/finance/document-archive/db";
import { billMailboxReview } from "@/messenger/system-mailbox/bills/db";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";

import { formatDocDate } from "next-vibe/unified-ui/_shared/format-money";

import { CompanyMemberRole } from "@/companies/enum";
import { BANK_SPLIT_LEDGER_TEST_DDL } from "@/finance/bank/tests/split-ledger-ddl";
import { BillStatus } from "@/payment/enum";
import { nextBankingDay } from "@/payment/payment-terms/banking-day";

import { PlanDateSource, PlanStatus } from "./enum";
import { scopedTranslation } from "./i18n";

const pg = new PGlite();
mock.module("next-vibe/database", () => ({ db: drizzle(pg) }));

const logger = createEndpointLogger(false, defaultLocale);
const locale = defaultLocale;

const companyId = crypto.randomUUID();
const accountantId = crypto.randomUUID();
const viewerId = crypto.randomUUID();
const vendorId = crypto.randomUUID();
const termId = crypto.randomUUID();

const DEBTOR_IBAN_DE = "DE89370400440532013000";
const CREDITOR_IBAN_AT = "AT611904300234573201";

function day(offset: number): string {
  const date = new Date();
  date.setUTCHours(0, 0, 0, 0);
  date.setUTCDate(date.getUTCDate() + offset);
  return date.toISOString().slice(0, 10);
}

async function runMigrationFor(table: string): Promise<void> {
  await applyTestMigrationStatements(
    pg,
    "20261211162538_sourcing_payment_plan",
    (statement) =>
      statement.includes('"' + table + '"') && !statement.includes("purchase"),
  );
}

beforeAll(async () => {
  await pg.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id uuid PRIMARY KEY,
      email text NOT NULL,
      public_name text NOT NULL DEFAULT '',
      locale text NOT NULL DEFAULT 'en-GLOBAL',
      is_active boolean NOT NULL DEFAULT true,
      is_banned boolean NOT NULL DEFAULT false
    );
    CREATE TABLE IF NOT EXISTS notifications (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      type text NOT NULL,
      title text NOT NULL,
      body text,
      link text,
      read boolean NOT NULL DEFAULT false,
      dedupe_key text,
      metadata jsonb NOT NULL DEFAULT '{}',
      created_at timestamp NOT NULL DEFAULT now(),
      UNIQUE (user_id, dedupe_key)
    );
    CREATE TABLE IF NOT EXISTS companies (
      id uuid PRIMARY KEY,
      name text NOT NULL,
      currency text DEFAULT 'EUR',
      country text DEFAULT 'SK',
      is_active boolean NOT NULL DEFAULT true,
      owner_user_id uuid NOT NULL
    );
    CREATE TABLE IF NOT EXISTS company_members (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      company_id uuid NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
      user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      role text NOT NULL,
      is_active boolean NOT NULL DEFAULT true,
      invited_by_user_id uuid,
      joined_at timestamp NOT NULL DEFAULT now(),
      created_at timestamp NOT NULL DEFAULT now(),
      updated_at timestamp NOT NULL DEFAULT now()
    );
    CREATE TABLE IF NOT EXISTS company_payment_settings (
      company_id uuid PRIMARY KEY REFERENCES companies(id) ON DELETE CASCADE,
      bank_account_holder text,
      bank_iban text,
      bank_bic text,
      shared_supplier_accounts jsonb NOT NULL DEFAULT '[]',
      stripe_enabled boolean NOT NULL DEFAULT false,
      stripe_account_label text,
      stripe_clearing_account_id uuid,
      auto_book_stripe_payments boolean NOT NULL DEFAULT true,
      recurring_invoices_enabled boolean NOT NULL DEFAULT false,
      updated_by_user_id uuid,
      updated_at timestamp NOT NULL DEFAULT now()
    );
    CREATE TABLE IF NOT EXISTS payment_bills (
      id uuid PRIMARY KEY,
      company_id uuid NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
      supplier_name text NOT NULL,
      supplier_vat_number text,
      bill_number text,
      bill_date timestamp NOT NULL DEFAULT now(),
      due_date timestamp,
      currency text NOT NULL DEFAULT 'EUR',
      status text NOT NULL DEFAULT 'DRAFT',
      subtotal numeric(12, 4) NOT NULL DEFAULT 0,
      tax_amount numeric(12, 4) NOT NULL DEFAULT 0,
      total numeric(12, 4) NOT NULL DEFAULT 0,
      notes text,
      journal_entry_id uuid,
      paid_at timestamp,
      metadata jsonb,
      created_at timestamp NOT NULL DEFAULT now(),
      updated_at timestamp NOT NULL DEFAULT now(),
      vendor_id uuid,
      purchase_order_id uuid
    );
    CREATE TABLE IF NOT EXISTS account_nodes (
      id uuid PRIMARY KEY,
      company_id uuid NOT NULL,
      type text NOT NULL,
      subtype text NOT NULL,
      code text NOT NULL,
      is_active boolean NOT NULL DEFAULT true,
      is_postable boolean NOT NULL DEFAULT true
    );
    ${CHART_TEST_DDL}
    CREATE TABLE IF NOT EXISTS journal_entries (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      company_id uuid NOT NULL,
      period_id uuid,
      entry_number text,
      date timestamp NOT NULL DEFAULT now(),
      description text,
      memo text,
      status text NOT NULL,
      reversal_of_id uuid,
      reversed_by_id uuid,
      posted_at timestamp,
      posted_by_user_id uuid,
      source_type text,
      source_id uuid,
      created_at timestamp NOT NULL DEFAULT now(),
      updated_at timestamp NOT NULL DEFAULT now()
    );
    CREATE TABLE IF NOT EXISTS journal_entry_lines (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      journal_entry_id uuid NOT NULL REFERENCES journal_entries(id),
      account_id uuid NOT NULL REFERENCES account_nodes(id),
      type text NOT NULL,
      amount numeric(14, 4) NOT NULL,
      currency text NOT NULL,
      functional_amount numeric(14, 4),
      functional_currency text,
      exchange_rate numeric(16, 8),
      description text,
      sort_order int DEFAULT 0,
      created_at timestamp NOT NULL DEFAULT now()
    );

    CREATE TABLE IF NOT EXISTS payment_batches (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      company_id uuid NOT NULL REFERENCES companies(id) ON DELETE RESTRICT,
      batch_number text NOT NULL,
      status text NOT NULL DEFAULT 'PENDING_APPROVAL',
      currency text NOT NULL,
      debtor_name text NOT NULL,
      debtor_iban text NOT NULL,
      debtor_bic text,
      requested_execution_date date NOT NULL,
      item_count integer NOT NULL,
      control_sum numeric(14, 2) NOT NULL,
      idempotency_key text,
      prepared_by_user_id uuid NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
      approved_by_user_id uuid REFERENCES users(id) ON DELETE RESTRICT,
      approved_at timestamp,
      approval_note text,
      exported_by_user_id uuid REFERENCES users(id) ON DELETE RESTRICT,
      exported_at timestamp,
      export_sha256 text,
      revision integer NOT NULL DEFAULT 1,
      created_at timestamp NOT NULL DEFAULT now(),
      updated_at timestamp NOT NULL DEFAULT now(),
      CONSTRAINT uq_payment_batches_company_number UNIQUE (company_id, batch_number),
      CONSTRAINT uq_payment_batches_company_idempotency UNIQUE (company_id, idempotency_key)
    );
    CREATE INDEX IF NOT EXISTS idx_payment_batches_company_status
      ON payment_batches (company_id, status);
    CREATE INDEX IF NOT EXISTS idx_payment_batches_company_created
      ON payment_batches (company_id, created_at);

    CREATE TABLE IF NOT EXISTS payment_batch_items (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      batch_id uuid NOT NULL REFERENCES payment_batches(id) ON DELETE CASCADE,
      company_id uuid NOT NULL REFERENCES companies(id) ON DELETE RESTRICT,
      bill_id uuid NOT NULL REFERENCES payment_bills(id) ON DELETE RESTRICT,
      supplier_name text NOT NULL,
      bill_number text NOT NULL,
      creditor_iban text NOT NULL,
      creditor_bic text,
      remittance_info text NOT NULL,
      end_to_end_id text NOT NULL,
      amount numeric(14, 2) NOT NULL,
      currency text NOT NULL,
      bill_open_amount_at_prep numeric(14, 2) NOT NULL,
      discount_amount numeric(14,2),
      discount_until date,
      created_at timestamp NOT NULL DEFAULT now(),
      CONSTRAINT uq_payment_batch_items_batch_bill UNIQUE (batch_id, bill_id)
    );
    CREATE INDEX IF NOT EXISTS idx_payment_batch_items_company_bill
      ON payment_batch_items (company_id, bill_id);
    CREATE TABLE IF NOT EXISTS payment_terms (
      id uuid PRIMARY KEY,
      company_id uuid NOT NULL,
      name text,
      name_key text,
      note text,
      is_active boolean NOT NULL DEFAULT true,
      created_at timestamp NOT NULL DEFAULT now(),
      updated_at timestamp NOT NULL DEFAULT now()
    );
    CREATE TABLE IF NOT EXISTS payment_term_lines (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      term_id uuid NOT NULL REFERENCES payment_terms(id) ON DELETE CASCADE,
      sequence integer NOT NULL DEFAULT 0,
      percent numeric(7, 4) NOT NULL,
      days integer NOT NULL DEFAULT 0,
      end_of_month boolean NOT NULL DEFAULT false,
      discount_percent numeric(7, 4),
      discount_days integer,
      created_at timestamp NOT NULL DEFAULT now(),
      updated_at timestamp NOT NULL DEFAULT now()
    );
  `);
  await pg.exec(BANK_SPLIT_LEDGER_TEST_DDL);
  await pg.exec(
    "CREATE TABLE IF NOT EXISTS supplier_evidence_records (id uuid PRIMARY KEY, company_id uuid NOT NULL, bill_id uuid, kind text NOT NULL)",
  );
  // What the search for bills that exist twice reads.
  await pg.exec(
    [accountingOriginals, billMailboxReview, accountingImportApplications]
      .map(looseTable)
      .join("\n"),
  );
  await pg.exec(
    "ALTER TABLE payment_bills ADD COLUMN IF NOT EXISTS supplier_vat_number text, ADD COLUMN IF NOT EXISTS tax_amount numeric(12,4)",
  );
  await pg.exec(
    "ALTER TABLE contact_partners ADD COLUMN IF NOT EXISTS vendor_payment_terms_id uuid, ADD COLUMN IF NOT EXISTS iban text, ADD COLUMN IF NOT EXISTS bic text, ADD COLUMN IF NOT EXISTS is_active boolean NOT NULL DEFAULT true",
  );
  await runMigrationFor("payment_bill_schedules");
  await applyTestMigrations(pg, "20261211141306_dusty_fallen_one");

  await pg.query(
    `INSERT INTO users (id, email) VALUES ($1, 'accountant@example.test'), ($2, 'viewer@example.test')`,
    [accountantId, viewerId],
  );
  await pg.query(
    `INSERT INTO companies (id, name, currency, country, owner_user_id) VALUES ($1, 'Plan Fixture GmbH', 'EUR', 'AT', $2)`,
    [companyId, accountantId],
  );
  await pg.query(
    `INSERT INTO company_members (company_id, user_id, role) VALUES ($1, $2, $4), ($1, $3, $5)`,
    [
      companyId,
      accountantId,
      viewerId,
      CompanyMemberRole.ACCOUNTANT,
      CompanyMemberRole.VIEWER,
    ],
  );
  await pg.query(
    `INSERT INTO company_payment_settings (company_id, bank_account_holder, bank_iban, bank_bic) VALUES ($1, 'Plan Fixture GmbH', $2, 'COBADEFFXXX')`,
    [companyId, DEBTOR_IBAN_DE],
  );
  // 2 % Skonto within 10 days, net 30.
  await pg.query(
    `INSERT INTO payment_terms (id, company_id, name) VALUES ($1, $2, '2/10 net 30')`,
    [termId, companyId],
  );
  await pg.query(
    `INSERT INTO payment_term_lines (term_id, percent, days, discount_percent, discount_days) VALUES ($1, 100, 30, 2, 10)`,
    [termId],
  );
  await pg.query(
    `INSERT INTO contact_partners (id, company_id, name, is_vendor, vendor_payment_terms_id) VALUES ($1, $2, 'Skonto Supplies', true, $3)`,
    [vendorId, companyId, termId],
  );
});

afterAll(async () => {
  await pg.close();
});

/** An account of its own per supplier: a shared one holds the bill back. */
function accountOf(supplier: string): string {
  const number = [...supplier].reduce(
    (sum, letter) => (sum * BigInt(31) + BigInt(letter.charCodeAt(0))) %
      BigInt(10_000_000_000_000_000),
    BigInt(7),
  );
  const account = number.toString().padStart(16, "0");
  const check = 98 - Number(BigInt(`${account}102900`) % BigInt(97));
  return `AT${check.toString().padStart(2, "0")}${account}`;
}

async function insertBill(params: {
  billNumber: string;
  status: string;
  total: number;
  billDate: string;
  dueDate?: string;
  vendorId?: string;
  iban?: boolean;
}): Promise<string> {
  const id = crypto.randomUUID();
  await pg.query(
    `INSERT INTO payment_bills (id, company_id, supplier_name, bill_number, bill_date, due_date, currency, status, subtotal, tax_amount, total, vendor_id, metadata)
     VALUES ($1, $2, $3, $4, $5::timestamp, $6::timestamp, 'EUR', $7, $8, 0, $8, $9, $10::jsonb)`,
    [
      id,
      companyId,
      params.vendorId ? "Skonto Supplies" : `Supplier ${params.billNumber}`,
      params.billNumber,
      params.billDate,
      params.dueDate ?? null,
      params.status,
      params.total,
      params.vendorId ?? null,
      params.iban === false
        ? null
        : JSON.stringify({
            creditorIban: params.vendorId
              ? CREDITOR_IBAN_AT
              : accountOf(params.billNumber),
          }),
    ],
  );
  return id;
}

describe("payment plan", () => {
  let skontoBill = "";
  let overdueBill = "";
  let receivedBill = "";
  let noIbanBill = "";
  let laterBill = "";

  it("plans each open bill on its due date or last Skonto day", async () => {
    const { PaymentPlanRepository } = await import("./repository");
    skontoBill = await insertBill({
      billNumber: "B-SKONTO",
      status: BillStatus.APPROVED,
      total: 1000,
      billDate: day(-2),
      vendorId,
    });
    overdueBill = await insertBill({
      billNumber: "B-OVERDUE",
      status: BillStatus.APPROVED,
      total: 300,
      billDate: day(-40),
      dueDate: day(-1),
    });
    receivedBill = await insertBill({
      billNumber: "B-RECEIVED",
      status: BillStatus.RECEIVED,
      total: 80,
      billDate: day(-1),
      dueDate: day(5),
    });
    noIbanBill = await insertBill({
      billNumber: "B-NOIBAN",
      status: BillStatus.APPROVED,
      total: 55.5,
      billDate: day(-3),
      dueDate: day(3),
      iban: false,
    });
    laterBill = await insertBill({
      billNumber: "B-LATER",
      status: BillStatus.APPROVED,
      total: 999,
      billDate: day(-1),
      dueDate: day(60),
    });
    await insertBill({
      billNumber: "B-PAID",
      status: BillStatus.PAID,
      total: 10,
      billDate: day(-5),
      dueDate: day(2),
    });

    const forbidden = await PaymentPlanRepository.plan(
      { companyId },
      crypto.randomUUID(),
      logger,
      locale,
    );
    expect(forbidden.success).toBe(false);

    const plan = await PaymentPlanRepository.plan(
      { companyId },
      viewerId,
      logger,
      locale,
    );
    expect(plan.success).toBe(true);
    if (!plan.success) {
      return;
    }
    expect(plan.data.canManage).toBe(false);
    const byNumber = new Map(
      plan.data.rows.map((row) => [row.billNumber, row]),
    );
    expect(byNumber.has("B-PAID")).toBe(false);
    expect(byNumber.has("B-LATER")).toBe(false);

    const skonto = byNumber.get("B-SKONTO");
    expect(skonto?.dateSource).toBe(PlanDateSource.DISCOUNT);
    expect(skonto?.plannedDate).toBe(day(8));
    expect(skonto?.dueDate).toBe(day(28));
    expect(skonto?.discountAmount).toBe("20.00");
    expect(skonto?.plannedAmount).toBe("980.00");
    expect(skonto?.status).toBe(PlanStatus.PLANNED);

    const overdue = byNumber.get("B-OVERDUE");
    expect(overdue?.status).toBe(PlanStatus.PLANNED);
    expect(overdue?.overdue).toBe(true);
    expect(overdue?.dateSource).toBe(PlanDateSource.DUE_DATE);
    const overduePlan = await PaymentPlanRepository.plan(
      { companyId, overdue: true },
      viewerId,
      logger,
      locale,
    );
    expect(overduePlan.success && overduePlan.data.days).toEqual([
      { date: day(0), currency: "EUR", amount: "300.00", bills: 1 },
    ]);

    expect(byNumber.get("B-RECEIVED")?.approved).toBe(false);
    expect(byNumber.get("B-NOIBAN")?.problems.map((problem) => problem.kind)).toEqual(["noAccount"]);

    const eur = plan.data.totals.find((total) => total.currency === "EUR");
    // 980 + 300 can be paid; 80 waits for approval, 55.50 for an account.
    // Skonto still reachable 20.
    expect(eur?.due).toBe("1280.00");
    expect(eur?.blocked).toBe("135.50");
    expect(eur?.overdue).toBe("300.00");
    expect(eur?.discounts).toBe("20.00");
    // The overdue bill is due today.
    expect(plan.data.days.find((entry) => entry.date === day(0))?.amount).toBe(
      "300.00",
    );

    const longer = await PaymentPlanRepository.plan(
      { companyId, until: day(90) },
      viewerId,
      logger,
      locale,
    );
    expect(
      longer.success &&
        longer.data.rows.some((row) => row.billId === laterBill),
    ).toBe(true);
  });

  it("pays a bill without its own bank account to the supplier's account", async () => {
    const { db } = await import("next-vibe/database");
    const { loadBillOpenSnapshots } = await import("../payment-batch/model");
    const plain = await insertBill({
      billNumber: "B-CONTACT",
      status: BillStatus.APPROVED,
      total: 10,
      billDate: day(-1),
      vendorId,
      iban: false,
    });
    const ibans = async (): Promise<(string | null | undefined)[]> => {
      const bills = await db.transaction((tx) =>
        loadBillOpenSnapshots(tx, companyId, [plain, skontoBill]),
      );
      return [plain, skontoBill].map((id) => bills.get(id)?.bankDetails.iban);
    };
    expect(await ibans()).toEqual([null, CREDITOR_IBAN_AT]);
    await pg.query("UPDATE contact_partners SET iban = $1 WHERE id = $2", [
      DEBTOR_IBAN_DE,
      vendorId,
    ]);
    // The account printed on a bill still wins over the contact.
    expect(await ibans()).toEqual([DEBTOR_IBAN_DE, CREDITOR_IBAN_AT]);
    // A supplier with the company's own account is named before money moves.
    const { loadPaymentPlan } = await import("./shared/load-plan");
    const planned = await db.transaction((tx) =>
      loadPaymentPlan(tx, companyId, day(0)),
    );
    const kinds = (billId: string): string[] | undefined =>
      planned
        .find((row) => row.billId === billId)
        ?.problems.map((problem) => problem.kind);
    expect(kinds(plain)).toContain("ownAccount");
    expect(kinds(skontoBill)).toEqual([]);
    await pg.query("UPDATE contact_partners SET iban = NULL WHERE id = $1", [
      vendorId,
    ]);
    await pg.query("DELETE FROM payment_bills WHERE id = $1", [plain]);
  });

  it("moves, part-pays, holds and resets a bill", async () => {
    const { PaymentPlanScheduleRepository } =
      await import("./schedule/repository");
    const viewer = await PaymentPlanScheduleRepository.schedule(
      { billId: overdueBill, plannedDate: day(2) },
      viewerId,
      logger,
      locale,
    );
    expect(viewer.success).toBe(false);
    if (!viewer.success) {
      expect(viewer.errorType).toBe(ErrorResponseTypes.FORBIDDEN);
    }

    const past = await PaymentPlanScheduleRepository.schedule(
      { billId: overdueBill, plannedDate: day(-3) },
      accountantId,
      logger,
      locale,
    );
    expect(past.success).toBe(false);

    const tooMuch = await PaymentPlanScheduleRepository.schedule(
      { billId: overdueBill, amount: 301 },
      accountantId,
      logger,
      locale,
    );
    expect(tooMuch.success).toBe(false);

    const moved = await PaymentPlanScheduleRepository.schedule(
      { billId: overdueBill, plannedDate: day(2), amount: 120 },
      accountantId,
      logger,
      locale,
    );
    expect(moved.success).toBe(true);
    if (moved.success) {
      expect(moved.data.row.plannedDate).toBe(day(2));
      expect(moved.data.row.dateSource).toBe(PlanDateSource.MANUAL);
      expect(moved.data.row.plannedAmount).toBe("120.00");
      expect(moved.data.row.status).toBe(PlanStatus.PLANNED);
      // A later pay day does not move the due date.
      expect(moved.data.row.overdue).toBe(true);
    }

    const held = await PaymentPlanScheduleRepository.schedule(
      { billId: receivedBill, onHold: true, holdReason: "Wrong quantity" },
      accountantId,
      logger,
      locale,
    );
    expect(held.success && held.data.row.status).toBe(PlanStatus.HELD);

    const reset = await PaymentPlanScheduleRepository.schedule(
      { billId: receivedBill, reset: true },
      accountantId,
      logger,
      locale,
    );
    expect(reset.success && reset.data.row.status).toBe(PlanStatus.PLANNED);
    const rows = await pg.query<{ n: number }>(
      "SELECT count(*)::int AS n FROM payment_bill_schedules WHERE bill_id = $1",
      [receivedBill],
    );
    expect(rows.rows[0]?.n).toBe(0);
  });

  it("counts every bill but lists only the filtered ones", async () => {
    const { PaymentPlanRepository } = await import("./repository");
    const { PaymentPlanScheduleRepository } =
      await import("./schedule/repository");
    const hold = (onHold: boolean): Promise<{ success: boolean }> =>
      PaymentPlanScheduleRepository.schedule(
        onHold
          ? { billId: noIbanBill, onHold, holdReason: "Wrong price" }
          : { billId: noIbanBill, reset: true },
        accountantId,
        logger,
        locale,
      );
    expect((await hold(true)).success).toBe(true);
    const load = (
      filter: { status?: typeof PlanStatus.HELD; blocked?: boolean },
      userId = accountantId,
    ): ReturnType<typeof PaymentPlanRepository.plan> =>
      PaymentPlanRepository.plan(
        { companyId, ...filter },
        userId,
        logger,
        locale,
      );

    const held = await load({ status: PlanStatus.HELD });
    const blocked = await load({ blocked: true });
    const readOnly = await load({}, viewerId);
    expect(held.success && blocked.success && readOnly.success).toBe(true);
    if (!held.success || !blocked.success || !readOnly.success) {
      return;
    }
    expect(held.data.rows.map((row) => row.billId)).toEqual([noIbanBill]);
    expect(held.data.rows[0]?.canChange).toBe(true);
    expect(held.data.heldCount).toBe(1);
    expect(held.data.blockedCount).toBe(1);
    expect(held.data.companyCurrency).toBe("EUR");
    expect(held.data.totals).toEqual(blocked.data.totals);
    // The days count the bills the list shows, whatever their state.
    for (const { rows, days } of [held.data, blocked.data]) {
      expect(days.reduce((sum, { bills }) => sum + bills, 0)).toBe(rows.length);
    }
    // A held bill has its own part, so the rows add up to the box beside them.
    expect(blocked.data.rows.map((row) => row.billId)).toEqual([receivedBill]);
    expect(
      blocked.data.rows.reduce((sum, row) => sum + Number(row.plannedAmount), 0),
    ).toBe(Number(blocked.data.totals[0]?.blocked));
    expect(readOnly.data.rows.some((row) => row.canChange)).toBe(false);
    expect((await hold(false)).success).toBe(true);
  });

  it("offers the same totals and days as figures, for members only", async () => {
    const { PaymentPlanRepository } = await import("./repository");
    const open = (id: string): ReturnType<typeof PaymentPlanRepository.open> =>
      PaymentPlanRepository.open(
        { companyId, figures: ["planTotals", "planDays"] },
        {
          id: id,
          leadId: crypto.randomUUID(),
          isPublic: false,
          roles: [UserPermissionRole.CUSTOMER],
        },
        logger,
        locale,
      );
    const figures = await open(viewerId);
    expect(figures.success).toBe(true);
    if (!figures.success) {
      return;
    }
    const { today, totals, days, planTotals, planDays } = figures.data;
    const { t } = scopedTranslation.scopedT(locale);
    expect(
      planTotals?.rows
        .map(({ key, cells }) => [key, cells.amount])
        .filter(([key]) => /^(?:open|due)-/u.test(String(key))),
    ).toEqual(
      totals.flatMap(({ currency, open: all, due }) => [
        [`open-${currency}`, all],
        [`due-${currency}`, due],
      ]),
    );
    for (const total of totals) {
      const parts = [
        total.due,
        total.blocked,
        total.inBatch,
        total.held,
        total.awaitingBank,
        total.later,
        total.discounts,
      ].reduce((sum, part) => sum + Math.round(Number(part) * 100), 0);
      expect(parts).toBe(Math.round(Number(total.open) * 100));
    }
    expect(planDays?.rows.map(({ cells }) => cells)).toEqual(
      days.map(({ date, currency, amount, bills }) => ({
        date:
          date === today
            ? t("fields.untilDay", { date: formatDocDate(date, locale) })
            : formatDocDate(date, locale),
        currency,
        amount,
        bills,
      })),
    );
    expect((await open(crypto.randomUUID())).success).toBe(false);
  });

  it("never adds up two currencies in the figures", async () => {
    const { paymentPlanFigures } = await import("./figures");
    const { PaymentPlanRepository } = await import("./repository");
    const loaded = await PaymentPlanRepository.plan(
      { companyId },
      viewerId,
      logger,
      locale,
    );
    if (!loaded.success) {
      expect.unreachable(loaded.message);
      return;
    }
    const plan = loaded.data;
    const total = { open: "10.00", later: "0.00", due: "10.00", overdue: "0.00", discounts: "0.00", blocked: "0.00", inBatch: "0.00",
      held: "0.00",
      awaitingBank: "0.00",
    };
    const { planTotals, planDays } = paymentPlanFigures(
      {
        ...plan,
        totals: [
          { ...total, currency: "EUR" },
          { ...total, currency: "USD", due: "7.50" },
        ],
        days: [],
      },
      locale,
    );
    expect(
      planTotals?.rows
        .filter(({ key }) => key.startsWith("due-"))
        .map(({ cells }) => [cells.currency, cells.amount]),
    ).toEqual([
      ["EUR", "10.00"],
      ["USD", "7.50"],
    ]);
    expect(planDays?.rows).toEqual([]);
    expect(
      paymentPlanFigures({ ...plan, totals: [], days: [] }, locale).planTotals
        ?.rows,
    ).toEqual([]);
  });

  it("releases only the chosen bills, whatever their pay date", async () => {
    const { PaymentBatchCreateRepository } =
      await import("../payment-batch/create/repository");
    const chosen = await PaymentBatchCreateRepository.createBatch(
      accountantId,
      { companyId, requestedExecutionDate: day(1), selectedBillIds: [laterBill, receivedBill] },
      logger,
      locale,
    );
    expect(chosen.success).toBe(true);
    if (!chosen.success) {
      return;
    }
    expect(chosen.data.controlSum).toBe("999.00");
    expect(chosen.data.skipped.map((bill) => bill.problem.kind)).toEqual([
      "notApproved",
    ]);
  });

  it("releases approved planned bills into one payment batch", async () => {
    const { PaymentBatchCreateRepository } =
      await import("../payment-batch/create/repository");
    const { PaymentPlanScheduleRepository } =
      await import("./schedule/repository");
    const { PaymentPlanRepository } = await import("./repository");

    // The last day the discount (ten days from day(-2)) still counts: on a
    // weekend that is the next banking day.
    const payDay = nextBankingDay(day(8));

    const empty = await PaymentBatchCreateRepository.createBatch(
      accountantId,
      { companyId, requestedExecutionDate: day(-10) },
      logger,
      locale,
    );
    expect(empty.success).toBe(false);

    const released = await PaymentBatchCreateRepository.createBatch(
      accountantId,
      { companyId, requestedExecutionDate: payDay },
      logger,
      locale,
    );
    expect(released.success).toBe(true);
    if (!released.success) {
      return;
    }
    // Skonto bill (980.00) + moved part payment (120.00).
    expect(released.data.itemCount).toBe(2);
    expect(released.data.controlSum).toBe("1100.00");
    expect(released.data.requestedExecutionDateResponse).toBe(payDay);
    const reasons = new Map(
      released.data.skipped.map((bill) => [bill.billNumber, bill.problem.kind]),
    );
    expect(reasons.get("B-RECEIVED")).toBe("notApproved");
    expect(reasons.get("B-NOIBAN")).toBe("noAccount");

    const items = await pg.query<{ bill_id: string; amount: string }>(
      "SELECT bill_id, amount FROM payment_batch_items WHERE batch_id = $1 ORDER BY amount",
      [released.data.id],
    );
    expect(items.rows).toEqual([
      { bill_id: overdueBill, amount: "120.00" },
      { bill_id: skontoBill, amount: "980.00" },
    ]);

    const plan = await PaymentPlanRepository.plan(
      { companyId },
      accountantId,
      logger,
      locale,
    );
    expect(
      plan.success &&
        plan.data.rows.find((row) => row.billId === skontoBill)?.status,
    ).toBe(PlanStatus.IN_BATCH);

    const locked = await PaymentPlanScheduleRepository.schedule(
      { billId: skontoBill, plannedDate: day(20) },
      accountantId,
      logger,
      locale,
    );
    expect(locked.success).toBe(false);
    if (!locked.success) {
      expect(locked.errorType).toBe(ErrorResponseTypes.CONFLICT);
    }

    // A second release finds nothing new to pay.
    const again = await PaymentBatchCreateRepository.createBatch(
      accountantId,
      { companyId, requestedExecutionDate: payDay },
      logger,
      locale,
    );
    expect(again.success).toBe(false);
  });

  it("means the same bills by overdue as the bill list and names what it leaves out", async () => {
    const { db } = await import("next-vibe/database");
    const { and, eq } = await import("drizzle-orm");
    const { paymentBills } = await import("@/payment/db");
    const { overdueBill: isOverdue } = await import("../shared/overdue");
    const { PaymentPlanRepository } = await import("./repository");
    const { paymentPlanFigures } = await import("./figures");
    const late = { total: 40, billDate: day(-50), dueDate: day(-20) };
    const status = BillStatus.APPROVED;
    const paidByCard = await insertBill({
      ...late,
      billNumber: "B-CARD",
      status,
    });
    await pg.query(
      "INSERT INTO supplier_evidence_records VALUES ($1, $2, $3, 'fundBill')",
      [crypto.randomUUID(), companyId, paidByCard],
    );
    const noDueDate = await insertBill({
      billNumber: "B-NODUE",
      status,
      total: 7,
      billDate: day(-50),
    });

    const plan = await PaymentPlanRepository.plan(
      { companyId, overdue: true },
      accountantId,
      logger,
      locale,
    );
    const all = await PaymentPlanRepository.plan(
      { companyId },
      accountantId,
      logger,
      locale,
    );
    expect(plan.success && all.success).toBe(true);
    if (!plan.success || !all.success) {
      return;
    }
    const listed = await db
      .select({ id: paymentBills.id })
      .from(paymentBills)
      .where(and(eq(paymentBills.companyId, companyId), isOverdue(day(0))));
    // Waiting in a run does not make it less overdue.
    expect(plan.data.rows.map((row) => [row.billId, row.status])).toEqual([
      [overdueBill, PlanStatus.IN_BATCH],
    ]);
    expect(listed.map(({ id }) => id)).toEqual([overdueBill]);
    expect(plan.data.overdueCount).toBe(1);

    const states = new Map(
      all.data.rows.map((row) => [row.billId, row.status]),
    );
    expect(states.get(paidByCard)).toBe(PlanStatus.AWAITING_BANK);
    expect(states.get(noDueDate)).toBe(PlanStatus.PLANNED);
    const [total] = all.data.totals;
    expect(total?.awaitingBank).toBe("40.00");
    const sums = new Map(
      paymentPlanFigures(all.data, locale).planTotals?.rows.map(
        ({ key, cells }) => [key, cells.amount],
      ),
    );
    expect(sums.get("inBatch-EUR")).toBe(total?.inBatch);
    expect(sums.get("awaitingBank-EUR")).toBe("40.00");
    expect(sums.has("held-EUR")).toBe(false);
  });
});

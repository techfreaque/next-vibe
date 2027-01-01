/**
 * Supplier credit notes on an isolated ledger: posting, caps, allocation,
 * refund, reversal, void, reverse charge, payables aging and access.
 */

import { looseTable } from "next-vibe/tooling/testing/testing-suite/loose-table";
import { CHART_TEST_DDL } from "@/chart-of-accounts/tests/chart-ddl";
import { accountingPeriods } from "@/chart-of-accounts/db";
import { PGlite } from "@electric-sql/pglite";
import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  mock,
  setSystemTime,
} from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { createEndpointLogger } from "next-vibe/logger/server";

import {
  AccountSubtype,
  AccountType,
  JournalEntryStatus,
  JournalSourceType,
  LineType,
  PeriodStatus,
} from "@/chart-of-accounts/enum";
import { CompanyMemberRole } from "@/companies/enum";
import { BANK_SPLIT_LEDGER_TEST_DDL } from "@/finance/bank/tests/split-ledger-ddl";
import {
  FOLLOWED_RUN_TEST_DDL,
  insertPayingRun,
  readPayingRun,
  setRunStatus,
} from "@/payment/bill/payment-batch/tests/paying-run";
import { BillStatus } from "@/payment/enum";

import { VendorCreditAllocationKind, VendorCreditStatus } from "./enum";

const pg = new PGlite();
mock.module("next-vibe/database", () => ({ db: drizzle(pg) }));

const companyId = crypto.randomUUID();
const otherCompanyId = crypto.randomUUID();
const accountantId = crypto.randomUUID();
const memberId = crypto.randomUUID();
const viewerId = crypto.randomUUID();
const outsiderId = crypto.randomUUID();
const expenseId = crypto.randomUUID();
const rebateId = crypto.randomUUID();
const payableId = crypto.randomUUID();
const vatInId = crypto.randomUUID();
const vatOutId = crypto.randomUUID();
const bankId = crypto.randomUUID();
const otherExpenseId = crypto.randomUUID();
const logger = createEndpointLogger(false, defaultLocale);
const issueDate = new Date("2026-11-15T00:00:00Z");
const SUPPLIER = "Office Supplies Ltd";

beforeAll(async () => {
  // The only open period is 2026, and refunds and reversals are booked today.
  setSystemTime(new Date("2026-11-30T12:00:00Z"));
  await pg.exec(`
    CREATE TABLE company_tax_regimes (company_id uuid NOT NULL, effective_from date NOT NULL, regime text NOT NULL, recorded_by uuid, recorded_at timestamp DEFAULT now(), PRIMARY KEY (company_id, effective_from));
    CREATE TABLE companies (id uuid PRIMARY KEY, currency text, country text, name text, fiscal_year_start int NOT NULL DEFAULT 1, is_active boolean NOT NULL DEFAULT true);
    CREATE TABLE company_members (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), company_id uuid, user_id uuid,
      role text, is_active boolean, invited_by_user_id uuid, joined_at timestamp,
      created_at timestamp, updated_at timestamp
    );
    CREATE TABLE payment_bills (
      id uuid PRIMARY KEY, company_id uuid, supplier_name text,
      supplier_vat_number text, vendor_id uuid, purchase_order_id uuid,
      bill_number text, bill_date timestamp, due_date timestamp, currency text,
      status text, subtotal numeric(12,4), tax_amount numeric(12,4),
      total numeric(12,4), notes text, journal_entry_id uuid, paid_at timestamp,
      metadata jsonb, created_at timestamp DEFAULT now(), updated_at timestamp DEFAULT now()
    );
    CREATE TABLE payment_bill_lines (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), bill_id uuid, description text,
      product_id uuid, purchase_order_line_id uuid, expense_account_id uuid, dimension_id uuid,
      quantity numeric(12,4), unit_price numeric(12,4), tax_rate numeric(12,4),
      tax_amount numeric(12,4), line_total numeric(12,4), sort_order int DEFAULT 0,
      created_at timestamp DEFAULT now(), updated_at timestamp DEFAULT now()
    );
    CREATE TABLE account_nodes (
      id uuid PRIMARY KEY, company_id uuid, type text, subtype text, code text, name text,
      is_active boolean DEFAULT true, is_postable boolean DEFAULT true
    );
    ${CHART_TEST_DDL}
    ${looseTable(accountingPeriods)}
    ${FOLLOWED_RUN_TEST_DDL}
    CREATE TABLE journal_entries (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), company_id uuid, period_id uuid,
      entry_number text, date timestamp, description text, memo text, status text,
      reversal_of_id uuid, reversed_by_id uuid, posted_at timestamp, posted_by_user_id uuid,
      source_type text, source_id uuid, created_at timestamp DEFAULT now(), updated_at timestamp DEFAULT now()
    );
    CREATE TABLE journal_entry_lines (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), journal_entry_id uuid REFERENCES journal_entries(id),
      account_id uuid REFERENCES account_nodes(id), type text, amount numeric(14,4),
      currency text, functional_amount numeric(14,4), functional_currency text,
      exchange_rate numeric(16,8), description text, sort_order int, created_at timestamp DEFAULT now()
    );
    CREATE TABLE journal_line_dimensions (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), company_id uuid NOT NULL,
      journal_entry_line_id uuid NOT NULL REFERENCES journal_entry_lines(id) ON DELETE CASCADE,
      dimension_id uuid NOT NULL,
      amount numeric(14, 4) NOT NULL CHECK (amount > 0),
      percentage numeric(7, 4) NOT NULL CHECK (percentage > 0 AND percentage <= 100),
      assigned_by text NOT NULL DEFAULT 'MANUAL', assigned_by_user_id uuid,
      created_at timestamp NOT NULL DEFAULT now(),
      UNIQUE (journal_entry_line_id, dimension_id)
    );
    CREATE TABLE exchange_rates (
      company_id uuid,
      base_currency text NOT NULL, quote_currency text NOT NULL, rate numeric(16,8) NOT NULL,
      rate_date date NOT NULL, source text NOT NULL DEFAULT 'ECB'
    );

    INSERT INTO companies (id, currency, country, name) VALUES
      ('${companyId}', 'EUR', 'DE', 'Alpine GmbH'), ('${otherCompanyId}', 'EUR', 'DE', 'Other GmbH');
    INSERT INTO company_members (company_id, user_id, role, is_active) VALUES
      ('${companyId}', '${accountantId}', '${CompanyMemberRole.ACCOUNTANT}', true),
      ('${companyId}', '${memberId}', '${CompanyMemberRole.MEMBER}', true),
      ('${companyId}', '${viewerId}', '${CompanyMemberRole.VIEWER}', true),
      ('${otherCompanyId}', '${outsiderId}', '${CompanyMemberRole.OWNER}', true);
    INSERT INTO account_nodes (id, company_id, type, subtype, code, name) VALUES
      ('${expenseId}', '${companyId}', '${AccountType.EXPENSE}', '${AccountSubtype.OPEX}', '4930', 'Office supplies'),
      ('${rebateId}', '${companyId}', '${AccountType.EXPENSE}', '${AccountSubtype.OPEX}', '4940', 'Rebates received'),
      ('${payableId}', '${companyId}', '${AccountType.LIABILITY}', '${AccountSubtype.ACCOUNTS_PAYABLE}', '1600', 'Payables'),
      ('${vatInId}', '${companyId}', '${AccountType.ASSET}', '${AccountSubtype.VAT_RECEIVABLE}', '1576', 'Input VAT'),
      ('${vatOutId}', '${companyId}', '${AccountType.LIABILITY}', '${AccountSubtype.VAT_PAYABLE}', '1776', 'Output VAT'),
      ('${bankId}', '${companyId}', '${AccountType.ASSET}', '${AccountSubtype.BANK}', '1200', 'Bank'),
      ('${otherExpenseId}', '${otherCompanyId}', '${AccountType.EXPENSE}', '${AccountSubtype.OPEX}', '4930', 'Other');
    INSERT INTO accounting_periods (company_id, start_date, end_date, status)
      VALUES ('${companyId}', '2026-01-01', '2026-12-31', '${PeriodStatus.OPEN}');
  `);
  await pg.exec(BANK_SPLIT_LEDGER_TEST_DDL);
});
afterAll(() => {
  setSystemTime();
  return pg.close();
});

interface BillOptions {
  quantity?: number;
  unitPrice?: number;
  taxRate?: number;
  supplier?: string;
  currency?: string;
  reverseCharge?: boolean;
  secondExpense?: number;
}

/**
 * Approved bill with one line and its AP_BILL entry:
 * Dr expense net / Dr input VAT / Cr payables gross (plus the reverse
 * charge Dr cost / Cr output VAT when asked).
 */
async function insertApprovedBill(
  options: BillOptions = {},
): Promise<{ billId: string; lineId: string }> {
  const quantity = options.quantity ?? 2;
  const unitPrice = options.unitPrice ?? 50;
  const taxRate = options.taxRate ?? 0.19;
  const currency = options.currency ?? "EUR";
  const net = quantity * unitPrice;
  const secondExpense = options.secondExpense ?? 0;
  const firstTax = Math.round(net * taxRate * 100) / 100;
  const secondTax = Math.round(secondExpense * taxRate * 100) / 100;
  const tax = firstTax + secondTax;
  const gross = net + secondExpense + tax;
  const billId = crypto.randomUUID();
  const lineId = crypto.randomUUID();
  const entryId = crypto.randomUUID();
  const rc = options.reverseCharge
    ? {
        base: net,
        amount: net * 0.19,
        ratePercent: 19,
        eurBase: net,
        eurAmount: net * 0.19,
        scope: "eu",
        taxDate: "2026-11-01",
      }
    : null;
  await pg.query(
    `INSERT INTO journal_entries (id, company_id, status, source_type, source_id, date, entry_number)
     VALUES ($1, $2, $3, $4, $5, '2026-11-01', $6)`,
    [
      entryId,
      companyId,
      JournalEntryStatus.POSTED,
      JournalSourceType.AP_BILL,
      billId,
      `BILL-${billId.slice(0, 6)}`,
    ],
  );
  const lines: [string, string, number, string | null][] = [
    [expenseId, LineType.DEBIT, net, "Office chair"],
  ];
  if (secondExpense > 0) {
    lines.push([rebateId, LineType.DEBIT, secondExpense, "Delivery"]);
  }
  if (tax > 0) {
    lines.push([vatInId, LineType.DEBIT, tax, "VAT receivable"]);
  }
  if (rc) {
    lines.push(
      [expenseId, LineType.DEBIT, rc.eurAmount, "Reverse charge cost"],
      [vatOutId, LineType.CREDIT, rc.eurAmount, "Reverse charge"],
    );
  }
  lines.push([payableId, LineType.CREDIT, gross, SUPPLIER]);
  for (const [index, [account, type, amount, description]] of lines.entries()) {
    await pg.query(
      `INSERT INTO journal_entry_lines (journal_entry_id, account_id, type, amount, currency, functional_amount, functional_currency, exchange_rate, description, sort_order)
       VALUES ($1, $2, $3, $4, $5, $4, 'EUR', 1, $6, $7)`,
      [entryId, account, type, amount, currency, description, index],
    );
  }
  await pg.query(
    `INSERT INTO payment_bills (id, company_id, supplier_name, bill_number, bill_date, currency, status, subtotal, tax_amount, total, journal_entry_id, metadata)
     VALUES ($1, $2, $3, $4, '2026-11-01', $5, $6, $7, $8, $9, $10, $11)`,
    [
      billId,
      companyId,
      options.supplier ?? SUPPLIER,
      `INV-${billId.slice(0, 6)}`,
      currency,
      BillStatus.APPROVED,
      net + secondExpense,
      tax,
      gross,
      entryId,
      JSON.stringify({ inputVatDeductible: true, reverseCharge: rc }),
    ],
  );
  await pg.query(
    `INSERT INTO payment_bill_lines (id, bill_id, description, quantity, unit_price, tax_rate, tax_amount, line_total)
     VALUES ($1, $2, 'Office chair', $3, $4, $5, $6, $7)`,
    [lineId, billId, quantity, unitPrice, taxRate, firstTax, net + firstTax],
  );
  if (secondExpense > 0) {
    await pg.query(
      `INSERT INTO payment_bill_lines (bill_id, description, expense_account_id, quantity, unit_price, tax_rate, tax_amount, line_total, sort_order)
       VALUES ($1, 'Delivery', $2, 1, $3, $4, $5, $6, 1)`,
      [billId, rebateId, secondExpense, taxRate, secondTax, secondExpense + secondTax],
    );
  }
  return { billId, lineId };
}

/** Net debit (+) or credit (-) on an account from entries of a source. */
async function entryLines(
  sourceId: string,
  sourceType: string,
): Promise<{ account: string; type: string; amount: string }[]> {
  const { rows } = await pg.query<{
    account: string;
    type: string;
    amount: string;
  }>(
    `SELECT l.account_id AS account, l.type, l.amount::numeric(14,2)::text AS amount
       FROM journal_entry_lines l JOIN journal_entries e ON e.id = l.journal_entry_id
      WHERE e.source_id = $1 AND e.source_type = $2 AND e.reversal_of_id IS NULL
      ORDER BY l.sort_order`,
    [sourceId, sourceType],
  );
  return rows;
}

async function billState(
  billId: string,
): Promise<{ status: string; open: number; paidAt: Date | null }> {
  const { billOpenUnits } = await import("./shared");
  const { db } = await import("next-vibe/database");
  const { paymentBills } = await import("@/payment/db");
  const { eq } = await import("drizzle-orm");
  const [bill] = await db
    .select()
    .from(paymentBills)
    .where(eq(paymentBills.id, billId));
  if (!bill) {
    return { status: "missing", open: 0, paidAt: null };
  }
  return {
    status: bill.status,
    open: (await billOpenUnits(db, bill)) / 10_000,
    paidAt: bill.paidAt,
  };
}

/** EUR payables only: the aging report runs per currency. */
async function payableBalance(): Promise<number> {
  const { rows } = await pg.query<{ balance: string }>(
    `SELECT coalesce(sum(CASE WHEN l.type = '${LineType.CREDIT}' THEN l.amount ELSE -l.amount END), 0)::numeric(14,2)::text AS balance
       FROM journal_entry_lines l JOIN journal_entries e ON e.id = l.journal_entry_id
      WHERE e.company_id = $1 AND l.account_id = $2 AND l.currency = 'EUR'`,
    [companyId, payableId],
  );
  return Number(rows[0]?.balance ?? 0);
}

async function create(
  data: Partial<
    Parameters<
      (typeof import("./create/repository"))["VendorCreditCreateRepository"]["create"]
    >[1]
  >,
  userId = accountantId,
): ReturnType<
  (typeof import("./create/repository"))["VendorCreditCreateRepository"]["create"]
> {
  const { VendorCreditCreateRepository } = await import("./create/repository");
  return VendorCreditCreateRepository.create(
    userId,
    {
      companyId,
      creditNoteNumber: `CN-${crypto.randomUUID().slice(0, 6)}`,
      issueDate,
      lines: [],
      ...data,
    },
    logger,
  );
}

async function post(
  creditNoteId: string,
  userId = accountantId,
): ReturnType<
  (typeof import("./[creditNoteId]/post/repository"))["VendorCreditPostRepository"]["run"]
> {
  const { VendorCreditPostRepository } = await import(
    "./[creditNoteId]/post/repository"
  );
  return VendorCreditPostRepository.run(creditNoteId, userId, logger);
}

async function allocate(
  creditNoteId: string,
  billId: string,
  amount: number,
): ReturnType<
  (typeof import("./[creditNoteId]/allocate/repository"))["VendorCreditAllocateRepository"]["run"]
> {
  const { VendorCreditAllocateRepository } = await import(
    "./[creditNoteId]/allocate/repository"
  );
  return VendorCreditAllocateRepository.run(
    creditNoteId,
    accountantId,
    { billId, amount },
    logger,
  );
}

async function noteId(
  result: Awaited<ReturnType<typeof create>>,
): Promise<string> {
  expect(result.success).toBe(true);
  return result.success ? result.data.note.id : "";
}

describe("supplier credit notes", () => {
  let firstBill = "";
  let firstLine = "";
  let rebateNote = "";
  let rebateBill = "";

  it("credits 1 of 2 units: Dr payables 59.50 / Cr expense 50 / Cr input VAT 9.50, set against the bill", async () => {
    ({ billId: firstBill, lineId: firstLine } = await insertApprovedBill());
    const created = await create({
      originalBillId: firstBill,
      lines: [{ originalBillLineId: firstLine, quantity: 1 }],
      reason: "1 chair returned",
    });
    expect(created).toMatchObject({
      success: true,
      data: {
        note: {
          status: VendorCreditStatus.DRAFT,
          subtotal: 50,
          taxAmount: 9.5,
          total: 59.5,
        },
      },
    });
    const id = await noteId(created);

    const posted = await post(id);
    expect(posted).toMatchObject({
      success: true,
      data: {
        note: { status: VendorCreditStatus.POSTED, remaining: 0 },
        allocatedToBill: 59.5,
      },
    });
    expect(await entryLines(id, JournalSourceType.AP_CREDIT_NOTE)).toEqual([
      { account: payableId, type: LineType.DEBIT, amount: "59.50" },
      { account: expenseId, type: LineType.CREDIT, amount: "50.00" },
      { account: vatInId, type: LineType.CREDIT, amount: "9.50" },
    ]);
    expect(await billState(firstBill)).toMatchObject({
      status: BillStatus.APPROVED,
      open: 59.5,
    });

    const { VendorCreditGetRepository } = await import(
      "./[creditNoteId]/get/repository"
    );
    expect(
      await VendorCreditGetRepository.get(id, viewerId, logger),
    ).toMatchObject({
      success: true,
      data: {
        status: VendorCreditStatus.POSTED,
        allocated: 59.5,
        remaining: 0,
        canWrite: false,
        allocations: [
          { kind: VendorCreditAllocationKind.BILL, billId: firstBill, amount: 59.5 },
        ],
      },
    });
  });

  it("keeps the credit for later while the bank pays the whole bill", async () => {
    const { billId, lineId } = await insertApprovedBill();
    const { open } = await billState(billId);
    const runId = await insertPayingRun(
      pg,
      { companyId, billId, amount: open },
      "EXPORTED",
    );
    const id = await noteId(
      await create({
        originalBillId: billId,
        lines: [{ originalBillLineId: lineId, quantity: 1 }],
      }),
    );
    expect(await post(id)).toMatchObject({
      success: true,
      data: { allocatedToBill: 0, note: { remaining: 59.5 } },
    });
    expect(await billState(billId)).toMatchObject({ open });
    // Once the run is out of the way, the credit can be used on the bill.
    await setRunStatus(pg, runId, "CANCELLED");
    expect(await allocate(id, billId, 59.5)).toMatchObject({ success: true });
  });

  it.each([
    ["DRAFT", "DRAFT"],
    ["APPROVED", "PENDING_APPROVAL"],
  ] as const)(
    "sets the credit against a bill in a %s run, which then pays the rest",
    async (before, after) => {
      const { billId, lineId } = await insertApprovedBill();
      const { open } = await billState(billId);
      const runId = await insertPayingRun(
        pg,
        { companyId, billId, amount: open },
        before,
      );
      const half = await noteId(
        await create({
          originalBillId: billId,
          lines: [{ originalBillLineId: lineId, quantity: 1 }],
        }),
      );
      // A draft credit note moves nothing yet.
      expect(await readPayingRun(pg, runId)).toEqual({
        status: before,
        sum: open,
        line: open,
      });
      expect(await post(half)).toMatchObject({
        success: true,
        data: { allocatedToBill: 59.5 },
      });
      expect(await readPayingRun(pg, runId)).toEqual({
        status: after,
        sum: open - 59.5,
        line: open - 59.5,
      });

      // The rest is credited too: no money is left for the run to move.
      const rest = await noteId(
        await create({
          originalBillId: billId,
          lines: [{ originalBillLineId: lineId, quantity: 1 }],
        }),
      );
      expect(await post(rest)).toMatchObject({ success: true });
      expect(await readPayingRun(pg, runId)).toMatchObject({
        status: "CANCELLED",
      });
    },
  );

  it("refuses to credit more than is left on the bill line", async () => {
    expect(
      await create({
        originalBillId: firstBill,
        lines: [{ originalBillLineId: firstLine, quantity: 2 }],
      }),
    ).toMatchObject({ success: false, errorType: ErrorResponseTypes.VALIDATION_ERROR });
    // No lines = everything still open: exactly the second chair.
    const rest = await create({ originalBillId: firstBill });
    expect(rest).toMatchObject({
      success: true,
      data: { note: { total: 59.5 } },
    });
    const { VendorCreditVoidRepository } = await import(
      "./[creditNoteId]/void/repository"
    );
    expect(
      await VendorCreditVoidRepository.run(await noteId(rest), accountantId, logger),
    ).toMatchObject({
      success: true,
      data: { note: { status: VendorCreditStatus.VOIDED } },
    });
  });

  it("books a price reduction on the bill's own expense account and stops at the bill total", async () => {
    const { billId } = await insertApprovedBill();
    const reduce = (unitPrice: number) =>
      create({
        originalBillId: billId,
        lines: [
          { description: "Price correction", quantity: 1, unitPrice, taxRate: 0.19 },
        ],
      });
    const first = await reduce(10);
    expect(first).toMatchObject({ success: true, data: { note: { total: 11.9 } } });
    const id = await noteId(first);
    expect(await post(id)).toMatchObject({ success: true });
    expect(await entryLines(id, JournalSourceType.AP_CREDIT_NOTE)).toEqual([
      { account: payableId, type: LineType.DEBIT, amount: "11.90" },
      { account: expenseId, type: LineType.CREDIT, amount: "10.00" },
      { account: vatInId, type: LineType.CREDIT, amount: "1.90" },
    ]);
    expect(await reduce(95)).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.VALIDATION_ERROR,
    });
  });

  it("counts a credit on a paid bill once, before and after the refund", async () => {
    const { billId, lineId } = await insertApprovedBill();
    const paymentEntry = crypto.randomUUID();
    await pg.query(
      `INSERT INTO journal_entries (id, company_id, status, source_type, source_id, date, entry_number)
       VALUES ($1, $2, $3, $4, $5, '2026-11-02', 'COST-REFUND-TEST')`,
      [paymentEntry, companyId, JournalEntryStatus.POSTED, JournalSourceType.AP_PAYMENT, billId],
    );
    await pg.query(
      `INSERT INTO journal_entry_lines (journal_entry_id, account_id, type, amount, currency)
       VALUES ($1, $2, $3, 119, 'EUR'), ($1, $4, $5, 119, 'EUR')`,
      [paymentEntry, payableId, LineType.DEBIT, bankId, LineType.CREDIT],
    );
    await pg.query("UPDATE payment_bills SET status = $1 WHERE id = $2", [
      BillStatus.PAID,
      billId,
    ]);
    const creditNoteId = await noteId(await create({
      originalBillId: billId,
      lines: [{ originalBillLineId: lineId, quantity: 1 }],
    }));
    expect(await post(creditNoteId)).toMatchObject({
      success: true,
      data: { allocatedToBill: 0, note: { remaining: 59.5 } },
    });

    const {
      billActualCost,
      billCreditAmounts,
      readBillCreditNotes,
      readBillWriteOffUnits,
    } = await import("../bill/shared/credit-cost");
    const reference = { id: billId, currency: "EUR" };
    const amounts = async (): Promise<ReturnType<typeof billCreditAmounts>> =>
      billCreditAmounts(reference, await readBillCreditNotes([billId, firstBill]));
    const { readBillCreditHeadroom } = await import("./shared");
    const { db } = await import("next-vibe/database");
    expect(await readBillCreditHeadroom(db, companyId, billId)).toBe(595_000);
    const { VendorCreditGetRepository } = await import("./[creditNoteId]/get/repository");
    const detail = () => VendorCreditGetRepository.get(creditNoteId, accountantId, logger);
    expect(await detail()).toMatchObject({
      success: true,
      data: { originalBillCost: 59.5, remaining: 59.5 },
    });
    expect(await readBillCreditNotes([billId])).toContainEqual(
      expect.objectContaining({ id: creditNoteId, originalBillId: billId, remaining: 59.5 }),
    );
    const before = await amounts();
    expect(before).toEqual({ costCreditUnits: 595_000, refundedUnits: 0 });

    const { VendorCreditRefundRepository } = await import("./[creditNoteId]/refund/repository");
    const refund = await VendorCreditRefundRepository.run(
      creditNoteId,
      accountantId,
      { accountNodeId: bankId, refundDate: issueDate, reference: "Proof transfer" },
      logger,
    );
    expect(refund).toMatchObject({ success: true, data: { note: { remaining: 0 } } });
    expect(await readBillCreditHeadroom(db, companyId, billId)).toBe(595_000);
    expect(await detail()).toMatchObject({
      success: true,
      data: { originalBillCost: 59.5, remaining: 0 },
    });
    const refundEntry = await pg.query<{ description: string }>(
      "SELECT description FROM journal_entries WHERE source_type = $1 AND source_id = $2",
      [JournalSourceType.AP_CREDIT_REFUND, creditNoteId],
    );
    expect(refundEntry.rows[0]?.description).toEndWith(" · Proof transfer");
    expect(await readBillCreditNotes([billId])).toContainEqual(
      expect.objectContaining({ id: creditNoteId, remaining: 0 }),
    );
    const after = await amounts();
    expect(after).toEqual({ costCreditUnits: 595_000, refundedUnits: 595_000 });
    const writeOffs = await readBillWriteOffUnits([billId, firstBill]);
    expect(billActualCost(1_190_000, after.costCreditUnits, writeOffs.get(billId) ?? 0)).toBe(59.5);
  });

  it("uses a free rebate on another bill, which is paid once nothing is open", async () => {
    ({ billId: rebateBill } = await insertApprovedBill({
      quantity: 1,
      unitPrice: 10,
      taxRate: 0,
    }));
    const otherSupplier = (
      await insertApprovedBill({ supplier: "Another Vendor Ltd" })
    ).billId;
    const dollarBill = (await insertApprovedBill({ currency: "USD" })).billId;

    const rebate = {
      supplierName: SUPPLIER,
      accountId: rebateId,
      lines: [{ description: "Volume rebate Q4", quantity: 1, unitPrice: 20 }],
    };
    // Credit notes post to the ledger like bills: a plain MEMBER may not.
    expect(await create(rebate, memberId)).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.FORBIDDEN,
    });
    rebateNote = await noteId(await create(rebate));
    expect(await post(rebateNote, memberId)).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.FORBIDDEN,
    });
    expect(await post(rebateNote)).toMatchObject({
      success: true,
      data: { allocatedToBill: 0, note: { remaining: 20 } },
    });
    expect(await entryLines(rebateNote, JournalSourceType.AP_CREDIT_NOTE)).toEqual([
      { account: payableId, type: LineType.DEBIT, amount: "20.00" },
      { account: rebateId, type: LineType.CREDIT, amount: "20.00" },
    ]);

    expect(await allocate(rebateNote, otherSupplier, 5)).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.VALIDATION_ERROR,
    });
    expect(await allocate(rebateNote, dollarBill, 5)).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.VALIDATION_ERROR,
    });
    expect(await allocate(rebateNote, rebateBill, 15)).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.VALIDATION_ERROR,
    });

    // A credit lowers an open run, but not a file the bank already has.
    const runId = await insertPayingRun(
      pg,
      { companyId, billId: rebateBill, amount: 10 },
      "EXPORTED",
      "PAY-CREDIT",
    );
    expect(await allocate(rebateNote, rebateBill, 10)).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.CONFLICT,
      message: expect.stringContaining("PAY-CREDIT"),
    });
    await setRunStatus(pg, runId, "APPROVED");
    expect(await allocate(rebateNote, rebateBill, 10)).toMatchObject({
      success: true,
      data: {
        billStatus: BillStatus.PAID,
        billOpenAmount: 0,
        note: { remaining: 10 },
      },
    });
    expect(await billState(rebateBill)).toMatchObject({
      status: BillStatus.PAID,
      open: 0,
    });
    // Allocations move no money.
    expect(await entryLines(rebateNote, JournalSourceType.AP_PAYMENT)).toEqual([]);
  });

  it("books the refund of the remaining 10: Dr bank / Cr payables, note fully used", async () => {
    const { VendorCreditRefundRepository } = await import(
      "./[creditNoteId]/refund/repository"
    );
    expect(
      await VendorCreditRefundRepository.run(
        rebateNote,
        accountantId,
        { amount: 10.01 },
        logger,
      ),
    ).toMatchObject({ success: false });
    expect(
      await VendorCreditRefundRepository.run(
        rebateNote,
        accountantId,
        { accountNodeId: bankId },
        logger,
      ),
    ).toMatchObject({ success: true, data: { note: { remaining: 0 } } });
    expect(await entryLines(rebateNote, JournalSourceType.AP_CREDIT_REFUND)).toEqual([
      { account: bankId, type: LineType.DEBIT, amount: "10.00" },
      { account: payableId, type: LineType.CREDIT, amount: "10.00" },
    ]);
  });

  it("reverses allocations (bill reopens, refund reversed) and only then voids", async () => {
    const { VendorCreditVoidRepository } = await import(
      "./[creditNoteId]/void/repository"
    );
    const { VendorCreditAllocationReverseRepository } = await import(
      "./allocation/[allocationId]/reverse/repository"
    );
    expect(
      await VendorCreditVoidRepository.run(rebateNote, accountantId, logger),
    ).toMatchObject({ success: false, errorType: ErrorResponseTypes.CONFLICT });

    const { rows: allocations } = await pg.query<{ id: string; kind: string }>(
      "SELECT id, kind FROM vendor_credit_allocations WHERE credit_note_id = $1 ORDER BY kind",
      [rebateNote],
    );
    for (const allocation of allocations) {
      expect(
        await VendorCreditAllocationReverseRepository.run(
          allocation.id,
          accountantId,
          logger,
        ),
      ).toMatchObject({ success: true });
    }
    expect(await billState(rebateBill)).toMatchObject({
      status: BillStatus.APPROVED,
      open: 10,
      paidAt: null,
    });
    const refundAllocation = allocations.find(
      ({ kind }) => kind === VendorCreditAllocationKind.REFUND,
    );
    expect(
      await VendorCreditAllocationReverseRepository.run(
        refundAllocation?.id ?? "",
        accountantId,
        logger,
      ),
    ).toMatchObject({ success: false, errorType: ErrorResponseTypes.CONFLICT });

    expect(
      await VendorCreditVoidRepository.run(rebateNote, accountantId, logger),
    ).toMatchObject({
      success: true,
      data: { note: { status: VendorCreditStatus.VOIDED } },
    });
    const { rows: entries } = await pg.query<{ status: string; reversals: number }>(
      `SELECT e.status, (SELECT count(*)::int FROM journal_entries r WHERE r.reversal_of_id = e.id) AS reversals
         FROM journal_entries e WHERE e.source_id = $1 AND e.reversal_of_id IS NULL ORDER BY e.source_type`,
      [rebateNote],
    );
    expect(entries).toEqual([
      { status: JournalEntryStatus.REVERSED, reversals: 1 },
      { status: JournalEntryStatus.REVERSED, reversals: 1 },
    ]);
  });

  it("reverses both reverse-charge VAT sides of a credited reverse-charge bill", async () => {
    const { billId, lineId } = await insertApprovedBill({
      quantity: 1,
      unitPrice: 100,
      taxRate: 0,
      reverseCharge: true,
    });
    const id = await noteId(
      await create({
        originalBillId: billId,
        lines: [{ originalBillLineId: lineId, quantity: 0.5 }],
      }),
    );
    expect(await post(id)).toMatchObject({
      success: true,
      data: { allocatedToBill: 50 },
    });
    expect(await entryLines(id, JournalSourceType.AP_CREDIT_NOTE)).toEqual([
      { account: payableId, type: LineType.DEBIT, amount: "50.00" },
      { account: expenseId, type: LineType.CREDIT, amount: "50.00" },
      { account: vatOutId, type: LineType.DEBIT, amount: "9.50" },
      { account: expenseId, type: LineType.CREDIT, amount: "9.50" },
    ]);
    const { rows } = await pg.query<{ metadata: { reverseCharge: { amount: number; base: number } } }>(
      "SELECT metadata FROM vendor_credit_notes WHERE id = $1",
      [id],
    );
    expect(rows[0]?.metadata.reverseCharge).toMatchObject({ base: 50, amount: 9.5 });
  });

  it("ties payables aging to the payables account with unused credit as a negative row", async () => {
    const unused = await noteId(
      await create({
        supplierName: SUPPLIER,
        lines: [
          {
            description: "Price reduction",
            accountId: rebateId,
            quantity: 1,
            unitPrice: 30,
          },
        ],
      }),
    );
    expect(await post(unused)).toMatchObject({
      success: true,
      data: { note: { remaining: 30 } },
    });

    const { PayablesAgingRepository } = await import(
      "@/chart-of-accounts/reports/payables-aging/repository"
    );
    const aging = await PayablesAgingRepository.getPayablesAging(
      { companyId, currency: "EUR", agingDate: "2026-11-30" },
      logger,
      accountantId,
      defaultLocale,
    );
    expect(aging.success).toBe(true);
    if (!aging.success) {
      return;
    }
    // The negative row must also pass the endpoint's response schema, or the
    // whole report fails with an invalid-response error.
    const { default: payablesAgingDefinition } = await import(
      "@/chart-of-accounts/reports/payables-aging/definition"
    );
    expect(
      payablesAgingDefinition.GET.responseSchema.safeParse(aging.data).success,
    ).toBe(true);
    const supplier = aging.data.approved.suppliers.find(
      ({ supplier: name }) => name === SUPPLIER,
    );
    expect(supplier?.bills).toContainEqual(
      expect.objectContaining({ id: unused, amountCents: -3000 }),
    );
    const ledger = await payableBalance();
    expect(aging.data.approved.totals.total).toBe(Math.round(ledger * 100));

    // Same figure from documents: open bills minus unused credit.
    const { rows } = await pg.query<{ id: string }>(
      "SELECT id FROM payment_bills WHERE company_id = $1 AND status = $2 AND currency = 'EUR'",
      [companyId, BillStatus.APPROVED],
    );
    let opens = 0;
    for (const { id } of rows) {
      opens += (await billState(id)).open;
    }
    const { rows: remaining } = await pg.query<{ remaining: string }>(
      `SELECT coalesce(sum(n.total - coalesce((SELECT sum(a.amount) FROM vendor_credit_allocations a
          WHERE a.credit_note_id = n.id AND a.reversed_at IS NULL), 0)), 0)::text AS remaining
         FROM vendor_credit_notes n WHERE n.company_id = $1 AND n.status = $2 AND n.currency = 'EUR'`,
      [companyId, VendorCreditStatus.POSTED],
    );
    expect(Math.round((opens - Number(remaining[0]?.remaining)) * 100)).toBe(
      Math.round(ledger * 100),
    );
  });

  it("refuses other companies and viewers", async () => {
    const { billId, lineId } = await insertApprovedBill();
    expect(
      await create(
        { originalBillId: billId, lines: [{ originalBillLineId: lineId, quantity: 1 }] },
        viewerId,
      ),
    ).toMatchObject({ success: false, errorType: ErrorResponseTypes.FORBIDDEN });
    expect(
      await create({ companyId: otherCompanyId, originalBillId: billId }, outsiderId),
    ).toMatchObject({ success: false });
    const id = await noteId(
      await create({
        originalBillId: billId,
        lines: [{ originalBillLineId: lineId, quantity: 1 }],
      }),
    );
    expect(await post(id, outsiderId)).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.FORBIDDEN,
    });
    expect(await post(id, viewerId)).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.FORBIDDEN,
    });
    const { VendorCreditGetRepository } = await import(
      "./[creditNoteId]/get/repository"
    );
    expect(
      await VendorCreditGetRepository.get(id, outsiderId, logger),
    ).toMatchObject({ success: false, errorType: ErrorResponseTypes.FORBIDDEN });
    // A free line may not credit another company's account.
    expect(
      await create({
        supplierName: SUPPLIER,
        lines: [
          { description: "x", accountId: otherExpenseId, quantity: 1, unitPrice: 5 },
        ],
      }),
    ).toMatchObject({ success: false, errorType: ErrorResponseTypes.VALIDATION_ERROR });
  });

  it("lists notes with remaining credit and the not-fully-used filter", async () => {
    const { VendorCreditListRepository } = await import("./list/repository");
    const open = await VendorCreditListRepository.list(
      accountantId,
      { companyId, openOnly: true, page: 1, pageSize: 50 },
      logger,
    );
    expect(open).toMatchObject({ success: true, data: { total: 1 } });
    expect(open.success && open.data.notes[0]?.remaining).toBe(30);
  });

  it("refuses to void a posted note whose period is closed", async () => {
    const { billId } = await insertApprovedBill({
      quantity: 1,
      unitPrice: 20,
      taxRate: 0,
    });
    const id = await noteId(await create({ originalBillId: billId }));
    expect(await post(id)).toMatchObject({ success: true });
    // Book the note into a day no open period covers (as after closing it).
    await pg.query(
      "UPDATE journal_entries SET date = '2025-12-15' WHERE source_id = $1",
      [id],
    );
    const { VendorCreditVoidRepository } = await import(
      "./[creditNoteId]/void/repository"
    );
    expect(
      await VendorCreditVoidRepository.run(id, accountantId, logger),
    ).toMatchObject({ success: false, errorType: ErrorResponseTypes.CONFLICT });
    const { rows } = await pg.query<{ status: string }>(
      "SELECT status FROM vendor_credit_notes WHERE id = $1",
      [id],
    );
    expect(rows[0]?.status).toBe(VendorCreditStatus.POSTED);
    await pg.query(
      "UPDATE journal_entries SET date = $2 WHERE source_id = $1",
      [id, issueDate],
    );
  });

  it("settles the FX difference when foreign credit meets a bill booked at another rate", async () => {
    const fxIncomeId = crypto.randomUUID();
    const fxExpenseId = crypto.randomUUID();
    await pg.query(
      `INSERT INTO account_nodes (id, company_id, type, subtype, code, name) VALUES
         ($1, $3, '${AccountType.REVENUE}', '${AccountSubtype.FINANCIAL_INCOME}', '2660', 'FX gains'),
         ($2, $3, '${AccountType.EXPENSE}', '${AccountSubtype.FINANCIAL_EXPENSE}', '2150', 'FX losses')`,
      [fxIncomeId, fxExpenseId, companyId],
    );
    await pg.query(
      `INSERT INTO exchange_rates (company_id, base_currency, quote_currency, rate, rate_date, source)
       VALUES ($1, 'USD', 'EUR', 0.9, $2, 'MANUAL')`,
      [companyId, issueDate.toISOString().slice(0, 10)],
    );
    // USD 100 bill booked at 1.00 (100 EUR); USD 100 rebate at 0.90 (90 EUR).
    const { billId } = await insertApprovedBill({
      currency: "USD",
      quantity: 1,
      unitPrice: 100,
      taxRate: 0,
    });
    const id = await noteId(
      await create({
        supplierName: SUPPLIER,
        currency: "USD",
        accountId: rebateId,
        lines: [{ description: "USD rebate", quantity: 1, unitPrice: 100 }],
      }),
    );
    expect(await post(id)).toMatchObject({ success: true });

    const functionalPayable = async (): Promise<string> => {
      const { rows } = await pg.query<{ balance: string }>(
        `SELECT coalesce(sum(CASE WHEN l.type = '${LineType.CREDIT}' THEN l.functional_amount ELSE -l.functional_amount END), 0)::numeric(14,2)::text AS balance
           FROM journal_entry_lines l JOIN journal_entries e ON e.id = l.journal_entry_id
          WHERE l.account_id = $1
            AND (e.source_id IN ($2, $3)
              OR e.reversal_of_id IN (SELECT id FROM journal_entries WHERE source_id IN ($2, $3)))`,
        [payableId, billId, id],
      );
      return rows[0]?.balance ?? "";
    };
    const fxBalance = async (account: string): Promise<string> => {
      const { rows } = await pg.query<{ balance: string }>(
        `SELECT coalesce(sum(CASE WHEN l.type = '${LineType.CREDIT}' THEN l.functional_amount ELSE -l.functional_amount END), 0)::numeric(14,2)::text AS balance
           FROM journal_entry_lines l WHERE l.account_id = $1`,
        [account],
      );
      return rows[0]?.balance ?? "";
    };
    expect(await functionalPayable()).toBe("10.00");

    expect(await allocate(id, billId, 100)).toMatchObject({
      success: true,
      data: { billStatus: BillStatus.PAID, billOpenAmount: 0 },
    });
    // The foreign amount is matched and the functional payable is cleared.
    expect(await functionalPayable()).toBe("0.00");
    expect(await fxBalance(fxIncomeId)).toBe("10.00");
    const { rows: allocations } = await pg.query<{
      id: string;
      journal_entry_id: string | null;
    }>(
      "SELECT id, journal_entry_id FROM vendor_credit_allocations WHERE credit_note_id = $1",
      [id],
    );
    const [allocation] = allocations;
    expect(allocation?.journal_entry_id).toBeString();

    const { VendorCreditAllocationReverseRepository } = await import(
      "./allocation/[allocationId]/reverse/repository"
    );
    expect(
      await VendorCreditAllocationReverseRepository.run(
        allocation?.id ?? "",
        accountantId,
        logger,
      ),
    ).toMatchObject({ success: true });
    expect(await functionalPayable()).toBe("10.00");
    expect(await fxBalance(fxIncomeId)).toBe("0.00");
    expect(await billState(billId)).toMatchObject({
      status: BillStatus.APPROVED,
      open: 100,
    });
  });

  it("credits a 3 x 1.20 line unit by unit and the last unit takes the VAT cent left (M10)", async () => {
    const { billId, lineId } = await insertApprovedBill({
      quantity: 3,
      unitPrice: 1.2,
    });
    for (const expected of [0.23, 0.23, 0.22]) {
      const created = await create({
        originalBillId: billId,
        lines: [{ originalBillLineId: lineId, quantity: 1 }],
      });
      expect(created.success).toBe(true);
      const id = await noteId(created);
      const { rows } = await pg.query<{ tax: number; total: number }>(
        "SELECT tax_amount::float8 AS tax, line_total::float8 AS total FROM vendor_credit_note_lines WHERE credit_note_id = $1",
        [id],
      );
      expect(rows[0]?.tax).toBe(expected);
    }
    const { rows } = await pg.query<{ tax: number; total: number }>(
      `SELECT sum(l.tax_amount)::float8 AS tax, sum(l.line_total)::float8 AS total
         FROM vendor_credit_note_lines l WHERE l.original_bill_line_id = $1`,
      [lineId],
    );
    expect(rows[0]).toEqual({ tax: 0.68, total: 4.28 });
  });

  it("reverses exactly the bill's reverse-charge VAT over three partial credits (M10)", async () => {
    const { billId, lineId } = await insertApprovedBill({
      quantity: 1,
      unitPrice: 100,
      taxRate: 0,
      reverseCharge: true,
    });
    for (const quantity of [0.3333, 0.3333, 0.3334]) {
      const id = await noteId(
        await create({
          originalBillId: billId,
          lines: [{ originalBillLineId: lineId, quantity }],
        }),
      );
      expect((await post(id)).success).toBe(true);
    }
    const { rows } = await pg.query<{ reversed: number }>(
      `SELECT sum(l.amount)::float8 AS reversed
         FROM journal_entry_lines l JOIN journal_entries e ON e.id = l.journal_entry_id
         JOIN vendor_credit_notes n ON n.id = e.source_id
        WHERE n.original_bill_id = $1 AND e.source_type = $2
          AND l.account_id = $3 AND l.type = $4`,
      [billId, JournalSourceType.AP_CREDIT_NOTE, vatOutId, LineType.DEBIT],
    );
    expect(rows[0]?.reversed).toBe(19);
  });

  it("tags the credit with the bill line's dimension and the void untags it again (M10)", async () => {
    const projectA = crypto.randomUUID();
    const { billId, lineId } = await insertApprovedBill();
    await pg.query(
      "UPDATE payment_bill_lines SET dimension_id = $1 WHERE id = $2",
      [projectA, lineId],
    );
    const id = await noteId(
      await create({
        originalBillId: billId,
        lines: [{ originalBillLineId: lineId, quantity: 1 }],
      }),
    );
    expect((await post(id)).success).toBe(true);
    const tagged = async (): Promise<
      { type: string; account: string; amount: number }[]
    > =>
      (
        await pg.query<{ type: string; account: string; amount: number }>(
          `SELECT l.type, l.account_id AS account, d.amount::float8 AS amount
             FROM journal_line_dimensions d
             JOIN journal_entry_lines l ON l.id = d.journal_entry_line_id
             JOIN journal_entries e ON e.id = l.journal_entry_id
            WHERE d.dimension_id = $2
              AND (e.source_id = $1 OR e.reversal_of_id IN (
                SELECT o.id FROM journal_entries o WHERE o.source_id = $1))
            ORDER BY e.reversal_of_id NULLS FIRST`,
          [id, projectA],
        )
      ).rows;
    // Project A's office chair cost goes down by the 50.00 credited.
    expect(await tagged()).toEqual([
      { type: LineType.CREDIT, account: expenseId, amount: 50 },
    ]);
    const { VendorCreditAllocationReverseRepository } = await import(
      "./allocation/[allocationId]/reverse/repository"
    );
    const { rows: allocations } = await pg.query<{ id: string }>(
      "SELECT id FROM vendor_credit_allocations WHERE credit_note_id = $1",
      [id],
    );
    for (const allocation of allocations) {
      expect(
        (
          await VendorCreditAllocationReverseRepository.run(
            allocation.id,
            accountantId,
            logger,
          )
        ).success,
      ).toBe(true);
    }
    const { VendorCreditVoidRepository } = await import(
      "./[creditNoteId]/void/repository"
    );
    expect(
      (await VendorCreditVoidRepository.run(id, accountantId, logger)).success,
    ).toBe(true);
    // The reversal carries the tag, so project A nets to zero.
    expect(await tagged()).toEqual([
      { type: LineType.CREDIT, account: expenseId, amount: 50 },
      { type: LineType.DEBIT, account: expenseId, amount: 50 },
    ]);
  });

  it("spreads an amount credit across the original cost accounts and preserves VAT", async () => {
    const { billId } = await insertApprovedBill({ secondExpense: 60 });
    const id = await noteId(
      await create({
        originalBillId: billId,
        lines: [
          { description: "Price reduction", quantity: 1, unitPrice: 10.01, taxRate: 0.19 },
        ],
      }),
    );
    expect(await post(id)).toMatchObject({
      success: true,
      data: { allocatedToBill: 11.91 },
    });
    expect(await entryLines(id, JournalSourceType.AP_CREDIT_NOTE)).toEqual([
      { account: payableId, type: LineType.DEBIT, amount: "11.91" },
      { account: expenseId, type: LineType.CREDIT, amount: "6.26" },
      { account: rebateId, type: LineType.CREDIT, amount: "3.75" },
      { account: vatInId, type: LineType.CREDIT, amount: "1.90" },
    ]);
  });

  it("keeps every entry balanced", async () => {
    const { rows } = await pg.query<{ unbalanced: number }>(
      `SELECT count(*)::int AS unbalanced FROM (
         SELECT e.id FROM journal_entries e JOIN journal_entry_lines l ON l.journal_entry_id = e.id
          WHERE e.company_id = $1
          GROUP BY e.id
         HAVING sum(CASE WHEN l.type = '${LineType.DEBIT}' THEN l.functional_amount ELSE -l.functional_amount END) <> 0
       ) x`,
      [companyId],
    );
    expect(rows[0]?.unbalanced).toBe(0);
  });
});

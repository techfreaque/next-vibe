/**
 * The early-payment discount of a supplier bill (own PostgreSQL database,
 * test-db.sh): however the bill is paid in time, it is settled, the discount
 * is booked to the account of the country profile and its input VAT goes back
 * in the month of the payment. Too late or too little leaves the rest open.
 */

import "server-only";

import { and, eq, inArray, sql } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { createEndpointLogger } from "next-vibe/logger/server";
import {
  createTestUser,
  deleteTestUser,
  type TestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import {
  accountingPeriods,
  accountNodes,
  exchangeRates,
  journalEntries,
  journalEntryLines,
} from "@/chart-of-accounts/db";
import {
  AccountSubtype,
  AccountType,
  JournalSourceType,
  LineType,
  PeriodStatus,
} from "@/chart-of-accounts/enum";
import { companies, companyMembers } from "@/companies/db";
import { CompanyMemberRole, CompanyType } from "@/companies/enum";
import { contactPartners } from "@/contacts/db";
import {
  bankStatementLines,
  bankStatementLineSplits,
} from "@/finance/bank/db";
import { BankFollowupRepository } from "@/finance/bank/followup/repository";
import { BankSplitRepository } from "@/finance/bank/matching/split-repository";
import { BankReconciliationRepository } from "@/finance/bank/repository";
import { companyTaxRegimes } from "@/tax/regime/db";
import { CompanyTaxRegime } from "@/tax/regime/enum";
import { TaxReportDirection } from "@/tax/report/enum";
import { TaxReportRepository } from "@/tax/report/repository";
import { loadGermanReverseCharge } from "@/tax/vat-return/de-purchases";
import { VatReturnRepository } from "@/tax/vat-return/repository";

import { companyPaymentSettings, paymentBills } from "../../db";
import { BillStatus } from "../../enum";
import { paymentTermLines, paymentTerms } from "../../payment-terms/db";
import { VendorCreditPostRepository } from "../../vendor-credit/[creditNoteId]/post/repository";
import { VendorCreditCreateRepository } from "../../vendor-credit/create/repository";
import {
  vendorCreditAllocations,
  vendorCreditNotes,
} from "../../vendor-credit/db";
import { BillApproveRepository } from "../[billId]/approve/repository";
import { BillGetRepository } from "../[billId]/get/repository";
import type { BillGetResponseOutput } from "../[billId]/get/definition";
import { BillPayRepository } from "../[billId]/pay/repository";
import { BillReversePaymentRepository } from "../[billId]/reverse-payment/repository";
import { BillVatCorrectionRepository } from "../[billId]/vat-correction/repository";
import { BillCreateRepository } from "../create/repository";
import { PaymentBatchApproveRepository } from "../payment-batch/[batchId]/approve/repository";
import { PaymentBatchCreateRepository } from "../payment-batch/create/repository";
import { paymentBatches, paymentBatchItems } from "../payment-batch/db";
import { OverdueVatCorrectionsRepository } from "../vat-corrections/repository";

const logger = createEndpointLogger(false, defaultLocale);
const key = crypto.randomUUID().slice(0, 8);
const date = (day: string): Date => new Date(`${day}T00:00:00.000Z`);
/** Ten days for the discount: until Thursday, 13 November. */
const billDay = "2025-11-03";

let owner: TestUser;
const companyIds: string[] = [];

interface Company {
  companyId: string;
  vendorId: string;
  accounts: Record<string, string>;
}

/** A company, a VAT payer unless said otherwise, whose chart has no account for discounts yet. */
async function company(
  regime: typeof companyTaxRegimes.$inferInsert.regime = CompanyTaxRegime.STANDARD,
  country: "DE" | "SK" = "DE",
): Promise<Company> {
  const companyId = crypto.randomUUID();
  companyIds.push(companyId);
  await db.insert(companies).values({
    id: companyId,
    name: `Discount ${companyId.slice(0, 8)}`,
    type: CompanyType.INDIVIDUAL,
    ownerUserId: owner.user.id,
    currency: "EUR",
    country,
  });
  await db.insert(companyMembers).values({
    companyId,
    userId: owner.user.id,
    role: CompanyMemberRole.OWNER,
  });
  await db.insert(companyTaxRegimes).values({
    companyId,
    effectiveFrom: "2025-01-01",
    regime,
  });
  await db.insert(accountingPeriods).values([
    {
      companyId,
      name: "2025",
      startDate: date("2025-01-01"),
      endDate: date("2025-12-31"),
    },
    {
      companyId,
      name: "2026",
      startDate: date("2026-01-01"),
      endDate: date("2026-12-31"),
      status: PeriodStatus.CLOSED,
    },
  ]);
  const node = (
    code: string,
    type: typeof accountNodes.$inferInsert.type,
    subtype: typeof accountNodes.$inferInsert.subtype,
  ): typeof accountNodes.$inferInsert => ({
    companyId,
    code,
    name: code,
    type,
    subtype,
  });
  const rows = await db
    .insert(accountNodes)
    .values([
      node("1200", AccountType.ASSET, AccountSubtype.BANK),
      node("1576", AccountType.ASSET, AccountSubtype.VAT_RECEIVABLE),
      node("1600", AccountType.LIABILITY, AccountSubtype.ACCOUNTS_PAYABLE),
      node("1787", AccountType.LIABILITY, AccountSubtype.VAT_PAYABLE),
      node("2150", AccountType.EXPENSE, AccountSubtype.FINANCIAL_EXPENSE),
      node("2660", AccountType.REVENUE, AccountSubtype.FINANCIAL_INCOME),
      node("4900", AccountType.EXPENSE, AccountSubtype.OPEX),
    ])
    .returning({ id: accountNodes.id, code: accountNodes.code });
  const [term] = await db
    .insert(paymentTerms)
    .values({ companyId, name: "10 days 2%, 30 net" })
    .returning({ id: paymentTerms.id });
  await db.insert(paymentTermLines).values({
    termId: term.id,
    percent: "100",
    days: 30,
    discountPercent: "2",
    discountDays: 10,
  });
  const [vendor] = await db
    .insert(contactPartners)
    .values({
      companyId,
      name: "Papier Nord",
      // The small business buys a service from abroad and owes its VAT.
      country: regime === CompanyTaxRegime.STANDARD ? country : "US",
      reverseChargeServices: regime !== CompanyTaxRegime.STANDARD,
      isVendor: true,
      vendorPaymentTermsId: term.id,
    })
    .returning({ id: contactPartners.id });
  return {
    companyId,
    vendorId: vendor.id,
    accounts: Object.fromEntries(rows.map(({ code, id }) => [code, id])),
  };
}

let billCount = 0;

async function approvedBill(
  target: Company,
  lines: { net: number; taxRate: number }[] = [{ net: 100, taxRate: 0.19 }],
  options: {
    day?: string;
    currency?: "EUR" | "USD";
  } = {},
): Promise<string> {
  billCount += 1;
  const created = await BillCreateRepository.createBill(
    owner.user.id,
    {
      companyId: target.companyId,
      vendorId: target.vendorId,
      supplierName: "Papier Nord",
      billNumber: `RE-${key}-${billCount}`,
      billDate: date(options.day ?? billDay),
      currency: options.currency ?? "EUR",
      lineItems: lines.map(({ net, taxRate }) => ({
        description: "Paper",
        quantity: 1,
        unitPrice: net,
        taxRate,
      })),
    },
    logger,
  );
  if (!created.success) {
    return expect.unreachable(created.message);
  }
  const approved = await BillApproveRepository.approveBill(
    owner.user.id,
    { billId: created.data.id },
    logger,
    defaultLocale,
    {
      expectedStatus: BillStatus.DRAFT,
      approveNow: true,
    },
  );
  expect(approved).toMatchObject({
    success: true,
    data: { status: BillStatus.APPROVED },
  });
  return created.data.id;
}

const pay = (
  target: Company,
  billId: string,
  amount: number,
  day = "2025-11-13",
): ReturnType<typeof BillPayRepository.payBill> =>
  BillPayRepository.payBill(
    owner.user.id,
    { billId },
    { amount, accountNodeId: target.accounts["1200"], paidAt: date(day) },
    logger,
  );

/**
 * Balance per account code over all entries, zero balances left out. Every
 * entry on the way has to be balanced to the cent.
 */
async function balances(
  companyId: string,
  column: "amount" | "functionalAmount" = "amount",
): Promise<Record<string, number>> {
  const signed = sql`case when ${journalEntryLines.type} = ${LineType.DEBIT} then ${journalEntryLines[column]} else -${journalEntryLines[column]} end`;
  const unbalanced = await db
    .select({ id: journalEntryLines.journalEntryId })
    .from(journalEntryLines)
    .innerJoin(
      journalEntries,
      eq(journalEntries.id, journalEntryLines.journalEntryId),
    )
    .where(eq(journalEntries.companyId, companyId))
    .groupBy(journalEntryLines.journalEntryId)
    .having(
      sql`sum(case when ${journalEntryLines.type} = ${LineType.DEBIT} then ${journalEntryLines.functionalAmount} else -${journalEntryLines.functionalAmount} end) <> 0`,
    );
  expect(unbalanced).toEqual([]);
  const rows = await db
    .select({
      code: accountNodes.code,
      value: sql<number>`sum(${signed})`.mapWith(Number),
    })
    .from(journalEntryLines)
    .innerJoin(accountNodes, eq(accountNodes.id, journalEntryLines.accountId))
    .where(eq(accountNodes.companyId, companyId))
    .groupBy(accountNodes.code);
  return Object.fromEntries(
    rows.flatMap(({ code, value }) => (value === 0 ? [] : [[code, value]])),
  );
}

/** Input VAT per rate in a month of the VAT report. */
async function inputVat(
  companyId: string,
  month: "11" | "12",
): Promise<Record<string, number>> {
  const report = await TaxReportRepository.getReport(
    {
      companyId,
      dateFrom: date(`2025-${month}-01`),
      dateTo: date(`2025-${month}-${month === "11" ? "30" : "31"}`),
    },
    owner.user.id,
    logger,
    defaultLocale,
  );
  if (!report.success) {
    return expect.unreachable(report.message);
  }
  return Object.fromEntries(
    report.data.rows.flatMap((row) =>
      row.direction === TaxReportDirection.PURCHASES
        ? [[String(row.rate), row.taxAmount]]
        : [],
    ),
  );
}

async function billStatus(billId: string): Promise<string | undefined> {
  const [row] = await db
    .select({ status: paymentBills.status })
    .from(paymentBills)
    .where(eq(paymentBills.id, billId));
  return row?.status;
}

async function paymentEntries(billId: string): Promise<string[]> {
  const rows = await db
    .select({ id: journalEntries.id })
    .from(journalEntries)
    .where(
      and(
        eq(journalEntries.sourceId, billId),
        eq(journalEntries.sourceType, JournalSourceType.AP_PAYMENT),
      ),
    )
    .orderBy(journalEntries.createdAt);
  return rows.map(({ id }) => id);
}

async function bankLine(
  target: Company,
  amount: string,
  description: string,
  bookedDate = "2025-11-13",
): Promise<string> {
  const [row] = await db
    .insert(bankStatementLines)
    .values({
      companyId: target.companyId,
      accountId: target.accounts["1200"],
      transactionId: crypto.randomUUID(),
      bookedDate,
      amount,
      currency: "EUR",
      description,
    })
    .returning({ id: bankStatementLines.id });
  return row.id;
}

async function creditNote(
  target: Company,
  billId: string,
  net: number,
): Promise<void> {
  const created = await VendorCreditCreateRepository.create(
    owner.user.id,
    {
      companyId: target.companyId,
      originalBillId: billId,
      creditNoteNumber: `GS-${crypto.randomUUID().slice(0, 6)}`,
      issueDate: date("2025-11-05"),
      lines: [
        {
          description: "Returned",
          accountId: target.accounts["4900"],
          quantity: 1,
          unitPrice: net,
          taxRate: 0.19,
        },
      ],
    },
    logger,
  );
  if (!created.success) {
    return expect.unreachable(created.message);
  }
  expect(
    await VendorCreditPostRepository.run(
      created.data.note.id,
      owner.user.id,
      logger,
    ),
  ).toMatchObject({ success: true });
}

describe("early-payment discount of a supplier bill", () => {
  beforeAll(async () => {
    const user = await createTestUser(`discount-${key}@example.com`);
    if (!user.success) {
      expect.fail("test user not created");
      return;
    }
    owner = user.data;
  }, 60_000);

  afterAll(async () => {
    if (companyIds.length > 0) {
      await db
        .delete(bankStatementLineSplits)
        .where(inArray(bankStatementLineSplits.companyId, companyIds));
      await db
        .delete(bankStatementLines)
        .where(inArray(bankStatementLines.companyId, companyIds));
      await db
        .delete(vendorCreditAllocations)
        .where(inArray(vendorCreditAllocations.companyId, companyIds));
      await db
        .delete(vendorCreditNotes)
        .where(inArray(vendorCreditNotes.companyId, companyIds));
      await db
        .delete(paymentBatches)
        .where(inArray(paymentBatches.companyId, companyIds));
      await db
        .delete(paymentBills)
        .where(inArray(paymentBills.companyId, companyIds));
      await db
        .delete(journalEntries)
        .where(inArray(journalEntries.companyId, companyIds));
      await db.delete(companies).where(inArray(companies.id, companyIds));
    }
    if (owner) {
      await deleteTestUser(owner.user.id);
    }
  });

  it("settles a bill paid in time, books the discount and gives its VAT back", async () => {
    const target = await company();
    const billId = await approvedBill(target);
    expect(await pay(target, billId, 116.62)).toMatchObject({
      success: true,
      data: {
        status: BillStatus.PAID,
        amountPaid: 116.62,
        openAmount: 0,
        writtenOff: 0,
        discount: 2.38,
        discountMissed: null,
      },
    });
    // 3730 did not exist before: it comes from the German chart.
    expect(await balances(target.companyId)).toEqual({
      "1200": -116.62,
      "1576": 18.62,
      "3730": -2,
      "4900": 100,
    });
    expect(await inputVat(target.companyId, "11")).toEqual({ "0.19": 18.62 });
  }, 60_000);

  it("splits the VAT over two rates", async () => {
    const target = await company();
    const billId = await approvedBill(target, [
      { net: 100, taxRate: 0.19 },
      { net: 100, taxRate: 0.07 },
    ]);
    expect(await pay(target, billId, 221.48)).toMatchObject({
      data: { status: BillStatus.PAID, discount: 4.52 },
    });
    expect(await balances(target.companyId)).toEqual({
      "1200": -221.48,
      "1576": 25.48,
      "3730": -4,
      "4900": 200,
    });
    expect(await inputVat(target.companyId, "11")).toEqual({
      "0.19": 18.62,
      "0.07": 6.86,
    });
  }, 60_000);

  it("corrects no VAT on a bill without VAT", async () => {
    const target = await company();
    const plain = await approvedBill(target, [{ net: 100, taxRate: 0 }]);
    expect(await pay(target, plain, 98)).toMatchObject({
      data: { status: BillStatus.PAID, discount: 2 },
    });
    expect(await balances(target.companyId)).toEqual({
      "1200": -98,
      "3730": -2,
      "4900": 100,
    });
  }, 60_000);

  it("lowers the reverse charge with a discount and with a write-off, in the month of the payment", async () => {
    const abroad = await company(CompanyTaxRegime.DE_SMALL_BUSINESS);
    const service = await approvedBill(abroad, [{ net: 100, taxRate: 0 }]);
    expect(await pay(abroad, service, 98)).toMatchObject({
      data: { status: BillStatus.PAID, discount: 2 },
    });
    expect(await balances(abroad.companyId)).toEqual({
      "1200": -98,
      "1787": -18.62,
      "3730": -2,
      "4900": 118.62,
    });
    const november = await loadGermanReverseCharge(
      abroad.companyId,
      date("2025-11-01"),
      date("2025-12-01"),
    );
    expect(
      november.rows.map(({ taxableAmount, taxAmount }) => [
        taxableAmount,
        taxAmount,
      ]),
    ).toEqual([
      [100, 19],
      [-2, -0.38],
    ]);
    expect(november.bookedExpense).toBeCloseTo(18.62, 4);

    const [paymentEntryId] = await paymentEntries(service);
    expect(
      await BillReversePaymentRepository.reversePayment(
        service,
        {
          paymentEntryId,
          reversalDate: date("2025-12-01"),
          reason: "Returned by the bank",
        },
        owner.user.id,
        logger,
        defaultLocale,
      ),
    ).toMatchObject({ success: true });
    const december = await loadGermanReverseCharge(
      abroad.companyId,
      date("2025-12-01"),
      date("2026-01-01"),
    );
    expect(december.rows).toMatchObject([
      { taxableAmount: 2, taxAmount: 0.38 },
    ]);

    const written = await company(CompanyTaxRegime.DE_SMALL_BUSINESS);
    const short = await approvedBill(written, [{ net: 100, taxRate: 0 }]);
    expect(
      await BillPayRepository.payBill(
        owner.user.id,
        { billId: short },
        {
          amount: 97,
          accountNodeId: written.accounts["1200"],
          paidAt: date("2025-12-20"),
          writeOffAccountId: written.accounts["2660"],
          writeOffReason: "Agreed by phone",
        },
        logger,
      ),
    ).toMatchObject({ data: { status: BillStatus.PAID, writtenOff: 3 } });
    expect(await balances(written.companyId)).toEqual({
      "1200": -97,
      "1787": -18.43,
      "2660": -3,
      "4900": 118.43,
    });
  }, 60_000);

  it("waits in Slovakia for the corrected invoice before the VAT goes back", async () => {
    const target = await company(CompanyTaxRegime.STANDARD, "SK");
    const bill = (): Promise<string> =>
      approvedBill(target, [{ net: 100, taxRate: 0.23 }]);
    const state = async (
      billId: string,
    ): Promise<BillGetResponseOutput["vatCorrection"]> => {
      const read = await BillGetRepository.getBill(
        owner.user.id,
        { billId },
        logger,
      );
      return read.success
        ? read.data.vatCorrection
        : expect.unreachable(read.message);
    };
    const arrived = (
      billId: string,
      receivedOn: string,
    ): ReturnType<typeof BillVatCorrectionRepository.documentArrived> =>
      BillVatCorrectionRepository.documentArrived(
        billId,
        { documentNumber: "OF-1", receivedOn: date(receivedOn) },
        owner.user.id,
        logger,
        defaultLocale,
      );
    const filing = async (): Promise<{
      r19?: number;
      r28?: number;
      r32?: number;
      c2?: number;
      warnings: string[];
    }> => {
      const made = await VatReturnRepository.prepare(
        { companyId: target.companyId, period: "2025-12" },
        owner.user.id,
        logger,
        defaultLocale,
      );
      if (!made.success) {
        return expect.unreachable(made.message);
      }
      const line = (wanted: string): number | undefined =>
        made.data.lines.find((row) => row.line === wanted)?.amount;
      return {
        r19: line("r19"),
        r28: line("r28"),
        r32: line("r32"),
        c2: made.data.sections.find(({ section }) => section === "C2")?.count,
        warnings: made.data.warnings.flatMap(({ code, count }) =>
          count === undefined ? [] : [`${code} ${count}`],
        ),
      };
    };

    const first = await bill();
    expect(await pay(target, first, 120.54)).toMatchObject({
      data: { status: BillStatus.PAID, discount: 2.46 },
    });
    // The whole discount is income, the VAT stays until the document is here.
    expect(await balances(target.companyId)).toEqual({
      "1200": -120.54,
      "1576": 23,
      "4900": 100,
      "668": -2.46,
    });
    expect(await state(first)).toEqual({
      state: "waiting",
      amount: 0.46,
      day: "2025-12-13",
    });
    expect((await filing()).warnings).toContain(
      "warnings.waitingCorrections 1",
    );
    expect(await arrived(first, "2025-11-12")).toMatchObject({
      success: false,
    });
    expect(await arrived(first, "2025-12-02")).toMatchObject({
      success: true,
      data: { amount: 0.46, bookedOn: "2025-12-02" },
    });
    expect(await arrived(first, "2025-12-02")).toMatchObject({
      success: false,
    });
    expect(await balances(target.companyId)).toEqual({
      "1200": -120.54,
      "1576": 22.54,
      "4900": 100,
      "668": -2,
    });
    expect(await inputVat(target.companyId, "11")).toEqual({ "0.23": 23 });
    expect(await inputVat(target.companyId, "12")).toEqual({ "0.23": -0.46 });
    expect(await state(first)).toEqual({
      state: "booked",
      amount: 0.46,
      day: "2025-12-02",
      documentNumber: "OF-1",
    });
    expect(await filing()).toMatchObject({ r19: 0, r28: 0.46, r32: 0.46 });

    // A document after the 30 days does not move the period.
    const late = await bill();
    await pay(target, late, 120.54);
    expect(await arrived(late, "2025-12-20")).toMatchObject({
      data: { bookedOn: "2025-12-13" },
    });

    // No document at all: the daily task books it, and only once.
    const silent = await bill();
    await pay(target, silent, 120.54);
    const runOn = (
      day: string,
    ): ReturnType<typeof OverdueVatCorrectionsRepository.runDue> =>
      OverdueVatCorrectionsRepository.runDue(
        logger,
        defaultLocale,
        date(day),
        target.companyId,
      );
    expect(await runOn("2025-12-13")).toMatchObject({ data: { booked: 0 } });
    expect(await runOn("2025-12-14")).toMatchObject({
      data: { booked: 1, blocked: 0 },
    });
    expect(await runOn("2025-12-15")).toMatchObject({ data: { booked: 0 } });
    expect(await state(silent)).toEqual({
      state: "booked",
      amount: 0.46,
      day: "2025-12-13",
    });
    expect(await filing()).toMatchObject({
      r28: 1.38,
      warnings: ["warnings.correctionsWithoutDocument 1"],
    });

    // A cancelled payment takes its correction with it, not before its day.
    const [paymentEntryId] = await paymentEntries(first);
    expect(
      await BillReversePaymentRepository.reversePayment(
        first,
        {
          paymentEntryId,
          reversalDate: date("2025-11-20"),
          reason: "Returned by the bank",
        },
        owner.user.id,
        logger,
        defaultLocale,
      ),
    ).toMatchObject({ success: true });
    expect(await state(first)).toBeUndefined();
    expect(await inputVat(target.companyId, "12")).toEqual({ "0.23": -0.92 });
    expect(await balances(target.companyId)).toEqual({
      "1200": -241.08,
      "1576": 68.08,
      "1600": -123,
      "4900": 300,
      "668": -4,
    });
  }, 60_000);

  it("closes a foreign-currency bill exactly in both currencies", async () => {
    const target = await company();
    await db.insert(exchangeRates).values([
      {
        companyId: target.companyId,
        baseCurrency: "USD",
        quoteCurrency: "EUR",
        rate: 0.9,
        rateDate: billDay,
        source: "MANUAL",
      },
      {
        companyId: target.companyId,
        baseCurrency: "USD",
        quoteCurrency: "EUR",
        rate: 0.8,
        rateDate: "2025-11-13",
        source: "MANUAL",
      },
    ]);
    const billId = await approvedBill(target, undefined, { currency: "USD" });
    expect(await pay(target, billId, 116.62)).toMatchObject({
      data: { status: BillStatus.PAID, discount: 2.38 },
    });
    const functional = await balances(target.companyId, "functionalAmount");
    // Bank at the payment rate, discount and VAT at the rate of the bill.
    expect(functional).toEqual({
      "1200": -93.296,
      "1576": 16.758,
      "2660": -11.662,
      "3730": -1.8,
      "4900": 90,
    });
  }, 60_000);

  it("takes the discount from what a credit note left, and keeps a later one as credit", async () => {
    const target = await company();
    const billId = await approvedBill(target);
    // Posting sets the note against its bill: 59.50 stay open.
    await creditNote(target, billId, 50);
    // 2% of 59.50 = 1.19, of it 0.19 VAT.
    expect(await pay(target, billId, 58.31)).toMatchObject({
      data: { status: BillStatus.PAID, discount: 1.19, openAmount: 0 },
    });
    expect(await balances(target.companyId)).toEqual({
      "1200": -58.31,
      "1576": 9.31,
      "3730": -1,
      "4900": 50,
    });
    expect(await inputVat(target.companyId, "11")).toEqual({ "0.19": 9.31 });

    const later = await company();
    const paid = await approvedBill(later);
    expect(await pay(later, paid, 116.62)).toMatchObject({
      data: { status: BillStatus.PAID },
    });
    await creditNote(later, paid, 50);
    expect(await billStatus(paid)).toBe(BillStatus.PAID);
    expect(await balances(later.companyId)).toEqual({
      "1200": -116.62,
      "1576": 9.12,
      "1600": 59.5,
      "3730": -2,
      "4900": 50,
    });
    expect(await inputVat(later.companyId, "11")).toEqual({ "0.19": 9.12 });
  }, 60_000);

  it("takes discount and VAT back with a cancelled payment, in the month of the cancellation", async () => {
    const target = await company();
    const billId = await approvedBill(target);
    await pay(target, billId, 116.62);
    const [paymentEntryId] = await paymentEntries(billId);
    expect(
      await BillReversePaymentRepository.reversePayment(
        billId,
        {
          paymentEntryId,
          reversalDate: date("2025-12-01"),
          reason: "Returned by the bank",
        },
        owner.user.id,
        logger,
        defaultLocale,
      ),
    ).toMatchObject({ success: true });
    expect(await billStatus(billId)).toBe(BillStatus.APPROVED);
    expect(await balances(target.companyId)).toEqual({
      "1576": 19,
      "1600": -119,
      "4900": 100,
    });
    // November may already be filed: it stays, December takes it back.
    expect(await inputVat(target.companyId, "11")).toEqual({ "0.19": 18.62 });
    expect(await inputVat(target.companyId, "12")).toEqual({ "0.19": 0.38 });
  }, 60_000);

  it("leaves the rest open and says why when the payment is late or short", async () => {
    const target = await company();
    const late = await approvedBill(target);
    expect(await pay(target, late, 116.62, "2025-11-14")).toMatchObject({
      data: {
        status: BillStatus.APPROVED,
        openAmount: 2.38,
        discount: 0,
        discountMissed: "late",
        discountUntil: "2025-11-13",
      },
    });
    const short = await approvedBill(target);
    expect(await pay(target, short, 116.61)).toMatchObject({
      data: {
        status: BillStatus.APPROVED,
        openAmount: 2.39,
        discountMissed: "short",
      },
    });
    // The rest of a broken condition earns no discount any more.
    expect(await pay(target, short, 2.38)).toMatchObject({
      data: { openAmount: 0.01, discount: 0, discountMissed: null },
    });
    expect(await inputVat(target.companyId, "11")).toEqual({ "0.19": 38 });

    // Ten days from 5 November end on a Saturday: Monday is in time.
    const weekend = await approvedBill(target, undefined, {
      day: "2025-11-05",
    });
    expect(await pay(target, weekend, 116.62, "2025-11-17")).toMatchObject({
      data: { status: BillStatus.PAID, discount: 2.38 },
    });
  }, 60_000);

  it("writes nothing in a closed period or to a switched-off account", async () => {
    const target = await company();
    const billId = await approvedBill(target, undefined, {
      day: "2025-12-29",
    });
    expect(await pay(target, billId, 116.62, "2026-01-05")).toMatchObject({
      success: false,
    });
    expect(await paymentEntries(billId)).toEqual([]);
    expect(await billStatus(billId)).toBe(BillStatus.APPROVED);

    await db.insert(accountNodes).values({
      companyId: target.companyId,
      code: "3730",
      name: "Erhaltene Skonti",
      type: AccountType.EXPENSE,
      subtype: AccountSubtype.COGS,
      isActive: false,
    }).onConflictDoNothing();
    await db
      .update(accountNodes)
      .set({ isActive: false })
      .where(
        and(
          eq(accountNodes.companyId, target.companyId),
          eq(accountNodes.code, "3730"),
        ),
      );
    expect(await pay(target, billId, 116.62, "2025-12-30")).toMatchObject({
      success: false,
      message: expect.stringContaining("3730"),
    });
    expect(await paymentEntries(billId)).toEqual([]);
  }, 60_000);

  it("settles a matched bank line the same way and takes the match back", async () => {
    const target = await company();
    const billId = await approvedBill(target);
    const lineId = await bankLine(target, "-116.62", `RE-${key}-${billCount}`);
    const match = (
      data: Partial<
        Parameters<typeof BankReconciliationRepository.autoMatchAccount>[1]
      >,
    ): ReturnType<typeof BankReconciliationRepository.autoMatchAccount> =>
      BankReconciliationRepository.autoMatchAccount(
        owner.user.id,
        {
          companyId: target.companyId,
          accountId: target.accounts["1200"],
          dryRun: false,
          ...data,
        },
        logger,
        defaultLocale,
      );
    expect(await match({})).toMatchObject({
      success: true,
      data: { billMatches: 1, items: [{ targetId: billId, discount: 2.38 }] },
    });
    expect(await billStatus(billId)).toBe(BillStatus.PAID);
    expect(await balances(target.companyId)).toEqual({
      "1200": -116.62,
      "1576": 18.62,
      "3730": -2,
      "4900": 100,
    });
    expect(
      await match({
        undo: [
          {
            lineId,
            targetType: "bill",
            targetId: billId,
            amount: "-116.6200",
            currency: "EUR",
            bookedDate: "2025-11-13",
          },
        ],
      }),
    ).toMatchObject({ success: true, data: { undoneCount: 1 } });
    expect(await billStatus(billId)).toBe(BillStatus.APPROVED);
    expect(await balances(target.companyId)).toEqual({
      "1576": 19,
      "1600": -119,
      "4900": 100,
    });
    expect(await inputVat(target.companyId, "11")).toEqual({ "0.19": 19 });
  }, 60_000);

  it("names the account that keeps a bank line from taking the discount", async () => {
    const target = await company();
    const billId = await approvedBill(target);
    const lineId = await bankLine(
      target,
      "-116.62",
      `RE-${key}-${billCount}`,
    );
    const suggested = async () => {
      const found = await BankReconciliationRepository.findCandidates(
        owner.user.id,
        { companyId: target.companyId },
        { lineId },
        logger,
        defaultLocale,
      );
      return found.success ? found.data.documentCandidates : found;
    };
    const named = { id: billId, openAmount: "119.0000", discount: 2.38 };
    const open = await suggested();
    expect(open).toMatchObject([named]);
    expect(open).not.toMatchObject([{ blockedAccount: {} }]);
    await db.insert(accountNodes).values({
      companyId: target.companyId,
      code: "3730",
      name: "Erhaltene Skonti",
      type: AccountType.EXPENSE,
      subtype: AccountSubtype.COGS,
      isActive: false,
    });
    expect(await suggested()).toMatchObject([
      { ...named, blockedAccount: { use: "discount", code: "3730" } },
    ]);
    for (const dryRun of [true, false]) {
      expect(
        await BankReconciliationRepository.autoMatchAccount(
          owner.user.id,
          {
            companyId: target.companyId,
            accountId: target.accounts["1200"],
            dryRun,
          },
          logger,
          defaultLocale,
        ),
      ).toMatchObject({
        success: true,
        data: {
          matchedCount: 0,
          items: [
            {
              discount: 2.38,
              blockedAccount: { use: "discount", code: "3730" },
              applied: false,
            },
          ],
        },
      });
    }
    expect(await billStatus(billId)).toBe(BillStatus.APPROVED);
  }, 60_000);

  it("pays a run with the discount, and the full amount once the discount is over", async () => {
    const target = await company();
    await db.insert(companyPaymentSettings).values({
      companyId: target.companyId,
      bankIban: "DE89370400440532013000",
    });
    await db
      .update(contactPartners)
      .set({ iban: "DE75512108001245126199" })
      .where(eq(contactPartners.id, target.vendorId));
    await db
      .update(accountingPeriods)
      .set({ status: PeriodStatus.OPEN })
      .where(eq(accountingPeriods.companyId, target.companyId));
    const today = new Date();
    const inDays = (days: number): string =>
      new Date(today.getTime() + days * 86_400_000).toISOString().slice(0, 10);
    const year = today.getUTCFullYear();
    await db.insert(accountingPeriods).values(
      [year - 1, year, year + 1]
        .filter((value) => value > 2026)
        .map((value) => ({
          companyId: target.companyId,
          name: String(value),
          startDate: date(`${value}-01-01`),
          endDate: date(`${value}-12-31`),
        })),
    );
    const billId = await approvedBill(target, undefined, { day: inDays(-2) });
    const runFor = async (
      payDay: string,
      bills: Pick<
        Parameters<typeof PaymentBatchCreateRepository.createBatch>[1],
        "selectedBillIds" | "billIds" | "items"
      > = { selectedBillIds: [billId] },
    ): Promise<{ id: string; revision: number }> => {
      const made = await PaymentBatchCreateRepository.createBatch(
        owner.user.id,
        {
          companyId: target.companyId,
          requestedExecutionDate: payDay,
          ...bills,
          dryRun: false,
          saveAsDraft: true,
        },
        logger,
      );
      return made.success && made.data.id
        ? { id: made.data.id, revision: made.data.revision }
        : expect.unreachable(made.success ? "no run" : made.message);
    };
    const line = async (
      batchId: string,
    ): Promise<typeof paymentBatchItems.$inferSelect | undefined> =>
      (
        await db
          .select()
          .from(paymentBatchItems)
          .where(eq(paymentBatchItems.batchId, batchId))
      )[0];
    const step = (
      run: { id: string; revision: number },
      action: "submit" | "update" | "paid" | "cancel",
      paidOn?: string,
    ): ReturnType<typeof PaymentBatchApproveRepository.reviewBatch> =>
      PaymentBatchApproveRepository.reviewBatch(
        owner.user.id,
        { batchId: run.id },
        { action, expectedRevision: run.revision, paidOn },
        logger,
      );

    // A pay day after the discount pays everything and keeps nothing back.
    const later = await runFor(inDays(20));
    expect(await line(later.id)).toMatchObject({
      amount: "119.00",
      discountAmount: null,
    });
    expect(await step(later, "cancel")).toMatchObject({ success: true });

    const until = inDays(8);
    // The bill named by an API or CLI caller, without an amount.
    for (const bills of [{ billIds: [billId] }, { items: [{ billId }] }]) {
      const named = await runFor(inDays(0), bills);
      expect(await line(named.id)).toMatchObject({
        amount: "116.62",
        discountAmount: "2.38",
        discountUntil: until,
      });
      expect(await step(named, "cancel")).toMatchObject({ success: true });
    }

    const run = await runFor(inDays(0));
    expect(await line(run.id)).toMatchObject({
      amount: "116.62",
      discountAmount: "2.38",
      discountUntil: until,
    });
    // The run lay around until the discount was over.
    await db
      .update(paymentBatches)
      .set({ requestedExecutionDate: inDays(20) })
      .where(eq(paymentBatches.id, run.id));
    expect(await step(run, "submit")).toMatchObject({
      success: false,
      message: expect.stringContaining("2.38"),
    });
    expect(await step(run, "update")).toMatchObject({ success: true });
    expect(await line(run.id)).toMatchObject({
      amount: "119.00",
      discountAmount: null,
    });
    await db.delete(paymentBatches).where(eq(paymentBatches.id, run.id));

    const paid = await runFor(inDays(0));
    await db
      .update(paymentBatches)
      .set({ status: "EXPORTED" })
      .where(eq(paymentBatches.id, paid.id));
    // The terms changed after the file went out: the run keeps its discount.
    await db
      .update(contactPartners)
      .set({ vendorPaymentTermsId: null })
      .where(eq(contactPartners.id, target.vendorId));
    expect(await step(paid, "paid", inDays(0))).toMatchObject({
      success: true,
      data: { status: "PAID" },
    });
    expect(await billStatus(billId)).toBe(BillStatus.PAID);
    expect(await balances(target.companyId)).toEqual({
      "1200": -116.62,
      "1576": 18.62,
      "3730": -2,
      "4900": 100,
    });
  }, 60_000);

  it("tells on the bill what was deducted, or why something is still owed", async () => {
    const target = await company();
    const read = async (
      billId: string,
    ): Promise<
      | (Pick<BillGetResponseOutput, "amountPaid" | "discount"> & {
          payments: (number | undefined)[];
        })
      | undefined
    > => {
      const result = await BillGetRepository.getBill(
        owner.user.id,
        { billId },
        logger,
      );
      return result.success
        ? {
            amountPaid: result.data.amountPaid,
            discount: result.data.discount,
            payments: (result.data.paymentJournals ?? []).map(
              ({ amount }) => amount,
            ),
          }
        : expect.unreachable(result.message);
    };
    const taken = await approvedBill(target);
    expect(await read(taken)).toEqual({
      amountPaid: 0,
      discount: {
        taken: 0,
        offer: { amount: 116.62, discount: 2.38, until: "2025-11-13" },
      },
      payments: [],
    });
    await pay(target, taken, 116.62);
    expect(await read(taken)).toEqual({
      amountPaid: 116.62,
      discount: { taken: 2.38, offer: null },
      payments: [116.62],
    });
    const late = await approvedBill(target);
    await pay(target, late, 116.62, "2025-11-14");
    expect(await read(late)).toEqual({
      amountPaid: 116.62,
      discount: {
        taken: 0,
        missed: "late",
        until: "2025-11-13",
        offer: null,
      },
      payments: [116.62],
    });
    const short = await approvedBill(target);
    await pay(target, short, 50);
    expect(await read(short)).toMatchObject({ discount: { missed: "short" } });
  }, 60_000);

  it("matches no bank line that is late, or below the discount without naming the bill", async () => {
    const target = await company();
    await approvedBill(target);
    await bankLine(target, "-116.62", "Transfer", "2025-11-14");
    await bankLine(target, "-118.00", "Transfer", "2025-11-12");
    expect(
      await BankReconciliationRepository.autoMatchAccount(
        owner.user.id,
        {
          companyId: target.companyId,
          accountId: target.accounts["1200"],
          dryRun: true,
        },
        logger,
        defaultLocale,
      ),
    ).toMatchObject({ success: true, data: { matchedCount: 0 } });
  }, 60_000);

  it("takes the discount in a split bank line and gives it back on release", async () => {
    const target = await company();
    const first = await approvedBill(target);
    const second = await approvedBill(target);
    const lineId = await bankLine(target, "-216.62", "Two bills");
    const split = await BankSplitRepository.applySplit(
      owner.user.id,
      {
        companyId: target.companyId,
        lineId,
        allocations: [
          { targetType: "bill", targetId: first, amount: "-116.62" },
          { targetType: "bill", targetId: second, amount: "-100" },
        ],
        confirm: true,
      },
      logger,
      defaultLocale,
    );
    expect(split).toMatchObject({ success: true });
    expect(await billStatus(first)).toBe(BillStatus.PAID);
    expect(await billStatus(second)).toBe(BillStatus.APPROVED);
    expect(await balances(target.companyId)).toEqual({
      "1200": -216.62,
      "1576": 37.62,
      "1600": -19,
      "3730": -2,
      "4900": 200,
    });
    expect(await inputVat(target.companyId, "11")).toEqual({ "0.19": 37.62 });

    const [line] = await db
      .select()
      .from(bankStatementLines)
      .where(eq(bankStatementLines.id, lineId));
    expect(
      await BankFollowupRepository.run(
        {
          companyId: target.companyId,
          lineId,
          action: "release",
          expectedJournalLineId: line.matchedJournalLineId ?? undefined,
          expectedMatchedAt: line.matchedAt?.toISOString(),
          reverseDate: "2025-11-13",
          reason: "Wrong split",
          confirm: true,
        },
        owner.user.id,
        logger,
        defaultLocale,
      ),
    ).toMatchObject({ success: true, data: { released: true } });
    expect(await billStatus(first)).toBe(BillStatus.APPROVED);
    expect(await balances(target.companyId)).toEqual({
      "1576": 38,
      "1600": -238,
      "4900": 200,
    });
    expect(await inputVat(target.companyId, "11")).toEqual({ "0.19": 38 });
  }, 60_000);
});

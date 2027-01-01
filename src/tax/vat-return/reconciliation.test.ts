import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, it, mock } from "bun:test";
import { and, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { users } from "next-vibe/identity/user/db";
import { createEndpointLogger } from "next-vibe/logger/server";

import {
  accountingPeriods,
  journalEntries,
  journalEntryLines,
} from "@/chart-of-accounts/db";
import {
  AccountSubtype,
  JournalEntryStatus,
  JournalSourceType,
  LineType,
} from "@/chart-of-accounts/enum";
import { companies, companyMembers } from "@/companies/db";
import { CompanyMemberRole, CompanyType } from "@/companies/enum";
import {
  paymentBills,
  paymentInvoiceLines,
  paymentInvoices,
} from "@/payment/db";
import { BillStatus, InvoiceStatus } from "@/payment/enum";
import { VatTreatment } from "@/tax/compliance/enum";
import type {
  LegalSnapshot,
  PartySnapshot,
} from "@/tax/compliance/legal-snapshot";
import { companyTaxRegimes } from "@/tax/regime/db";
import { CompanyTaxRegime } from "@/tax/regime/enum";

const pg = new PGlite();
const database = drizzle(pg);
mock.module("next-vibe/database", () => ({ db: database }));
mock.module("next-vibe/database/client", () => ({
  isPglite: true,
  pgliteReady: Promise.resolve(),
  pool: {
    query: async (statement: string, params?: (string | number)[]) =>
      params ? pg.query(statement, params) : (await pg.exec(statement)).at(-1),
  },
}));

const logger = createEndpointLogger(false, defaultLocale);
const accountant = crypto.randomUUID();
const viewer = crypto.randomUUID();
const outsider = crypto.randomUUID();
const at = (date: string): Date => new Date(`${date}T00:00:00Z`);

beforeAll(async () => {
  const { DatabaseMigrationRepository } =
    await import("next-vibe/database/migrate/repository");
  const { scopedTranslation } = await import("next-vibe/database/migrate/i18n");
  const migrated = await DatabaseMigrationRepository.runMigrations(
    scopedTranslation.scopedT(defaultLocale).t,
    logger,
  );
  expect(migrated.success, migrated.success ? "" : migrated.message).toBe(true);
  if (migrated.success) {
    expect(migrated.data.migrationsRun).toBeGreaterThan(0);
  }
  await database.insert(users).values(
    [accountant, viewer, outsider].map((id) => ({
      id,
      email: `${id}@example.invalid`,
      password: "fixture",
      privateName: "Fixture",
      publicName: "Fixture",
      locale: defaultLocale,
    })),
  );
}, 120_000);

afterAll(async () => {
  await pg.close();
});

async function company(country: string, owner = accountant): Promise<string> {
  const companyId = crypto.randomUUID();
  await database.insert(companies).values({
    id: companyId,
    name: "VAT fixture",
    type: CompanyType.B2B,
    currency: "EUR",
    country,
    ownerUserId: owner,
  });
  await database.insert(companyMembers).values([
    { companyId, userId: owner, role: CompanyMemberRole.ACCOUNTANT },
    { companyId, userId: viewer, role: CompanyMemberRole.VIEWER },
  ]);
  return companyId;
}

async function prepare(companyId: string, period: string, user = accountant) {
  const { VatReturnRepository } = await import("./repository");
  return VatReturnRepository.prepare(
    { companyId, period },
    user,
    logger,
    defaultLocale,
  );
}

it("reconciles an approved balanced bill, flags a synthetic three-way VAT difference and scopes it by company and period", async () => {
  const { makeVatAccounts, seedVatBill, readBillLedger } =
    await import("./reconciliation-fixture");
  const { BillApproveRepository } =
    await import("@/payment/bill/[billId]/approve/repository");
  const companyId = await company("SK");
  const otherCompany = await company("SK", outsider);
  const nov = await makeVatAccounts(
    companyId,
    at("2026-11-01"),
    at("2026-11-30"),
  );
  const foreign = await makeVatAccounts(
    otherCompany,
    at("2026-11-01"),
    at("2026-11-30"),
  );
  const [outsidePeriod] = await database
    .insert(accountingPeriods)
    .values({
      companyId,
      name: "December",
      startDate: at("2026-12-01"),
      endDate: at("2026-12-31"),
    })
    .returning({ id: accountingPeriods.id });
  expect(outsidePeriod).toBeDefined();
  if (!outsidePeriod) {
    return;
  }
  const good = await seedVatBill({
    companyId,
    date: at("2026-11-01"),
    number: "MATCH",
  });
  const bad = await seedVatBill({
    companyId,
    date: new Date("2026-11-30T23:59:59Z"),
    number: "REVIEW",
    recorded: 20,
    posted: 21,
    accounts: nov,
  });
  await seedVatBill({
    companyId,
    date: at("2026-12-01"),
    number: "OTHER-MONTH",
    recorded: 16,
    posted: 17,
    accounts: { ...nov, period: outsidePeriod.id },
  });
  await seedVatBill({
    companyId: otherCompany,
    date: at("2026-11-02"),
    number: "OTHER-TENANT",
    recorded: 11,
    posted: 12,
    accounts: foreign,
  });
  const approve = (userId: string) =>
    BillApproveRepository.approveBill(
      userId,
      { billId: good.id },
      logger,
      defaultLocale,
      { expectedStatus: BillStatus.RECEIVED },
    );
  expect(await approve(viewer)).toMatchObject({
    success: false,
    errorType: ErrorResponseTypes.FORBIDDEN,
  });
  expect(await approve(outsider)).toMatchObject({
    success: false,
    errorType: ErrorResponseTypes.FORBIDDEN,
  });
  const approvals = await Promise.all([
    approve(accountant),
    approve(accountant),
  ]);
  expect(approvals.filter(({ success }) => success)).toHaveLength(1);
  expect(approvals.find(({ success }) => !success)).toMatchObject({
    errorType: ErrorResponseTypes.CONFLICT,
  });
  expect(await readBillLedger(companyId, good.id)).toMatchObject([
    {
      periodId: nov.period,
      subtype: AccountSubtype.ACCOUNTS_PAYABLE,
      type: LineType.CREDIT,
      amount: 123,
    },
    {
      periodId: nov.period,
      subtype: AccountSubtype.VAT_RECEIVABLE,
      type: LineType.DEBIT,
      amount: 23,
    },
    {
      periodId: nov.period,
      subtype: AccountSubtype.OPEX,
      type: LineType.DEBIT,
      amount: 100,
    },
  ]);
  expect(await readBillLedger(companyId, bad.id)).toMatchObject([
    {
      periodId: nov.period,
      subtype: AccountSubtype.ACCOUNTS_PAYABLE,
      type: LineType.CREDIT,
      amount: 120,
    },
    {
      periodId: nov.period,
      subtype: AccountSubtype.VAT_RECEIVABLE,
      type: LineType.DEBIT,
      amount: 21,
    },
    {
      periodId: nov.period,
      subtype: AccountSubtype.OPEX,
      type: LineType.DEBIT,
      amount: 99,
    },
  ]);
  const report = await prepare(companyId, "2026-11");
  expect(report.success, report.success ? "" : report.message).toBe(true);
  if (!report.success) {
    return;
  }
  expect(report.data).toMatchObject({
    filingFormat: "SK_DPH",
    reconciliation: {
      profileAvailable: true,
      checked: 2,
      affected: 1,
      totals: [{ currency: "EUR", source: 3, input: 2, output: 0 }],
      findings: [
        {
          sourceId: bad.id,
          reference: "REVIEW",
          lineId: bad.lineId,
          journalEntryId: bad.entryId,
          kind: "source",
          expected: 23,
          actual: 20,
        },
        {
          sourceId: bad.id,
          reference: "REVIEW",
          lineId: null,
          journalEntryId: bad.entryId,
          kind: "input",
          expected: 23,
          actual: 21,
        },
      ],
    },
  });
  expect(await prepare(companyId, "2026-12")).toMatchObject({
    success: true,
    data: {
      reconciliation: {
        checked: 1,
        findings: [{ reference: "OTHER-MONTH" }, { reference: "OTHER-MONTH" }],
      },
    },
  });
  expect(await prepare(otherCompany, "2026-11")).toMatchObject({
    success: false,
    errorType: ErrorResponseTypes.FORBIDDEN,
  });
  expect(await prepare(companyId, "2026-11", viewer)).toMatchObject({
    success: false,
    errorType: ErrorResponseTypes.FORBIDDEN,
  });
});

it("uses the historical rate for credit notes and shows a wrong-side output leg as one difference", async () => {
  const { makeVatAccounts } = await import("./reconciliation-fixture");
  const companyId = await company("SK");
  const accounts = await makeVatAccounts(
    companyId,
    at("2024-12-01"),
    at("2025-01-31"),
  );
  const issuer: PartySnapshot = {
    name: "Example Issuer",
    country: "SK",
    addressLine1: null,
    addressLine2: null,
    city: null,
    postalCode: null,
    registrationNumber: null,
    taxId: null,
    vatNumber: null,
    email: null,
  };
  const legal: LegalSnapshot = {
    version: 1,
    country: "SK",
    regime: CompanyTaxRegime.STANDARD,
    treatment: VatTreatment.DOMESTIC,
    issueDate: "2024-12-31",
    supplyDate: "2024-12-31",
    issuer,
    customer: null,
    notes: [],
  };
  const original = crypto.randomUUID();
  const credit = crypto.randomUUID();
  const originalEntry = crypto.randomUUID();
  const creditEntry = crypto.randomUUID();
  const reversalEntry = crypto.randomUUID();
  await database.insert(paymentInvoices).values([
    {
      id: original,
      companyId,
      providerInvoiceId: "INV-FIXTURE",
      invoiceNumber: "INV-FIXTURE",
      amount: "120.01",
      status: InvoiceStatus.VOID,
      currency: "EUR",
      journalEntryId: originalEntry,
      metadata: { legal, lineSettlement: "line-cent-v1" },
    },
    {
      id: credit,
      companyId,
      providerInvoiceId: "CN-FIXTURE",
      invoiceNumber: "CN-FIXTURE",
      amount: "-120.01",
      status: InvoiceStatus.OPEN,
      currency: "EUR",
      journalEntryId: creditEntry,
      metadata: { originalInvoiceId: original },
    },
  ]);
  await database.insert(paymentInvoiceLines).values([
    {
      invoiceId: original,
      description: "Original line",
      quantity: 1,
      unitPrice: 100.005,
      taxRate: 0.2,
      taxAmount: 20,
      lineTotal: 120.01,
    },
    {
      invoiceId: credit,
      description: "Credited line",
      quantity: 1,
      unitPrice: -100.005,
      taxRate: 20,
      taxAmount: -20,
      lineTotal: -120.01,
    },
  ]);
  await database.insert(journalEntries).values([
    {
      id: originalEntry,
      companyId,
      periodId: accounts.period,
      entryNumber: "J-INV",
      description: "Original",
      date: at("2024-12-31"),
      sourceType: JournalSourceType.AR_INVOICE,
      sourceId: original,
      status: JournalEntryStatus.REVERSED,
      reversedById: reversalEntry,
    },
    {
      id: creditEntry,
      companyId,
      periodId: accounts.period,
      entryNumber: "J-CN",
      description: "Credit",
      date: at("2025-01-01"),
      sourceType: JournalSourceType.AR_INVOICE,
      sourceId: credit,
      status: JournalEntryStatus.POSTED,
    },
    {
      id: reversalEntry,
      companyId,
      periodId: accounts.period,
      entryNumber: "J-REV",
      description: "Reversal",
      date: at("2025-01-02"),
      sourceType: JournalSourceType.AR_INVOICE,
      status: JournalEntryStatus.POSTED,
      reversalOfId: originalEntry,
    },
  ]);
  await database.insert(journalEntryLines).values([
    {
      journalEntryId: originalEntry,
      accountId: accounts.output,
      type: LineType.CREDIT,
      amount: 20,
      currency: "EUR",
    },
    {
      journalEntryId: creditEntry,
      accountId: accounts.output,
      type: LineType.DEBIT,
      amount: 20,
      currency: "EUR",
    },
    {
      journalEntryId: creditEntry,
      accountId: accounts.revenue,
      type: LineType.DEBIT,
      amount: 100.01,
      currency: "EUR",
    },
    {
      journalEntryId: creditEntry,
      accountId: accounts.receivable,
      type: LineType.CREDIT,
      amount: 120.01,
      currency: "EUR",
    },
    {
      journalEntryId: reversalEntry,
      accountId: accounts.output,
      type: LineType.DEBIT,
      amount: 19,
      currency: "EUR",
    },
  ]);
  expect(await prepare(companyId, "2024-12")).toMatchObject({
    success: true,
    data: { reconciliation: { checked: 1, affected: 0 } },
  });
  expect(await prepare(companyId, "2025-01")).toMatchObject({
    success: true,
    data: {
      reconciliation: {
        checked: 2,
        affected: 1,
        totals: [{ currency: "EUR", source: 0, input: 0, output: 1 }],
        findings: [
          {
            reason: "reversalAmount",
            sourceId: original,
            journalEntryId: reversalEntry,
            reversal: true,
            expected: -20,
            actual: -19,
          },
        ],
      },
    },
  });

  await database
    .update(journalEntryLines)
    .set({ type: LineType.CREDIT })
    .where(
      and(
        eq(journalEntryLines.journalEntryId, creditEntry),
        eq(journalEntryLines.accountId, accounts.output),
      ),
    );
  await database
    .update(journalEntryLines)
    .set({ amount: 80.01 })
    .where(
      and(
        eq(journalEntryLines.journalEntryId, creditEntry),
        eq(journalEntryLines.accountId, accounts.receivable),
      ),
    );
  expect(await prepare(companyId, "2025-01")).toMatchObject({
    success: true,
    data: {
      reconciliation: {
        checked: 2,
        affected: 2,
        totals: [{ currency: "EUR", source: 0, input: 0, output: 41 }],
        findings: [
          {
            reason: "postedAmount",
            source: "creditNote",
            sourceId: credit,
            journalEntryId: creditEntry,
            kind: "output",
            expected: -20,
            actual: 20,
          },
          {
            reason: "reversalAmount",
            sourceId: original,
            journalEntryId: reversalEntry,
            reversal: true,
            expected: -20,
            actual: -19,
          },
        ],
      },
    },
  });
});

it("nets offsetting bill VAT legs and reports an inverted input leg as one difference", async () => {
  const { makeVatAccounts, readBillLedger, seedVatBill } =
    await import("./reconciliation-fixture");
  const companyId = await company("SK");
  const accounts = await makeVatAccounts(
    companyId,
    at("2026-11-01"),
    at("2026-11-30"),
  );
  const bill = await seedVatBill({
    companyId,
    date: at("2026-11-10"),
    number: "BILL-VAT-POLARITY",
    posted: 23,
    accounts,
  });
  const journalEntryId = bill.entryId;
  expect(journalEntryId).not.toBeNull();
  if (!journalEntryId) {
    return;
  }
  const taxLeg = and(
    eq(journalEntryLines.journalEntryId, journalEntryId),
    eq(journalEntryLines.accountId, accounts.input),
  );
  await database.update(journalEntryLines).set({ amount: 25 }).where(taxLeg);
  const [offset] = await database
    .insert(journalEntryLines)
    .values({
      journalEntryId,
      accountId: accounts.input,
      type: LineType.CREDIT,
      amount: 2,
      currency: "EUR",
    })
    .returning({ id: journalEntryLines.id });
  expect(offset).toBeDefined();
  if (!offset) {
    return;
  }
  expect(await prepare(companyId, "2026-11")).toMatchObject({
    success: true,
    data: {
      reconciliation: { checked: 1, affected: 0, totals: [], findings: [] },
    },
  });

  await database
    .delete(journalEntryLines)
    .where(eq(journalEntryLines.id, offset.id));
  await database
    .update(journalEntryLines)
    .set({ type: LineType.CREDIT, amount: 23 })
    .where(taxLeg);
  await database
    .update(journalEntryLines)
    .set({ amount: 146 })
    .where(
      and(
        eq(journalEntryLines.journalEntryId, journalEntryId),
        eq(journalEntryLines.accountId, accounts.expense),
      ),
    );
  expect(await readBillLedger(companyId, bill.id)).toMatchObject([
    {
      subtype: AccountSubtype.ACCOUNTS_PAYABLE,
      type: LineType.CREDIT,
      amount: 123,
    },
    {
      subtype: AccountSubtype.VAT_RECEIVABLE,
      type: LineType.CREDIT,
      amount: 23,
    },
    { subtype: AccountSubtype.OPEX, type: LineType.DEBIT, amount: 146 },
  ]);
  expect(await prepare(companyId, "2026-11")).toMatchObject({
    success: true,
    data: {
      reconciliation: {
        checked: 1,
        affected: 1,
        totals: [{ currency: "EUR", source: 0, input: 46, output: 0 }],
        findings: [
          {
            reason: "postedAmount",
            sourceId: bill.id,
            journalEntryId,
            kind: "input",
            expected: 23,
            actual: -23,
          },
        ],
      },
    },
  });
});

it("keeps gross non-deductible VAT and self-assessed output VAT separate on German small-business drafts", async () => {
  const { makeVatAccounts, seedVatBill } =
    await import("./reconciliation-fixture");
  const companyId = await company("DE");
  const accounts = await makeVatAccounts(
    companyId,
    at("2026-10-01"),
    at("2026-12-31"),
  );
  await database.insert(companyTaxRegimes).values({
    companyId,
    regime: CompanyTaxRegime.DE_SMALL_BUSINESS,
    effectiveFrom: "2026-01-01",
  });
  const charge = await seedVatBill({
    companyId,
    date: at("2026-11-30"),
    country: "DE",
    number: "SELF-ASSESS",
    rate: 0,
    recorded: 0,
  });
  const id = crypto.randomUUID();
  await database.insert(journalEntries).values({
    id,
    companyId,
    periodId: accounts.period,
    entryNumber: "SELF-ASSESS",
    description: "Reverse charge",
    date: at("2026-11-30"),
    sourceType: JournalSourceType.AP_BILL,
    sourceId: charge.id,
    status: JournalEntryStatus.POSTED,
  });
  await database
    .update(paymentBills)
    .set({
      journalEntryId: id,
      status: BillStatus.APPROVED,
      metadata: {
        inputVatDeductible: false,
        reverseCharge: {
          base: 100,
          amount: 19,
          eurBase: 100,
          eurAmount: 19,
          ratePercent: 19,
          scope: "eu",
          taxDate: "2026-12-01",
        },
      },
    })
    .where(eq(paymentBills.id, charge.id));
  await database.insert(journalEntryLines).values([
    {
      journalEntryId: id,
      accountId: accounts.expense,
      type: LineType.DEBIT,
      amount: 118,
      currency: "EUR",
    },
    {
      journalEntryId: id,
      accountId: accounts.payable,
      type: LineType.CREDIT,
      amount: 100,
      currency: "EUR",
    },
    {
      journalEntryId: id,
      accountId: accounts.output,
      type: LineType.CREDIT,
      amount: 18,
      currency: "EUR",
    },
  ]);
  expect(await prepare(companyId, "2026-11")).toMatchObject({
    success: true,
    data: {
      filingFormat: "DE_EUR_SMALL_BUSINESS",
      reconciliation: { checked: 0, findings: [] },
    },
  });
  expect(await prepare(companyId, "2026-12")).toMatchObject({
    success: true,
    data: {
      filingFormat: "DE_USTVA",
      reconciliation: {
        checked: 1,
        affected: 1,
        totals: [{ currency: "EUR", source: 0, input: 0, output: 1 }],
        findings: [
          {
            sourceId: charge.id,
            kind: "output",
            expected: 19,
            actual: 18,
            taxDate: "2026-12-01",
          },
        ],
      },
    },
  });
});

it("reports invalid dated rates and unavailable evidence without inventing a tax amount", async () => {
  const { makeVatAccounts, seedVatBill } =
    await import("./reconciliation-fixture");
  const companyId = await company("AT");
  const accounts = await makeVatAccounts(
    companyId,
    at("2026-11-01"),
    at("2026-11-30"),
  );
  await seedVatBill({
    companyId,
    date: at("2026-11-02"),
    country: "AT",
    number: "INVALID-RATE",
    rate: 0.23,
    posted: 23,
    accounts,
  });
  const missing = await seedVatBill({
    companyId,
    date: at("2026-11-03"),
    country: "AT",
    number: "MISSING-POST",
    rate: 0.2,
    recorded: 20,
  });
  await database
    .update(paymentBills)
    .set({ status: BillStatus.APPROVED })
    .where(eq(paymentBills.id, missing.id));
  // A paid bill attached to its already booked bank payment has no posting
  // of its own by design and is not a finding.
  const evidenceOnly = await seedVatBill({
    companyId,
    date: at("2026-11-04"),
    country: "AT",
    number: "BANK-EVIDENCE",
    rate: 0,
    recorded: 0,
  });
  await database
    .update(paymentBills)
    .set({
      status: BillStatus.PAID,
      metadata: {
        settledByExistingBooking: { bankStatementLineId: crypto.randomUUID() },
      },
    })
    .where(eq(paymentBills.id, evidenceOnly.id));
  expect(await prepare(companyId, "2026-11")).toMatchObject({
    success: true,
    data: {
      filingFormat: "AT_UVA",
      reconciliation: {
        checked: 2,
        affected: 2,
        totals: [],
        findings: [
          { reason: "unresolvedRate", reference: "INVALID-RATE" },
          { reason: "missingPosting", reference: "MISSING-POST" },
          { reason: "missingHistory", reference: "MISSING-POST" },
        ],
      },
    },
  });
  const generic = await company("NZ");
  expect(await prepare(generic, "2026-11")).toMatchObject({
    success: true,
    data: {
      filingFormat: "GENERIC_VAT",
      reconciliation: { profileAvailable: false, checked: 0, findings: [] },
    },
  });
});

it("accepts 0% small-business invoices without a legal snapshot and compares a replaced posting through its replacement", async () => {
  const { makeVatAccounts } = await import("./reconciliation-fixture");
  const companyId = await company("DE");
  const accounts = await makeVatAccounts(
    companyId,
    at("2026-01-01"),
    at("2026-12-31"),
  );
  await database.insert(companyTaxRegimes).values({
    companyId,
    regime: CompanyTaxRegime.DE_SMALL_BUSINESS,
    effectiveFrom: "2025-01-01",
  });
  const chain = crypto.randomUUID();
  const plain = crypto.randomUUID();
  const taxed = crypto.randomUUID();
  const original = crypto.randomUUID();
  const reversal = crypto.randomUUID();
  const replacement = crypto.randomUUID();
  const plainEntry = crypto.randomUUID();
  const taxedEntry = crypto.randomUUID();
  // Shape of invoices booked from accounting evidence before legal
  // snapshots existed: only the exemption notice is stored.
  const metadata = {
    taxExemptionNotice: "Gemäß § 19 UStG wird keine Umsatzsteuer berechnet.",
  };
  await database.insert(paymentInvoices).values([
    {
      id: chain,
      companyId,
      providerInvoiceId: "INV-CHAIN",
      invoiceNumber: "INV-CHAIN",
      amount: "8.00",
      status: InvoiceStatus.PAID,
      currency: "EUR",
      journalEntryId: replacement,
      metadata,
    },
    {
      id: plain,
      companyId,
      providerInvoiceId: "INV-PLAIN",
      invoiceNumber: "INV-PLAIN",
      amount: "20.00",
      status: InvoiceStatus.PAID,
      currency: "EUR",
      journalEntryId: plainEntry,
      metadata,
    },
    {
      id: taxed,
      companyId,
      providerInvoiceId: "INV-TAXED",
      invoiceNumber: "INV-TAXED",
      amount: "9.52",
      status: InvoiceStatus.PAID,
      currency: "EUR",
      journalEntryId: taxedEntry,
      metadata,
    },
  ]);
  await database.insert(paymentInvoiceLines).values([
    {
      invoiceId: chain,
      description: "Subscription (monthly)",
      quantity: 1,
      unitPrice: 8,
      taxRate: 0,
      taxAmount: 0,
      lineTotal: 8,
    },
    {
      invoiceId: plain,
      description: "Subscription (monthly)",
      quantity: 1,
      unitPrice: 20,
      taxRate: 0,
      taxAmount: 0,
      lineTotal: 20,
    },
    {
      invoiceId: taxed,
      description: "Subscription (monthly)",
      quantity: 1,
      unitPrice: 8,
      taxRate: 0.19,
      taxAmount: 1.52,
      lineTotal: 9.52,
    },
  ]);
  const entry = (
    id: string,
    entryNumber: string,
    date: string,
    extra: Partial<typeof journalEntries.$inferInsert>,
  ): typeof journalEntries.$inferInsert => ({
    id,
    companyId,
    periodId: accounts.period,
    entryNumber,
    description: "Subscription (monthly)",
    date: at(date),
    sourceType: JournalSourceType.AR_INVOICE,
    status: JournalEntryStatus.POSTED,
    ...extra,
  });
  await database.insert(journalEntries).values([
    entry(original, "JE-1", "2026-02-01", {
      sourceId: chain,
      status: JournalEntryStatus.REVERSED,
      reversedById: reversal,
    }),
    entry(reversal, "JE-2", "2026-02-01", { reversalOfId: original }),
    entry(replacement, "JE-3", "2026-02-01", { sourceId: chain }),
    entry(plainEntry, "JE-4", "2026-03-01", { sourceId: plain }),
    entry(taxedEntry, "JE-5", "2026-04-01", { sourceId: taxed }),
  ]);
  const leg = (
    journalEntryId: string,
    accountId: string,
    type: typeof LineType.DEBIT | typeof LineType.CREDIT,
    amount: number,
  ): typeof journalEntryLines.$inferInsert => ({
    journalEntryId,
    accountId,
    type,
    amount,
    currency: "EUR",
  });
  await database
    .insert(journalEntryLines)
    .values([
      leg(original, accounts.receivable, LineType.DEBIT, 8),
      leg(original, accounts.payable, LineType.CREDIT, 8),
      leg(reversal, accounts.receivable, LineType.CREDIT, 8),
      leg(reversal, accounts.payable, LineType.DEBIT, 8),
      leg(replacement, accounts.receivable, LineType.DEBIT, 8),
      leg(replacement, accounts.revenue, LineType.CREDIT, 8),
      leg(plainEntry, accounts.receivable, LineType.DEBIT, 20),
      leg(plainEntry, accounts.revenue, LineType.CREDIT, 20),
      leg(taxedEntry, accounts.receivable, LineType.DEBIT, 9.52),
      leg(taxedEntry, accounts.revenue, LineType.CREDIT, 8),
      leg(taxedEntry, accounts.output, LineType.CREDIT, 1.52),
    ]);
  const report = await prepare(companyId, "2026");
  expect(report.success, report.success ? "" : report.message).toBe(true);
  if (!report.success) {
    return;
  }
  const { reconciliation } = report.data;
  expect(reconciliation).toMatchObject({ checked: 5, affected: 1 });
  expect(
    reconciliation.findings.map(({ reason, reference, kind }) => ({
      reason,
      reference,
      kind,
    })),
  ).toEqual([
    { reason: "unresolvedRate", reference: "INV-TAXED", kind: "review" },
    { reason: "sourceAmount", reference: "INV-TAXED", kind: "source" },
    { reason: "postedAmount", reference: "INV-TAXED", kind: "output" },
  ]);

  // A reversal that does not mirror the reversed posting stays a finding.
  await database
    .update(journalEntryLines)
    .set({ accountId: accounts.output })
    .where(
      and(
        eq(journalEntryLines.journalEntryId, reversal),
        eq(journalEntryLines.accountId, accounts.payable),
      ),
    );
  expect(await prepare(companyId, "2026")).toMatchObject({
    success: true,
    data: {
      reconciliation: {
        checked: 5,
        affected: 2,
        findings: [
          {
            reason: "reversalAmount",
            sourceId: chain,
            journalEntryId: reversal,
            reversal: true,
            kind: "output",
            expected: 0,
            actual: -8,
          },
          { reason: "unresolvedRate", reference: "INV-TAXED" },
          { reason: "sourceAmount", reference: "INV-TAXED" },
          { reason: "postedAmount", reference: "INV-TAXED" },
        ],
      },
    },
  });
});

it("leaves opening-balance anchors and their reversals out of the VAT check", async () => {
  const { makeVatAccounts } = await import("./reconciliation-fixture");
  const companyId = await company("DE");
  const accounts = await makeVatAccounts(
    companyId,
    at("2026-01-01"),
    at("2026-12-31"),
  );
  const invoice = crypto.randomUUID();
  const bill = crypto.randomUUID();
  const removedBill = crypto.randomUUID();
  const invoiceAnchor = crypto.randomUUID();
  const billAnchor = crypto.randomUUID();
  const removedAnchor = crypto.randomUUID();
  const removedReversal = crypto.randomUUID();
  const openingItem = { importId: crypto.randomUUID() };
  await database.insert(paymentInvoices).values({
    id: invoice,
    companyId,
    providerInvoiceId: "OLD-INV-1",
    invoiceNumber: "OLD-INV-1",
    amount: "120.00",
    status: InvoiceStatus.OPEN,
    currency: "EUR",
    journalEntryId: invoiceAnchor,
    metadata: { openingItem },
  });
  await database.insert(paymentBills).values({
    id: bill,
    companyId,
    supplierName: "Old Supplier",
    billNumber: "OLD-BILL-1",
    billDate: at("2025-12-15"),
    currency: "EUR",
    subtotal: 80,
    taxAmount: 0,
    total: 80,
    status: BillStatus.APPROVED,
    journalEntryId: billAnchor,
    metadata: { openingItem },
  });
  const entry = (
    id: string,
    entryNumber: string,
    sourceType: typeof JournalSourceType.AR_INVOICE | typeof JournalSourceType.AP_BILL,
    sourceId: string,
    extra: Partial<typeof journalEntries.$inferInsert> = {},
  ): typeof journalEntries.$inferInsert => ({
    id,
    companyId,
    periodId: accounts.period,
    entryNumber,
    description: "Opening item",
    date: at("2026-01-01"),
    sourceType,
    sourceId,
    status: JournalEntryStatus.POSTED,
    ...extra,
  });
  // The removed bill's anchor was reversed with the import; the bill row is gone.
  await database.insert(journalEntries).values([
    entry(invoiceAnchor, "JE-OB-1", JournalSourceType.AR_INVOICE, invoice),
    entry(billAnchor, "JE-OB-2", JournalSourceType.AP_BILL, bill),
    entry(removedAnchor, "JE-OB-3", JournalSourceType.AP_BILL, removedBill, {
      status: JournalEntryStatus.REVERSED,
      reversedById: removedReversal,
    }),
    entry(removedReversal, "JE-OB-4", JournalSourceType.AP_BILL, removedBill, {
      reversalOfId: removedAnchor,
      date: at("2026-02-10"),
    }),
  ]);
  const both = (
    journalEntryId: string,
    accountId: string,
    amount: number,
  ): (typeof journalEntryLines.$inferInsert)[] =>
    [LineType.DEBIT, LineType.CREDIT].map((type) => ({
      journalEntryId,
      accountId,
      type,
      amount,
      currency: "EUR",
    }));
  await database
    .insert(journalEntryLines)
    .values([
      ...both(invoiceAnchor, accounts.receivable, 120),
      ...both(billAnchor, accounts.payable, 80),
      ...both(removedAnchor, accounts.payable, 50),
      ...both(removedReversal, accounts.payable, 50),
    ]);
  for (const period of ["2026-01", "2026-02"]) {
    const report = await prepare(companyId, period);
    expect(report.success, report.success ? "" : report.message).toBe(true);
    if (report.success) {
      expect(report.data.reconciliation).toMatchObject({
        checked: 0,
        affected: 0,
      });
    }
  }
});

it("checks expense report input VAT against the posting and shows it on the DE return", async () => {
  const { makeVatAccounts } = await import("./reconciliation-fixture");
  const { hrEmployees } = await import("@/hr/db");
  const { expenseLines, expenseReports } = await import("@/expenses/db");
  const { ExpenseReportStatus } = await import("@/expenses/enum");
  const companyId = await company("DE");
  const accounts = await makeVatAccounts(
    companyId,
    at("2026-01-01"),
    at("2026-12-31"),
  );
  const employee = crypto.randomUUID();
  await database
    .insert(hrEmployees)
    .values({ id: employee, companyId, name: "Fixture Employee" });
  const report = async (
    number: string,
    posted: number,
  ): Promise<void> => {
    const reportId = crypto.randomUUID();
    const entryId = crypto.randomUUID();
    await database.insert(journalEntries).values({
      id: entryId,
      companyId,
      periodId: accounts.period,
      entryNumber: `JE-${number}`,
      description: "Expense report",
      date: at("2026-03-10"),
      sourceType: JournalSourceType.EXPENSE_REPORT,
      sourceId: reportId,
      status: JournalEntryStatus.POSTED,
    });
    await database.insert(journalEntryLines).values([
      {
        journalEntryId: entryId,
        accountId: accounts.expense,
        type: LineType.DEBIT,
        amount: 150,
        currency: "EUR",
      },
      {
        journalEntryId: entryId,
        accountId: accounts.input,
        type: LineType.DEBIT,
        amount: posted,
        currency: "EUR",
      },
      {
        journalEntryId: entryId,
        accountId: accounts.payable,
        type: LineType.CREDIT,
        amount: 150 + posted,
        currency: "EUR",
      },
    ]);
    await database.insert(expenseReports).values({
      id: reportId,
      companyId,
      employeeId: employee,
      reportNumber: number,
      title: "Trip",
      status: ExpenseReportStatus.POSTED,
      currency: "EUR",
      total: "172.50",
      taxAmount: "22.50",
      reimbursableTotal: "172.50",
      journalEntryId: entryId,
    });
    await database.insert(expenseLines).values([
      {
        reportId,
        expenseDate: "2026-03-05",
        description: "Hotel",
        amount: "119",
        taxRate: "19",
        taxAmount: "19",
      },
      {
        reportId,
        expenseDate: "2026-03-05",
        description: "Train",
        amount: "53.5",
        taxRate: "7",
        taxAmount: "3.5",
      },
    ]);
  };
  await report("EXP-OK", 22.5);
  await report("EXP-GAP", 20);

  const prepared = await prepare(companyId, "2026-03");
  expect(prepared.success, prepared.success ? "" : prepared.message).toBe(
    true,
  );
  if (!prepared.success) {
    return;
  }
  expect(prepared.data.reconciliation).toMatchObject({
    checked: 2,
    affected: 1,
    findings: [
      {
        source: "expenseReport",
        reference: "EXP-GAP",
        reason: "postedAmount",
        kind: "input",
        expected: 22.5,
        actual: 20,
      },
    ],
  });
  // Kz 66 (deductible input VAT) carries both reports' receipt VAT.
  expect(prepared.data.lines).toEqual(
    expect.arrayContaining([expect.objectContaining({ line: "Kz 66", amount: 45 })]),
  );
});

it("checks supplier credit notes: input VAT taken back and the reverse charge inverted (M10)", async () => {
  const { makeVatAccounts } = await import("./reconciliation-fixture");
  const { vendorCreditNotes } = await import("@/payment/vendor-credit/db");
  const { VendorCreditStatus } = await import("@/payment/vendor-credit/enum");
  const companyId = await company("DE");
  const accounts = await makeVatAccounts(
    companyId,
    at("2026-01-01"),
    at("2026-12-31"),
  );
  const note = async (
    number: string,
    legs: {
      account: string;
      type: (typeof LineType)[keyof typeof LineType];
      amount: number;
    }[],
    metadata: Record<string, boolean | { eurAmount: number }>,
    taxAmount: number,
  ): Promise<string> => {
    const noteId = crypto.randomUUID();
    const entryId = crypto.randomUUID();
    await database.insert(journalEntries).values({
      id: entryId,
      companyId,
      periodId: accounts.period,
      entryNumber: `JE-${number}`,
      description: "Supplier credit note",
      date: at("2026-03-12"),
      sourceType: JournalSourceType.AP_CREDIT_NOTE,
      sourceId: noteId,
      status: JournalEntryStatus.POSTED,
    });
    await database.insert(journalEntryLines).values(
      legs.map((leg, index) => ({
        journalEntryId: entryId,
        accountId: leg.account,
        type: leg.type,
        amount: leg.amount,
        currency: "EUR",
        sortOrder: index,
      })),
    );
    await database.insert(vendorCreditNotes).values({
      id: noteId,
      companyId,
      supplierName: "Fixture supplier",
      creditNoteNumber: number,
      issueDate: at("2026-03-12"),
      currency: "EUR",
      status: VendorCreditStatus.POSTED,
      subtotal: 50,
      taxAmount,
      total: 50 + taxAmount,
      journalEntryId: entryId,
      metadata,
    });
    return noteId;
  };
  const okId = await note(
    "CN-OK",
    [
      { account: accounts.payable, type: LineType.DEBIT, amount: 59.5 },
      { account: accounts.expense, type: LineType.CREDIT, amount: 50 },
      { account: accounts.input, type: LineType.CREDIT, amount: 9.5 },
    ],
    { inputVatDeductible: true },
    9.5,
  );
  await note(
    "CN-GAP",
    [
      { account: accounts.payable, type: LineType.DEBIT, amount: 59.5 },
      { account: accounts.expense, type: LineType.CREDIT, amount: 50.5 },
      { account: accounts.input, type: LineType.CREDIT, amount: 9 },
    ],
    { inputVatDeductible: true },
    9.5,
  );
  // Reverse charge credited: output VAT down 9.50, deductible input too.
  await note(
    "CN-RC",
    [
      { account: accounts.payable, type: LineType.DEBIT, amount: 50 },
      { account: accounts.expense, type: LineType.CREDIT, amount: 50 },
      { account: accounts.output, type: LineType.DEBIT, amount: 9.5 },
      { account: accounts.input, type: LineType.CREDIT, amount: 9.5 },
    ],
    { inputVatDeductible: true, reverseCharge: { eurAmount: 9.5 } },
    0,
  );
  // An FX settlement of an allocation shares the source but has no VAT.
  const settlement = crypto.randomUUID();
  await database.insert(journalEntries).values({
    id: settlement,
    companyId,
    periodId: accounts.period,
    entryNumber: "JE-FX",
    description: "FX settlement",
    date: at("2026-03-20"),
    sourceType: JournalSourceType.AP_CREDIT_NOTE,
    sourceId: okId,
    status: JournalEntryStatus.POSTED,
  });

  const prepared = await prepare(companyId, "2026-03");
  expect(prepared.success, prepared.success ? "" : prepared.message).toBe(
    true,
  );
  if (!prepared.success) {
    return;
  }
  expect(prepared.data.reconciliation).toMatchObject({
    checked: 3,
    affected: 1,
    findings: [
      {
        source: "supplierCreditNote",
        reference: "CN-GAP",
        reason: "postedAmount",
        kind: "input",
        expected: -9.5,
        actual: -9,
      },
    ],
  });
});

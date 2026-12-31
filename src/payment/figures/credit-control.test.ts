/** The tiles count what the three credit control lists show. */
import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, it, mock } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import { users } from "next-vibe/identity/user/db";
import { createEndpointLogger } from "next-vibe/logger/server";
import { looseTable } from "next-vibe/tooling/testing/testing-suite/loose-table";

import {
  accountNodes,
  journalEntries,
  journalEntryLines,
} from "@/chart-of-accounts/db";
import { companies, companyMembers } from "@/companies/db";
import { CompanyMemberRole, CompanyType } from "@/companies/enum";
import { BANK_SPLIT_LEDGER_TEST_DDL } from "@/finance/bank/tests/split-ledger-ddl";

import {
  customerCreditLimits,
  invoiceLateChargeDrafts,
  paymentInstalmentPlans,
} from "../credit-control/db";
import { paymentInvoices } from "../db";
import { InvoiceStatus } from "../enum";

const pg = new PGlite();
const testDb = drizzle({ client: pg });
void mock.module("next-vibe/database", () => ({ db: testDb }));

const USER = crypto.randomUUID();
const COMPANY = crypto.randomUUID();
const OTHER = crypto.randomUUID();
const INVOICE = crypto.randomUUID();

/** One customer over the limit, one below, a late instalment and one fee. */
async function fill(companyId: string, invoiceId: string): Promise<void> {
  await pg.query(
    `INSERT INTO payment_invoices (id, company_id, currency, status, amount, due_date, metadata)
     VALUES ($1, $2, 'EUR', $3, 500, '2001-01-01', '{"customerEmail": "late@example.com"}')`,
    [invoiceId, companyId, InvoiceStatus.OPEN],
  );
  await testDb.insert(customerCreditLimits).values([
    {
      companyId,
      customerEmail: "late@example.com",
      currency: "EUR",
      creditLimit: "400",
    },
    {
      companyId,
      customerEmail: "fine@example.com",
      currency: "EUR",
      creditLimit: "400",
    },
  ]);
  await testDb.insert(paymentInstalmentPlans).values({
    companyId,
    invoiceId,
    planNumber: "INST-1",
    currency: "EUR",
    totalAgreedAmount: "500",
    instalments: [
      {
        index: 1,
        dueDate: "2001-02-01",
        amount: "250.00",
        status: "PENDING",
        paidAmount: "0.00",
      },
      {
        index: 2,
        dueDate: "2100-01-01",
        amount: "250.00",
        status: "PENDING",
        paidAmount: "0.00",
      },
    ],
  });
  const fee = {
    companyId,
    invoiceId,
    asOfDate: "2026-01-01",
    daysOverdue: 30,
    principalAmount: "500",
    currency: "EUR",
    regime: "CONTRACTUAL_PERCENT" as const,
    annualInterestRatePercent: "5",
    interestAmount: "2",
    flatRecoveryAmount: "0",
    contractualPenaltyAmount: "0",
    totalChargeAmount: "2",
  };
  await testDb
    .insert(invoiceLateChargeDrafts)
    .values([fee, { ...fee, status: "WAIVED" }]);
}

beforeAll(async () => {
  for (const table of [
    users,
    companies,
    companyMembers,
    accountNodes,
    journalEntries,
    journalEntryLines,
    paymentInvoices,
    customerCreditLimits,
    paymentInstalmentPlans,
    invoiceLateChargeDrafts,
  ]) {
    await pg.exec(looseTable(table));
  }
  await pg.exec(BANK_SPLIT_LEDGER_TEST_DDL);
  await testDb.insert(companies).values({
    id: COMPANY,
    name: "Fixture",
    ownerUserId: USER,
    currency: "EUR",
    type: CompanyType.B2B,
    isActive: true,
  });
  await testDb.insert(companyMembers).values({
    companyId: COMPANY,
    userId: USER,
    role: CompanyMemberRole.VIEWER,
    isActive: true,
  });
  await fill(COMPANY, INVOICE);
  await fill(OTHER, crypto.randomUUID());
});
afterAll(async () => {
  await pg.close();
});

it("counts customers over their limit, late instalments and open fees", async () => {
  const { PaymentFiguresRepository } = await import("./repository");
  const answer = await PaymentFiguresRepository.read(
    { id: USER, roles: [] },
    {
      companyId: COMPANY,
      figures: ["customersOverLimit", "lateInstalments", "lateFeesToApprove"],
    },
    createEndpointLogger(false, "en-US"),
    "en-US",
  );
  if (!answer.success) {
    expect.unreachable(answer.message);
  }
  const { customersOverLimit, lateInstalments, lateFeesToApprove } =
    answer.data;
  expect(
    [customersOverLimit, lateInstalments, lateFeesToApprove].map(
      (figure) => figure?.current.value,
    ),
  ).toEqual([1, 1, 1]);
  expect(answer.data.openInvoices).toBeUndefined();
});

/**
 * Shared harness for the month-of-business workflow tests.
 *
 * A disposable company is created through the real endpoints (company,
 * chart template, accounting period) on the Atlas database, in process via
 * `sendTestRequest`. Every business step afterwards goes through endpoints
 * too; the tests only read rows to find ids. Cleanup removes everything the
 * company owns and is registered before the first write.
 */

import { expect } from "bun:test";
import { sql } from "drizzle-orm";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";

import accountListDefinition from "@/chart-of-accounts/account/list/definition";
import periodCreateDefinition from "@/chart-of-accounts/period/create/definition";
import trialBalanceDefinition from "@/chart-of-accounts/reports/trial-balance/definition";
import setupDefinition from "@/chart-of-accounts/setup/definition";
import companyCreateDefinition from "@/companies/create/definition";
import { CompanyType } from "@/companies/enum";
import type { DATEV_CHARTS } from "@/tax/compliance/profiles";

export const DAY_MS = 86_400_000;

/** YYYY-MM-DD of a date, in UTC like the accounting day helpers. */
export function isoDay(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** Today at 00:00 UTC, the accounting day every business step uses. */
export function todayUtc(): Date {
  return new Date(`${isoDay(new Date())}T00:00:00.000Z`);
}

/** Round to cents, so hand-computed sums compare exactly. */
export function cents(value: number): number {
  return Math.round(value * 100) / 100;
}

/** The step's data, or a failed test that names the step and the error. */
export async function ok<T>(
  step: string,
  pending: Promise<ResponseType<T>>,
): Promise<T> {
  const result = await pending;
  if (!result.success) {
    return expect.unreachable(
      `${step} failed: ${result.errorType.errorKey} ${result.message}${result.cause ? ` (${result.cause.message})` : ""}`,
    );
  }
  return result.data;
}

/** Assert a money value with a message naming the report and both values. */
export function expectAmount(
  report: string,
  actual: number | undefined,
  expected: number,
): void {
  const value = cents(actual ?? Number.NaN);
  expect(
    value === cents(expected)
      ? "ok"
      : `${report}: expected ${cents(expected)}, actual ${value}`,
  ).toBe("ok");
}

export interface WorkflowCompany {
  admin: JwtPrivatePayloadType;
  companyId: string;
  periodId: string;
  periodStart: string;
  periodEnd: string;
  /** Account id per chart code. */
  accounts: Map<string, string>;
  accountId: (code: string) => string;
}

/**
 * Company + chart template + one open period around today, all through the
 * endpoints. `cleanups` gets the delete before anything is written.
 */
export async function createWorkflowCompany(opts: {
  name: string;
  country: "DE" | "XX";
  /** German chart, SKR03 when left out. */
  chart?: (typeof DATEV_CHARTS)[number];
  /** Runs between the company and its chart, for books that are older. */
  beforeChart?: (companyId: string) => Promise<void>;
  cleanups: (() => Promise<void>)[];
}): Promise<WorkflowCompany> {
  const admin = await resolveTestAdminUser();
  let companyId = "";
  opts.cleanups.push(async () => {
    if (companyId) {
      await deleteWorkflowCompany(companyId);
    }
  });
  const created = await ok(
    "companies/create",
    sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: companyCreateDefinition.POST,
      user: admin,
      data: {
        details: {
          name: opts.name,
          type: CompanyType.B2B,
          country: opts.country,
          currency: "EUR",
          vatNumber: opts.country === "DE" ? "DE123456789" : undefined,
          taxId: opts.country === "DE" ? "12/345/67890" : undefined,
          addressLine1: "Example Street 1",
          email: undefined,
          phone: undefined,
          website: undefined,
          postalCode: "10115",
          city: "Example City",
        },
      },
    }),
  );
  companyId = created.result.id;
  await opts.beforeChart?.(companyId);

  const setup = await ok(
    "chart-of-accounts/setup",
    sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: setupDefinition.POST,
      user: admin,
      data: { companyId, country: opts.country, chart: opts.chart },
    }),
  );
  expect(setup.created).toBeGreaterThan(20);

  // One open period from 20 days ago to 20 days ahead: the opening balance
  // goes live on its first day, every business step happens today.
  const now = Date.now();
  const periodStart = isoDay(new Date(now - 20 * DAY_MS));
  const periodEnd = isoDay(new Date(now + 20 * DAY_MS));
  const period = await ok(
    "chart-of-accounts/period/create",
    sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: periodCreateDefinition.POST,
      user: admin,
      data: {
        companyId,
        name: "Workflow month",
        startDate: new Date(periodStart),
        endDate: new Date(periodEnd),
      },
    }),
  );

  const list = await ok(
    "chart-of-accounts/account/list",
    sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: accountListDefinition.GET,
      user: admin,
      data: { companyId, pageSize: 200 },
    }),
  );
  const accounts = new Map(
    list.accounts.map((account) => [account.code, account.id]),
  );
  const accountId = (code: string): string => {
    const id = accounts.get(code);
    return id ?? expect.unreachable(`chart account ${code} missing`);
  };
  return {
    admin,
    companyId,
    periodId: period.id,
    periodStart,
    periodEnd,
    accounts,
    accountId,
  };
}

export interface TrialBalanceView {
  totalDebits: number;
  totalCredits: number;
  isBalanced: boolean;
  /** Debit-positive balance per account code (0 for untouched accounts). */
  balance: (code: string) => number;
  rows: { code: string; debitTotal: number; creditTotal: number }[];
}

/** The trial balance report, keyed by account code (debit positive). */
export async function trialBalance(
  company: WorkflowCompany,
): Promise<TrialBalanceView> {
  const report = await ok(
    "trial balance",
    sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: trialBalanceDefinition.GET,
      user: company.admin,
      data: { companyId: company.companyId, currency: "EUR" },
    }),
  );
  const byCode = new Map(
    report.accounts.map((row) => [
      row.code,
      cents(row.debitTotal - row.creditTotal),
    ]),
  );
  return {
    totalDebits: cents(report.totalDebits ?? Number.NaN),
    totalCredits: cents(report.totalCredits ?? Number.NaN),
    isBalanced: report.isBalanced ?? false,
    balance: (code) => byCode.get(code) ?? 0,
    rows: report.accounts.map((row) => ({
      code: row.code,
      debitTotal: row.debitTotal,
      creditTotal: row.creditTotal,
    })),
  };
}

/**
 * Delete everything a workflow company owns, children first. Safe to call
 * twice. Tables without a company column are reached through their parent.
 */
export async function deleteWorkflowCompany(companyId: string): Promise<void> {
  const byCompany = (table: string): ReturnType<typeof sql.raw> =>
    sql.raw(`delete from ${table} where company_id = '${companyId}'`);
  const statements = [
    sql`delete from vendor_credit_allocations where company_id = ${companyId}`,
    sql`delete from vendor_credit_note_lines where credit_note_id in (select id from vendor_credit_notes where company_id = ${companyId})`,
    byCompany("vendor_credit_notes"),
    sql`delete from bank_statement_line_splits where company_id = ${companyId}`,
    byCompany("bank_statement_lines"),
    byCompany("bank_statements"),
    byCompany("bank_account_reconciliation_settings"),
    sql`delete from sales_order_invoices where order_id in (select id from sales_orders where company_id = ${companyId})`,
    sql`delete from sales_delivery_lines where delivery_id in (select d.id from sales_deliveries d join sales_orders o on o.id = d.order_id where o.company_id = ${companyId})`,
    sql`delete from sales_deliveries where order_id in (select id from sales_orders where company_id = ${companyId})`,
    sql`delete from sales_order_lines where order_id in (select id from sales_orders where company_id = ${companyId})`,
    byCompany("sales_orders"),
    sql`delete from payment_invoice_receipts where invoice_id in (select id from payment_invoices where company_id = ${companyId})`,
    sql`delete from payment_invoice_lines where invoice_id in (select id from payment_invoices where company_id = ${companyId})`,
    byCompany("payment_invoices"),
    sql`delete from payment_estimate_lines where estimate_id in (select id from payment_estimates where company_id = ${companyId})`,
    byCompany("payment_estimates"),
    sql`delete from payment_bill_lines where bill_id in (select id from payment_bills where company_id = ${companyId})`,
    byCompany("payment_bills"),
    sql`delete from purchase_receipt_lines where receipt_id in (select r.id from purchase_receipts r join purchase_orders o on o.id = r.po_id where o.company_id = ${companyId})`,
    sql`delete from purchase_receipts where po_id in (select id from purchase_orders where company_id = ${companyId})`,
    sql`delete from purchase_order_lines where po_id in (select id from purchase_orders where company_id = ${companyId})`,
    byCompany("purchase_orders"),
    sql`delete from stock_movements where warehouse_id in (select id from warehouses where company_id = ${companyId})`,
    sql`delete from stock_levels where warehouse_id in (select id from warehouses where company_id = ${companyId})`,
    byCompany("inventory_fifo_allocations"),
    byCompany("inventory_cost_lots"),
    byCompany("warehouses"),
    byCompany("journal_line_dimensions"),
    byCompany("accounting_period_close_receipts"),
    sql`delete from journal_entry_lines where journal_entry_id in (select id from journal_entries where company_id = ${companyId})`,
    byCompany("journal_entries"),
    byCompany("record_attachments"),
    sql`delete from expense_lines where report_id in (select id from expense_reports where company_id = ${companyId})`,
    byCompany("expense_reports"),
    byCompany("timesheet_entries"),
    byCompany("project_tasks"),
    byCompany("projects"),
    byCompany("crm_activities"),
    byCompany("crm_opportunities"),
    byCompany("crm_stages"),
    sql`update hr_employees set manager_id = null where company_id = ${companyId}`,
    byCompany("hr_employees"),
    byCompany("accounting_dimension_rules"),
    byCompany("accounting_dimensions"),
    byCompany("accounting_periods"),
    byCompany("account_nodes"),
    byCompany("catalog_products"),
    byCompany("contact_partners"),
    byCompany("company_members"),
    sql`delete from companies where id = ${companyId}`,
  ];
  // Reopening history and received originals are append-only (a trigger
  // refuses deletes). Those of a test company go with the company: skip the
  // trigger for this one transaction only, scoped to this company.
  await db.transaction(async (tx) => {
    await tx.execute(sql`set local session_replication_role = replica`);
    await tx.execute(
      sql`delete from accounting_period_reopenings where period_id in (select id from accounting_periods where company_id = ${companyId})`,
    );
    await tx.execute(byCompany("accounting_originals"));
  });
  for (const statement of statements) {
    await db.execute(statement);
  }
}

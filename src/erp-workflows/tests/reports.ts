/**
 * Report readers for the workflow tests. Each returns the figures the
 * cross-checks compare, read through the report endpoints a user opens.
 */

import { expect } from "bun:test";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";

import { LineType } from "@/chart-of-accounts/enum";
import ledgerDefinition from "@/chart-of-accounts/ledger/[accountId]/definition";
import balanceSheetDefinition from "@/chart-of-accounts/reports/balance-sheet/definition";
import cashFlowDefinition from "@/chart-of-accounts/reports/cash-flow/definition";
import payablesAgingDefinition from "@/chart-of-accounts/reports/payables-aging/definition";
import profitLossDefinition from "@/chart-of-accounts/reports/profit-loss/definition";
import receivablesAgingDefinition from "@/chart-of-accounts/reports/receivables-aging/definition";
import taxReportDefinition from "@/chart-of-accounts/reports/tax-report/definition";
import stockListDefinition from "@/inventory/stock/list/definition";
import { InvoiceStatus } from "@/payment/enum";
import invoiceListDefinition from "@/payment/invoice/list/definition";
import vatReturnDefinition from "@/tax/vat-return/definition";

import { cents, ok, type WorkflowCompany } from "./month-fixture";

export async function receivablesAging(company: WorkflowCompany): Promise<{
  total: number;
  bucketSum: number;
  itemSum: number;
  perCustomer: Map<string, number>;
}> {
  const report = await ok(
    "receivables aging",
    sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: receivablesAgingDefinition.GET,
      user: company.admin,
      data: { companyId: company.companyId, currency: "EUR" },
    }),
  );
  const items = [
    ...report.bucketsCurrentItems,
    ...report.bucketsDays1to30Items,
    ...report.bucketsDays31to60Items,
    ...report.bucketsDays61to90Items,
    ...report.bucketsOver90Items,
  ];
  const perCustomer = new Map<string, number>();
  for (const item of items) {
    const key = item.customerName ?? "";
    perCustomer.set(key, cents((perCustomer.get(key) ?? 0) + item.amount));
  }
  return {
    total: cents(report.totalsTotal),
    bucketSum: cents(
      report.totalsCurrent +
        report.totalsDays1to30 +
        report.totalsDays31to60 +
        report.totalsDays61to90 +
        report.totalsOver90,
    ),
    itemSum: cents(items.reduce((sum, item) => sum + item.amount, 0)),
    perCustomer,
  };
}

/** Approved payables (what AP holds), in EUR. */
export async function payablesAging(
  company: WorkflowCompany,
): Promise<{ total: number; billSum: number }> {
  const report = await ok(
    "payables aging",
    sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: payablesAgingDefinition.GET,
      user: company.admin,
      data: { companyId: company.companyId, currency: "EUR" },
    }),
  );
  const bills = report.approved.suppliers.flatMap((supplier) => supplier.bills);
  return {
    total: report.approved.totals.total / 100,
    billSum: bills.reduce((sum, bill) => sum + bill.amountCents, 0) / 100,
  };
}

/** Open amount of every open invoice, from the invoice list. */
export async function openInvoicesTotal(
  company: WorkflowCompany,
): Promise<number> {
  const list = await ok(
    "invoice list (open)",
    sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: invoiceListDefinition.GET,
      user: company.admin,
      data: {
        companyId: company.companyId,
        status: InvoiceStatus.OPEN,
        page: 1,
        pageSize: 100,
      },
    }),
  );
  return cents(list.invoices.reduce((sum, row) => sum + row.amountDue, 0));
}

/** Stock value (quantity x average cost) summed over the stock list. */
export async function stockValue(
  company: WorkflowCompany,
): Promise<{ quantity: number; value: number }> {
  const list = await ok(
    "stock list",
    sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: stockListDefinition.GET,
      user: company.admin,
      data: { companyId: company.companyId },
    }),
  );
  return {
    quantity: list.stockLevels.reduce(
      (sum, row) => sum + row.quantityOnHand,
      0,
    ),
    value: cents(
      list.stockLevels.reduce((sum, row) => sum + (row.stockValue ?? 0), 0),
    ),
  };
}

export async function profitLoss(company: WorkflowCompany): Promise<{
  totalRevenue: number;
  totalExpenses: number;
  grossProfit: number;
  netProfit: number;
  expense: (code: string) => number;
}> {
  const report = await ok(
    "profit and loss",
    sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: profitLossDefinition.GET,
      user: company.admin,
      data: {
        companyId: company.companyId,
        currency: "EUR",
        from: new Date(company.periodStart),
        to: new Date(company.periodEnd),
      },
    }),
  );
  return {
    totalRevenue: cents(report.totalRevenue),
    totalExpenses: cents(report.totalExpenses),
    grossProfit: cents(report.grossProfit),
    netProfit: cents(report.netProfit),
    expense: (code) =>
      cents(
        report.expenses
          .filter((row) => row.code === code)
          .reduce((sum, row) => sum + row.amount, 0),
      ),
  };
}

export async function balanceSheet(company: WorkflowCompany): Promise<{
  totalAssets: number;
  totalLiabilities: number;
  totalEquity: number;
  unclosedEarnings: number;
  isBalanced: boolean;
}> {
  const report = await ok(
    "balance sheet",
    sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: balanceSheetDefinition.GET,
      user: company.admin,
      data: {
        companyId: company.companyId,
        currency: "EUR",
        asOfDate: new Date(company.periodEnd),
      },
    }),
  );
  return {
    totalAssets: cents(report.totalAssets),
    totalLiabilities: cents(report.totalLiabilities),
    totalEquity: cents(report.totalEquity),
    unclosedEarnings: cents(report.unclosedEarnings),
    isBalanced: report.isBalanced,
  };
}

export async function cashFlow(company: WorkflowCompany): Promise<{
  openingCash: number;
  closingCash: number;
  netChangeInCash: number;
  netIncome: number;
  reconciles: boolean;
}> {
  const report = await ok(
    "cash flow",
    sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: cashFlowDefinition.GET,
      user: company.admin,
      data: {
        companyId: company.companyId,
        currency: "EUR",
        from: new Date(company.periodStart),
        to: new Date(company.periodEnd),
      },
    }),
  );
  return {
    openingCash: cents(report.openingCash),
    closingCash: cents(report.closingCash),
    netChangeInCash: cents(report.netChangeInCash),
    netIncome: cents(report.netIncome),
    reconciles: report.reconciles,
  };
}

/** Sum of the debit-positive movements on one account's ledger page. */
export async function ledgerMovement(
  company: WorkflowCompany,
  accountId: string,
): Promise<{ movement: number; lines: number }> {
  const ledger = await ok(
    "account ledger",
    sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: ledgerDefinition.GET,
      user: company.admin,
      urlPathParams: { accountId },
      data: {
        dateFrom: new Date(company.periodStart),
        dateTo: new Date(company.periodEnd),
        page: 1,
        pageSize: 100,
      },
    }),
  );
  expect(ledger.totalCount).toBeLessThanOrEqual(100);
  return {
    movement: cents(
      ledger.lines.reduce(
        (sum, line) =>
          sum +
          (line.type === LineType.DEBIT ? 1 : -1) *
            (line.functionalAmount ?? line.amount),
        0,
      ),
    ),
    lines: ledger.totalCount,
  };
}

export async function taxReport(company: WorkflowCompany): Promise<{
  vatCollected: number;
  vatReclaimable: number;
  netVatPayable: number;
}> {
  const report = await ok(
    "tax report",
    sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: taxReportDefinition.GET,
      user: company.admin,
      data: {
        companyId: company.companyId,
        currency: "EUR",
        from: new Date(company.periodStart),
        to: new Date(company.periodEnd),
      },
    }),
  );
  return {
    vatCollected: cents(report.vatCollected),
    vatReclaimable: cents(report.vatReclaimable),
    netVatPayable: cents(report.netVatPayable),
  };
}

/** The statutory VAT return lines of this month, keyed by box. */
export async function vatReturn(company: WorkflowCompany): Promise<{
  format: string;
  line: (box: string) => { base?: number; amount: number } | undefined;
}> {
  const report = await ok(
    "VAT return",
    sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: vatReturnDefinition.GET,
      user: company.admin,
      data: {
        companyId: company.companyId,
        period: new Date().toISOString().slice(0, 7),
      },
    }),
  );
  const byLine = new Map(report.lines.map((row) => [row.line, row]));
  return {
    format: report.filingFormat,
    line: (box) => byLine.get(box),
  };
}

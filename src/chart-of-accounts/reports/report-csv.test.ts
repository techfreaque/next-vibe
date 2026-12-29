import { describe, expect, it } from "vitest";

import {
  buildBalanceSheetCsv,
  buildProfitLossCsv,
  buildPeriodReportCsv,
  buildTrialBalanceCsv,
  formatCsvAmount,
  slugifyReportCompany,
} from "./report-csv";

describe("Financial report CSV builders", () => {
  it("preserves four-decimal ledger precision without rounding away fractional cents", () => {
    expect(formatCsvAmount(1.2345)).toBe("1.2345");
    expect(formatCsvAmount(1.235)).toBe("1.235");
    expect(formatCsvAmount(1.2)).toBe("1.20");
    expect(formatCsvAmount(100)).toBe("100.00");
  });

  it("slugifies company names with diacritics and punctuation safely", () => {
    expect(slugifyReportCompany("Demo Slovensko s.r.o.")).toBe(
      "demo-slovensko-s-r-o",
    );
    expect(slugifyReportCompany("Müller & Söhne GmbH")).toBe(
      "muller-sohne-gmbh",
    );
    expect(slugifyReportCompany(null)).toBe("company");
  });

  it("scopes trial balance CSV filename and rows to company, as-of date and currency", () => {
    const csv = buildTrialBalanceCsv({
      companyName: "Nordlicht Studio GmbH",
      asOfDate: "2026-11-29",
      currency: "EUR",
      headers: {
        company: "Company",
        asOf: "As of",
        currency: "Currency",
        code: "Code",
        account: "Account",
        debits: "Debits",
        credits: "Credits",
        balance: "Balance",
        total: "Total",
      },
      accounts: [
        {
          accountId: "a1",
          code: "1120",
          name: "Bank Accounts",
          debitTotal: 5873.9945,
          creditTotal: 2197.5,
          balance: 3676.4945,
        },
      ],
      totalDebits: 5873.9945,
      totalCredits: 5873.9945,
    });

    expect(csv).not.toBeNull();
    expect(csv?.filename).toBe(
      "trial-balance-nordlicht-studio-gmbh-eur-2026-11-29.csv",
    );
    expect(csv?.content).toContain("Nordlicht Studio GmbH");
    expect(csv?.content).toContain("2026-11-29");
    expect(csv?.content).toContain("EUR");
    expect(csv?.content).toContain("5873.9945");
    expect(csv?.content).toContain("3676.4945");

    const usdCsv = buildTrialBalanceCsv({
      companyName: "Nordlicht Studio GmbH",
      asOfDate: "2026-11-29",
      currency: "USD",
      headers: {
        company: "Company",
        asOf: "As of",
        currency: "Currency",
        code: "Code",
        account: "Account",
        debits: "Debits",
        credits: "Credits",
        balance: "Balance",
        total: "Total",
      },
      accounts: [
        {
          accountId: "a1",
          code: "1120",
          name: "Bank Accounts",
          debitTotal: 100,
          creditTotal: 0,
          balance: 100,
        },
      ],
      totalDebits: 100,
      totalCredits: 100,
    });
    expect(usdCsv?.filename).toBe(
      "trial-balance-nordlicht-studio-gmbh-usd-2026-11-29.csv",
    );
    expect(usdCsv?.filename).not.toBe(csv?.filename);
  });

  it("scopes balance sheet CSV filename and sections including unclosed earnings", () => {
    const csv = buildBalanceSheetCsv({
      companyName: "Demo Company",
      asOfDate: "2026-11-29",
      currency: "EUR",
      headers: {
        company: "Company",
        asOf: "As of",
        currency: "Currency",
        section: "Section",
        code: "Code",
        account: "Account",
        balance: "Balance",
      },
      sections: [
        {
          label: "Assets",
          totalLabel: "Total Assets",
          total: 4366.02,
          items: [{ code: "1120", name: "Bank Accounts", balance: 3676.49 }],
        },
        {
          label: "Equity",
          totalLabel: "Total Equity",
          total: 4069.47,
          items: [],
          extraLine: { label: "Unclosed earnings", amount: 4069.47 },
        },
      ],
    });

    expect(csv).not.toBeNull();
    expect(csv?.filename).toBe(
      "balance-sheet-demo-company-eur-2026-11-29.csv",
    );
    expect(csv?.content).toContain("Unclosed earnings");
    expect(csv?.content).toContain("4069.47");
  });

  it("exports the VAT evidence and signed totals with date and currency scope", () => {
    const csv = buildPeriodReportCsv({
      report: "ledger-tax",
      companyName: "Demo Company",
      fromDate: "2026-12-01",
      toDate: "2026-12-31",
      currency: "EUR",
      headers: {
        company: "Company",
        from: "From",
        to: "To",
        currency: "Currency",
        section: "Section",
        code: "Code",
        account: "Account",
        amount: "Amount",
      },
      sections: [
        {
          label: "Input VAT",
          rows: [{ code: "2500", label: "=Input account", amount: 25.1251 }],
        },
        {
          label: "Summary",
          rows: [{ label: "Net VAT", amount: -25.1251 }],
        },
      ],
    });
    expect(csv?.filename).toBe("ledger-tax-demo-company-eur-2026-12-01-to-2026-12-31.csv");
    expect(csv?.content).toContain("'=Input account");
    expect(csv?.content).toContain("-25.1251");
  });

  it("scopes profit and loss CSV to company and full date range", () => {
    const csv = buildProfitLossCsv({
      companyName: "Demo Slovensko s.r.o.",
      fromDate: "2026-01-01",
      toDate: "2026-11-29",
      currency: "EUR",
      headers: {
        company: "Company",
        from: "From",
        to: "To",
        currency: "Currency",
        section: "Section",
        code: "Code",
        account: "Account",
        amount: "Amount",
      },
      revenueLabel: "Revenue",
      revenueTotalLabel: "Total Revenue",
      revenue: [
        { accountId: "r1", code: "4200", name: "Service Revenue", amount: 5990 },
      ],
      totalRevenue: 5990,
      expensesLabel: "Expenses",
      expensesTotalLabel: "Total Expenses",
      expenses: [
        { accountId: "e1", code: "5300", name: "Rent Expense", amount: 1900 },
      ],
      totalExpenses: 1900,
      summarySectionLabel: "Summary",
      summaryRows: [{ label: "Net Profit", amount: 4090 }],
    });

    expect(csv).not.toBeNull();
    expect(csv?.filename).toBe(
      "profit-loss-demo-slovensko-s-r-o-eur-2026-01-01-to-2026-11-29.csv",
    );
    expect(csv?.content).toContain("2026-01-01");
    expect(csv?.content).toContain("2026-11-29");
    expect(csv?.content).toContain("Net Profit");
    expect(csv?.content).toContain("4090.00");
  });
});

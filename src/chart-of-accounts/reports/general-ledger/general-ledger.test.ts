/**
 * General ledger on a disposable company with hand-computed values:
 * opening balance, running balance, closing balance = trial balance,
 * period debits = credits, paging, account filters, source drill-down
 * and cross-company refusal.
 */

import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import { eq } from "drizzle-orm";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";

import { paymentInvoices } from "@/payment/db";
import { InvoiceStatus } from "@/payment/enum";

import ledgerDefinition from "../../ledger/[accountId]/definition";
import {
  AccountSubtype,
  AccountType,
  JournalSourceType,
} from "../../enum";
import { createLedgerFixture, type LedgerFixture } from "../ledger-test-fixture";
import profitLoss from "../profit-loss/definition";
import taxReport from "../tax-report/definition";
import trialBalance from "../trial-balance/definition";
import generalLedger from "./definition";

const TIMEOUT = 60_000;
const day = (iso: string): Date => new Date(`${iso}T00:00:00.000Z`);

describe("general ledger", () => {
  let owner: JwtPrivatePayloadType;
  let books: LedgerFixture;
  let foreign: LedgerFixture;
  const ids: Record<string, string> = {};
  const invoiceId = crypto.randomUUID();

  beforeAll(async () => {
    owner = await resolveTestAdminUser();
    books = await createLedgerFixture({
      ownerUserId: owner.id,
      name: "GL test books",
    });
    foreign = await createLedgerFixture({
      ownerUserId: owner.id,
      name: "GL foreign books",
      member: false,
    });
    const { account, entry } = books;
    ids.capital = await account(
      "0800",
      "Share capital",
      AccountType.EQUITY,
      AccountSubtype.SHARE_CAPITAL,
    );
    ids.bank = await account(
      "1200",
      "Bank",
      AccountType.ASSET,
      AccountSubtype.BANK,
    );
    ids.ar = await account(
      "1400",
      "Receivables",
      AccountType.ASSET,
      AccountSubtype.ACCOUNTS_RECEIVABLE,
    );
    ids.vat = await account(
      "3800",
      "Output VAT",
      AccountType.LIABILITY,
      AccountSubtype.VAT_PAYABLE,
    );
    ids.revenue = await account(
      "4000",
      "Sales",
      AccountType.REVENUE,
      AccountSubtype.REVENUE_SALES,
    );
    ids.rent = await account(
      "6000",
      "Rent",
      AccountType.EXPENSE,
      AccountSubtype.RENT,
    );
    await db.insert(paymentInvoices).values({
      id: invoiceId,
      companyId: books.companyId,
      providerInvoiceId: `gl-test-${invoiceId}`,
      invoiceNumber: "GL-INV-1",
      amount: "119.00",
      currency: "EUR",
      status: InvoiceStatus.PAID,
      metadata: { customerName: "Atelier Nord" },
    });

    await entry({
      date: "2026-01-05",
      sourceType: JournalSourceType.MANUAL,
      description: "Capital paid in",
      lines: [
        { accountId: ids.bank, debit: 1000 },
        { accountId: ids.capital, credit: 1000 },
      ],
    });
    await entry({
      date: "2026-02-10",
      sourceType: JournalSourceType.AR_INVOICE,
      sourceId: invoiceId,
      description: "GL-INV-1",
      lines: [
        { accountId: ids.ar, debit: 119 },
        { accountId: ids.revenue, credit: 100 },
        { accountId: ids.vat, credit: 19 },
      ],
    });
    await entry({
      date: "2026-03-02",
      sourceType: JournalSourceType.AR_PAYMENT,
      sourceId: invoiceId,
      description: "Payment GL-INV-1",
      lines: [
        { accountId: ids.bank, debit: 119 },
        { accountId: ids.ar, credit: 119 },
      ],
    });
    await entry({
      date: "2026-03-15",
      sourceType: JournalSourceType.MANUAL,
      description: "March rent",
      lines: [
        { accountId: ids.rent, debit: 50.25 },
        { accountId: ids.bank, credit: 50.25 },
      ],
    });
    await entry({
      date: "2026-04-01",
      sourceType: JournalSourceType.MANUAL,
      description: "April rent (after the period)",
      lines: [
        { accountId: ids.rent, debit: 10 },
        { accountId: ids.bank, credit: 10 },
      ],
    });
  }, TIMEOUT);

  afterAll(async () => {
    await books?.dispose(async () => {
      await db.delete(paymentInvoices).where(eq(paymentInvoices.id, invoiceId));
    });
    await foreign?.dispose();
  }, TIMEOUT);

  const run = (data: Partial<typeof generalLedger.GET.types.RequestOutput>) =>
    sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: generalLedger.GET,
      user: owner,
      data: {
        companyId: books.companyId,
        dateFrom: day("2026-02-01"),
        dateTo: day("2026-03-31"),
        page: 1,
        pageSize: 20,
        ...data,
      },
    });

  it(
    "shows opening, every posting with running balance and closing for each account",
    async () => {
      const result = await run({});
      expect(result.success).toBe(true);
      if (!result.success) {
        return;
      }
      const gl = result.data;
      expect(gl.reportCurrency).toBe("EUR");
      expect(gl.fromResponse).toBe("2026-02-01");
      expect(gl.toResponse).toBe("2026-03-31");
      expect(gl.accounts.map((a) => a.code)).toEqual([
        "0800",
        "1200",
        "1400",
        "3800",
        "4000",
        "6000",
      ]);
      expect(gl.totalAccounts).toBe(6);
      // 119 + 119 + 50.25 debits; 100 + 19 + 119 + 50.25 credits.
      expect(gl.totalDebits).toBe(288.25);
      expect(gl.totalCredits).toBe(288.25);
      expect(gl.isBalanced).toBe(true);
      expect(gl.isPartialLedger).toBe(false);

      const bank = gl.accounts.find((a) => a.code === "1200");
      expect(bank).toMatchObject({
        openingBalance: 1000,
        debitTotal: 119,
        creditTotal: 50.25,
        closingBalance: 1068.75,
      });
      expect(
        bank?.lines.map((l) => [l.date, l.debit, l.credit, l.runningBalance]),
      ).toEqual([
        ["2026-03-02", 119, 0, 1119],
        ["2026-03-15", 0, 50.25, 1068.75],
      ]);
      const payment = bank?.lines[0];
      expect(payment?.sourceLink).toEqual({
        kind: "invoice",
        id: invoiceId,
        companyId: books.companyId,
      });
      expect(payment?.partner).toBe("Atelier Nord");
      expect(bank?.lines[1]?.sourceLink).toBeNull();

      const capital = gl.accounts.find((a) => a.code === "0800");
      expect(capital).toMatchObject({
        openingBalance: 1000,
        debitTotal: 0,
        creditTotal: 0,
        closingBalance: 1000,
        lines: [],
      });
      expect(gl.accounts.find((a) => a.code === "1400")).toMatchObject({
        openingBalance: 0,
        debitTotal: 119,
        creditTotal: 119,
        closingBalance: 0,
      });
      expect(gl.accounts.find((a) => a.code === "4000")).toMatchObject({
        openingBalance: 0,
        closingBalance: 100,
      });
      expect(
        gl.accounts.find((a) => a.code === "4000")?.lines[0]?.runningBalance,
      ).toBe(100);
    },
    TIMEOUT,
  );

  it(
    "closes every account at its trial balance on the period end",
    async () => {
      const [gl, tb] = await Promise.all([
        run({}),
        sendTestRequest({
          toolExecutionContext: undefined,
          endpoint: trialBalance.GET,
          user: owner,
          data: { companyId: books.companyId, asOfDate: day("2026-03-31") },
        }),
      ]);
      expect(gl.success && tb.success).toBe(true);
      if (!gl.success || !tb.success) {
        return;
      }
      const tbBalances = new Map(
        (tb.data.accounts ?? []).map((a) => [a.accountId, a.balance]),
      );
      expect(tbBalances.size).toBe(gl.data.accounts.length);
      for (const account of gl.data.accounts) {
        expect(tbBalances.get(account.accountId)).toBe(account.closingBalance);
      }
    },
    TIMEOUT,
  );

  it(
    "pages over accounts and filters by account number and type",
    async () => {
      const paged = await run({ page: 2, pageSize: 2 });
      expect(paged.success && paged.data.accounts.map((a) => a.code)).toEqual([
        "1400",
        "3800",
      ]);
      expect(paged.success && paged.data.totalAccounts).toBe(6);

      const range = await run({
        accountCodeFrom: "1000",
        accountCodeTo: "1999",
      });
      expect(range.success && range.data.accounts.map((a) => a.code)).toEqual([
        "1200",
        "1400",
      ]);

      expect(range.success && range.data.isPartialLedger).toBe(true);
      expect(range.success && range.data.isBalanced).toBe(false);

      const expenses = await run({ accountType: AccountType.EXPENSE });
      expect(expenses.success && expenses.data.accounts).toMatchObject([
        { code: "6000", openingBalance: 0, closingBalance: 50.25 },
      ]);
    },
    TIMEOUT,
  );

  it("rejects a backwards report range and accepts a single day", async () => {
    const from = day("2026-03-15");
    const earlier = day("2026-03-01");
    for (const to of [earlier, from]) {
      const results = await Promise.all([
        run({ dateFrom: from, dateTo: to }),
        sendTestRequest({
          toolExecutionContext: undefined,
          endpoint: profitLoss.GET,
          user: owner,
          data: { companyId: books.companyId, from, to },
        }),
        sendTestRequest({
          toolExecutionContext: undefined,
          endpoint: taxReport.GET,
          user: owner,
          data: { companyId: books.companyId, from, to },
        }),
      ]);
      for (const result of results) {
        expect(result.success).toBe(to === from);
      }
    }
  }, TIMEOUT);

  it(
    "links each single-account ledger line to its source document",
    async () => {
      const result = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: ledgerDefinition.GET,
        user: owner,
        urlPathParams: { accountId: ids.ar },
        data: {
          dateFrom: day("2026-01-01"),
          dateTo: day("2026-12-31"),
          page: 1,
          pageSize: 20,
        },
      });
      expect(result.success).toBe(true);
      if (!result.success) {
        return;
      }
      expect(result.data.lines).toHaveLength(2);
      for (const line of result.data.lines) {
        expect(line.sourceLink).toEqual({
          kind: "invoice",
          id: invoiceId,
          companyId: books.companyId,
        });
        expect(line.partner).toBe("Atelier Nord");
      }
    },
    TIMEOUT,
  );

  it(
    "refuses a company the user is not a member of",
    async () => {
      const result = await run({ companyId: foreign.companyId });
      expect(result.success).toBe(false);
    },
    TIMEOUT,
  );
});

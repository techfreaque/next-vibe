/**
 * A month of a German trading company on the Atlas database, through the
 * real endpoints, then every report cross-checked against hand-computed
 * amounts and against the other reports.
 *
 * Ledger after the month (EUR, debit +):
 *   bank        10,000 - 100 - 138 + 357 + 500   = 10,619
 *   receivable     500 + 357 - 357 - 500         =      0
 *   inventory      200 - 120                     =     80  (4 units x 20)
 *   GRNI          -200 + 200                     =      0
 *   input VAT       38                           =     38
 *   payable       -238 + 100 + 138               =      0
 *   output VAT     -57                           =    -57
 *   equity     -10,000 - 500                     = -10,500
 *   revenue       -300, COGS 120                 => profit 180
 * Then a supplier credit note 20 + 3.80 VAT on the paid bill, refunded in
 * cash: input VAT 34.20, VAT payable 22.80, bank 10,642.80. Average cost
 * splits the 20 by on hand / received: inventory 80 - 8 = 72 (4 x 18),
 * COGS 120 - 12 = 108, GRNI stays 0.
 */

import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import { eq } from "drizzle-orm";
import { db } from "next-vibe/database";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";

import { paymentBillLines } from "@/payment/db";
import vendorCreditPostDefinition from "@/payment/vendor-credit/[creditNoteId]/post/definition";
import vendorCreditRefundDefinition from "@/payment/vendor-credit/[creditNoteId]/refund/definition";
import vendorCreditCreateDefinition from "@/payment/vendor-credit/create/definition";

import { DE, GOODS, type GoodsMonth, runGoodsMonth } from "./goods-month";
import {
  createWorkflowCompany,
  expectAmount,
  ok,
  todayUtc,
  trialBalance,
  type WorkflowCompany,
} from "./month-fixture";
import {
  balanceSheet,
  cashFlow,
  ledgerMovement,
  openInvoicesTotal,
  payablesAging,
  profitLoss,
  receivablesAging,
  stockValue,
  taxReport,
  vatReturn,
} from "./reports";

const TIMEOUT = 300_000;

/** Supplier credit note: 1 unit's worth of 20 net back, + 19% VAT. */
const CREDIT = {
  net: 20,
  /** 20 x 19% */
  vat: 3.8,
  /** 20 + 3.80 */
  gross: 23.8,
  /** 38 - 3.80 */
  inputVatAfter: 34.2,
  /** 57 - 34.20 */
  vatPayableAfter: 22.8,
  /** 10,619 + 23.80 refunded */
  bankAfter: 10_642.8,
  /** 20 x 4 on hand / 10 received */
  inventoryShare: 8,
  /** 20 x 6 sold / 10 received */
  cogsShare: 12,
  /** 80 - 8 = 4 units x 18 */
  inventoryAfter: 72,
  /** 120 - 12 */
  cogsAfter: 108,
} as const;

describe("a month of a trading company (DE)", () => {
  const cleanups: (() => Promise<void>)[] = [];
  let company: WorkflowCompany;
  let month: GoodsMonth;

  beforeAll(async () => {
    company = await createWorkflowCompany({
      name: `WF goods month ${crypto.randomUUID().slice(0, 8)}`,
      country: "DE",
      cleanups,
    });
  }, TIMEOUT);

  afterAll(async () => {
    for (const cleanup of cleanups) {
      await cleanup();
    }
  }, TIMEOUT);

  it(
    "opening balances, a purchase and a sale tie out at each control point",
    async () => {
      month = await runGoodsMonth(company, {
        afterBillApproved: async () => {
          // AP = 238 (credit) = payables aging.
          const tb = await trialBalance(company);
          expectAmount("trial balance AP after bill", tb.balance(DE.payable), -GOODS.poGross);
          expectAmount("trial balance GRNI after bill", tb.balance(DE.grni), 0);
          const aging = await payablesAging(company);
          expectAmount("payables aging total after bill", aging.total, GOODS.poGross);
          expectAmount("payables aging bills after bill", aging.billSum, GOODS.poGross);
        },
        afterInvoiceSent: async () => {
          // AR = 500 opening + 357 sale = 857 = aging = open invoices.
          const receivable = GOODS.openingInvoice + GOODS.saleGross;
          const tb = await trialBalance(company);
          expectAmount("trial balance AR after invoice", tb.balance(DE.receivable), receivable);
          const aging = await receivablesAging(company);
          expectAmount("receivables aging total after invoice", aging.total, receivable);
          expectAmount("receivables aging buckets after invoice", aging.bucketSum, receivable);
          expectAmount("receivables aging items after invoice", aging.itemSum, receivable);
          expectAmount(
            "receivables aging Old Customer GmbH",
            aging.perCustomer.get("Old Customer GmbH"),
            GOODS.openingInvoice,
          );
          expectAmount(
            "receivables aging Retail Buyer GmbH",
            aging.perCustomer.get("Retail Buyer GmbH"),
            GOODS.saleGross,
          );
          expectAmount("open invoices after invoice", await openInvoicesTotal(company), receivable);
        },
      });
    },
    TIMEOUT,
  );

  it(
    "trial balance: debits = credits and every control account equals its subledger",
    async () => {
      const tb = await trialBalance(company);
      expect(tb.isBalanced).toBe(true);
      expectAmount("trial balance debits - credits", tb.totalDebits - tb.totalCredits, 0);
      expectAmount("trial balance bank", tb.balance(DE.bank), GOODS.bankEnd);

      expectAmount("trial balance AR", tb.balance(DE.receivable), 0);
      const aging = await receivablesAging(company);
      expectAmount("receivables aging total", aging.total, 0);
      expectAmount("open invoices", await openInvoicesTotal(company), 0);

      expectAmount("trial balance AP", tb.balance(DE.payable), 0);
      expectAmount("payables aging total", (await payablesAging(company)).total, 0);

      expectAmount("trial balance inventory", tb.balance(DE.inventory), GOODS.inventoryLeft);
      const stock = await stockValue(company);
      expect(stock.quantity).toBe(GOODS.poQuantity - GOODS.deliveredQuantity);
      expectAmount("stock valuation (4 x 20)", stock.value, GOODS.inventoryLeft);

      expectAmount("trial balance GRNI", tb.balance(DE.grni), 0);
      expectAmount("trial balance input VAT", tb.balance(DE.inputVat), GOODS.poVat);
      expectAmount("trial balance output VAT", tb.balance(DE.outputVat), -GOODS.saleVat);
      expectAmount("trial balance COGS", tb.balance(DE.cogs), GOODS.cogs);
    },
    TIMEOUT,
  );

  it(
    "P&L: revenue 300, COGS 120, gross profit 180",
    async () => {
      const pl = await profitLoss(company);
      expectAmount("P&L revenue", pl.totalRevenue, GOODS.saleNet);
      expectAmount("P&L COGS (5000)", pl.expense(DE.cogs), GOODS.cogs);
      expectAmount("P&L expenses", pl.totalExpenses, GOODS.cogs);
      expectAmount("P&L gross profit", pl.grossProfit, GOODS.grossProfit);
      expectAmount("P&L net profit", pl.netProfit, GOODS.grossProfit);
    },
    TIMEOUT,
  );

  // Revenue lands on 4400 "Umsatzerlöse steuerfrei" (tax-free sales) for a
  // 19% sale: invoice send prefers REVENUE_SERVICE accounts and the DE
  // template types 4400 that way. See workflows/REPORT.md, finding W1.
  it.todo("a 19% goods sale books revenue on a taxable revenue account, not 4400 (steuerfrei)");

  it(
    "balance sheet: assets = liabilities + equity, current result = P&L",
    async () => {
      const bs = await balanceSheet(company);
      // Assets: bank 10,619 + inventory 80 + input VAT 38 = 10,737.
      const assets = GOODS.bankEnd + GOODS.inventoryLeft + GOODS.poVat;
      // Liabilities: output VAT 57. Equity: 10,000 + 500 + result 180.
      const liabilities = GOODS.saleVat;
      const equity = GOODS.openingCapital + GOODS.openingRetained + GOODS.grossProfit;
      expect(bs.isBalanced).toBe(true);
      expectAmount("balance sheet assets", bs.totalAssets, assets);
      expectAmount("balance sheet liabilities", bs.totalLiabilities, liabilities);
      expectAmount("balance sheet equity", bs.totalEquity, equity);
      expectAmount(
        "balance sheet assets - liabilities - equity",
        bs.totalAssets - bs.totalLiabilities - bs.totalEquity,
        0,
      );
      const pl = await profitLoss(company);
      expectAmount("balance sheet current result vs P&L", bs.unclosedEarnings, pl.netProfit);
    },
    TIMEOUT,
  );

  it(
    "cash flow: the change in bank equals the bank ledger movement",
    async () => {
      // The opening entry is dated on the period's first day, so the whole
      // 10,619 is this period's movement: +10,000 - 100 - 138 + 357 + 500.
      const flow = await cashFlow(company);
      const ledger = await ledgerMovement(company, company.accountId(DE.bank));
      expectAmount("bank ledger movement", ledger.movement, GOODS.bankEnd);
      expect(ledger.lines).toBe(5);
      expectAmount("cash flow net change", flow.netChangeInCash, ledger.movement);
      expectAmount("cash flow closing cash", flow.closingCash - flow.openingCash, GOODS.bankEnd);
      expectAmount("cash flow net income", flow.netIncome, GOODS.grossProfit);
      expect(flow.reconciles).toBe(true);
    },
    TIMEOUT,
  );

  it(
    "VAT: output 57, input 38, payable 19 = the VAT account balances",
    async () => {
      const tax = await taxReport(company);
      expectAmount("tax report output VAT", tax.vatCollected, GOODS.saleVat);
      expectAmount("tax report input VAT", tax.vatReclaimable, GOODS.poVat);
      expectAmount("tax report payable", tax.netVatPayable, GOODS.saleVat - GOODS.poVat);
      const tb = await trialBalance(company);
      expectAmount(
        "VAT accounts net (output - input)",
        -(tb.balance(DE.outputVat) + tb.balance(DE.inputVat)),
        tax.netVatPayable,
      );

      const ustva = await vatReturn(company);
      expect(ustva.format).toBe("DE_USTVA");
      expectAmount("UStVA Kz 81 base", ustva.line("Kz 81")?.base, GOODS.saleNet);
      expectAmount("UStVA Kz 81 tax", ustva.line("Kz 81")?.amount, GOODS.saleVat);
      expectAmount("UStVA Kz 66 input VAT", ustva.line("Kz 66")?.amount, GOODS.poVat);
      expectAmount("UStVA Kz 83 payable", ustva.line("Kz 83")?.amount, GOODS.saleVat - GOODS.poVat);
    },
    TIMEOUT,
  );

  it(
    "a supplier credit note on the paid bill, refunded in cash, reduces input VAT",
    async () => {
      const [billLine] = await db
        .select({ id: paymentBillLines.id })
        .from(paymentBillLines)
        .where(eq(paymentBillLines.billId, month.billId));
      const note = await ok(
        "vendor credit create",
        sendTestRequest({
          toolExecutionContext: undefined,
          endpoint: vendorCreditCreateDefinition.POST,
          user: company.admin,
          data: {
            companyId: company.companyId,
            originalBillId: month.billId,
            creditNoteNumber: "GS-2026-0007",
            issueDate: todayUtc(),
            currency: "EUR",
            reason: "Price reduction on one shelf",
            lines: [
              {
                originalBillLineId: billLine?.id,
                quantity: 1,
                unitPrice: CREDIT.net,
                taxRate: 0.19,
              },
            ],
          },
        }),
      );
      expectAmount("credit note total", note.note.total, CREDIT.gross);
      const posted = await ok(
        "vendor credit post",
        sendTestRequest({
          toolExecutionContext: undefined,
          endpoint: vendorCreditPostDefinition.POST,
          user: company.admin,
          urlPathParams: { creditNoteId: note.note.id },
        }),
      );
      // The bill is already paid: nothing to allocate, the credit stays open.
      expectAmount("credit allocated to the paid bill", posted.allocatedToBill, 0);
      expectAmount("credit note remaining", posted.note.remaining, CREDIT.gross);

      // AP now holds a debit of 23.80; payables aging shows it as -23.80.
      let tb = await trialBalance(company);
      expectAmount("trial balance AP after credit note", tb.balance(DE.payable), CREDIT.gross);
      expectAmount(
        "payables aging after credit note",
        (await payablesAging(company)).total,
        -CREDIT.gross,
      );

      await ok(
        "vendor credit refund",
        sendTestRequest({
          toolExecutionContext: undefined,
          endpoint: vendorCreditRefundDefinition.POST,
          user: company.admin,
          urlPathParams: { creditNoteId: note.note.id },
          data: {
            amount: CREDIT.gross,
            accountNodeId: company.accountId(DE.bank),
          },
        }),
      );
      tb = await trialBalance(company);
      expect(tb.isBalanced).toBe(true);
      expectAmount("trial balance AP after refund", tb.balance(DE.payable), 0);
      expectAmount("payables aging after refund", (await payablesAging(company)).total, 0);
      expectAmount("trial balance bank after refund", tb.balance(DE.bank), CREDIT.bankAfter);
      expectAmount("trial balance input VAT after credit note", tb.balance(DE.inputVat), CREDIT.inputVatAfter);

      const tax = await taxReport(company);
      expectAmount("tax report input VAT after credit note", tax.vatReclaimable, CREDIT.inputVatAfter);
      expectAmount("tax report payable after credit note", tax.netVatPayable, CREDIT.vatPayableAfter);
      expectAmount(
        "VAT accounts net after credit note",
        -(tb.balance(DE.outputVat) + tb.balance(DE.inputVat)),
        tax.netVatPayable,
      );
      const ustva = await vatReturn(company);
      expectAmount("UStVA Kz 66 after credit note", ustva.line("Kz 66")?.amount, CREDIT.inputVatAfter);
      expectAmount("UStVA Kz 83 after credit note", ustva.line("Kz 83")?.amount, CREDIT.vatPayableAfter);

      const bs = await balanceSheet(company);
      expect(bs.isBalanced).toBe(true);
    },
    TIMEOUT,
  );

  // Average cost: the price credit of 20 lands 4/10 on the units still on
  // hand (Inventory, average cost 18) and 6/10 on the units sold (COGS).
  // GRNI stays 0: every received unit is billed (finding W2).
  it(
    "GRNI stays 0 after a supplier credit note on a fully received PO line",
    async () => {
      const tb = await trialBalance(company);
      expect(tb.isBalanced).toBe(true);
      expectAmount("trial balance GRNI after credit note", tb.balance(DE.grni), 0);
      expectAmount("trial balance inventory after credit note", tb.balance(DE.inventory), CREDIT.inventoryAfter);
      expectAmount("trial balance COGS after credit note", tb.balance(DE.cogs), CREDIT.cogsAfter);
      const stock = await stockValue(company);
      expect(stock.quantity).toBe(GOODS.poQuantity - GOODS.deliveredQuantity);
      expectAmount("stock valuation after credit note (4 x 18)", stock.value, CREDIT.inventoryAfter);
      const pl = await profitLoss(company);
      expectAmount("P&L net after credit note", pl.netProfit, GOODS.grossProfit + CREDIT.cogsShare);
    },
    TIMEOUT,
  );
});

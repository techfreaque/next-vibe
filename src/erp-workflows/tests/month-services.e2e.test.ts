/**
 * A month of a service company on the generic (XX) profile, 20% VAT,
 * through the real endpoints on the Atlas database:
 *   - quote -> order -> invoice 1 (1,000 + 200), paid 800, then 398 with a
 *     2.00 settlement discount (1.67 expense and 0.33 VAT reversal);
 *   - invoice 2 (500 + 100) paid 750: 150 kept as a customer advance;
 *   - invoice 3 (250 + 50): 100 of the advance applied, 50 stays;
 *   - invoice 4 (250 + 50);
 *   - an MT940 statement whose one 380 receipt is split 200 to invoice 3
 *     and 180 to invoice 4.
 * Counter receipts go to the cash account (1110), the statement to the bank
 * account (1120), so the bank ledger is exactly the statement.
 *
 * Ledger after the month (EUR, debit +):
 *   cash        800 + 398 + 750               =  1,948
 *   bank      1,000 opening + 380             =  1,380 = statement closing
 *   AR        2,400 - 1,200 - 600 - 300 - 180 =    120 (invoice 4 open)
 *   advance    -150 + 100                     =    -50
 *   VAT        -(200 + 100 + 50 + 50 - 0.33) =   -399.67
 *   revenue    -(1,000 + 500 + 250 + 250)     = -2,000
 *   write-off      2 - 0.33                  =      1.67
 *   capital   -1,000
 *   check: 1,948 + 1,380 + 120 + 1.67 = 3,449.67 = 1,000 + 50 + 399.67 + 2,000
 */

import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import { and, eq } from "drizzle-orm";
import { db } from "next-vibe/database";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";

import contactCreateDefinition from "@/contacts/partner/create/definition";
import { PartnerKind } from "@/contacts/enum";
import bankImportDefinition from "@/finance/bank/import/definition";
import bankListDefinition from "@/finance/bank/list/definition";
import bankSplitDefinition from "@/finance/bank/split/definition";
import openingApplyDefinition from "@/finance/opening-balance/apply/definition";
import { paymentInvoices } from "@/payment/db";
import { InvoiceStatus, ManualPaymentMethod } from "@/payment/enum";
import estimateAcceptDefinition from "@/payment/estimate/[estimateId]/accept/definition";
import estimateSendDefinition from "@/payment/estimate/[estimateId]/send/definition";
import estimateCreateDefinition from "@/payment/estimate/create/definition";
import applyAdvanceDefinition from "@/payment/invoice/[invoiceId]/apply-advance/definition";
import recordPaymentDefinition from "@/payment/invoice/[invoiceId]/record-payment/definition";
import invoiceSendDefinition from "@/payment/invoice/[invoiceId]/send/definition";
import invoiceCreateDefinition from "@/payment/invoice/create/definition";
import productCreateDefinition from "@/products/catalog/create/definition";
import { ProductType } from "@/products/enum";
import salesInvoiceDefinition from "@/sales/order/[orderId]/invoice/definition";
import { SalesInvoiceMode } from "@/sales/enum";

import {
  createWorkflowCompany,
  DAY_MS,
  expectAmount,
  isoDay,
  ok,
  trialBalance,
  type WorkflowCompany,
} from "./month-fixture";
import {
  ledgerMovement,
  openInvoicesTotal,
  profitLoss,
  receivablesAging,
} from "./reports";

const TIMEOUT = 300_000;
const CUSTOMER = "Northwind Consulting Ltd";

/** Codes of the XX (IFRS) template. */
const XX = {
  cash: "1110",
  bank: "1120",
  receivable: "1130",
  vat: "2120",
  advance: "2160",
  capital: "3100",
  revenue: "4200",
  writeOff: "5500",
} as const;

/** Hand-computed amounts (EUR, 20% VAT). */
const M = {
  openingBank: 1_000,
  inv1: { net: 1_000, gross: 1_200 },
  inv1First: 800,
  /** 1,200 - 800 = 400 open; 398 paid, 2 written off */
  inv1Second: 398,
  /** The gross discount of 2.00 contains 0.33 output VAT. */
  writeOff: 1.67,
  inv2: { net: 500, gross: 600 },
  /** 750 - 600 */
  inv2Paid: 750,
  advance: 150,
  inv3: { net: 250, gross: 300 },
  advanceApplied: 100,
  /** 150 - 100 */
  advanceLeft: 50,
  inv4: { net: 250, gross: 300 },
  statementLine: 380,
  /** inv3 300 - 100 advance */
  splitInv3: 200,
  /** 380 - 200 */
  splitInv4: 180,
  /** 300 - 180 */
  inv4Open: 120,
  /** 800 + 398 + 750 */
  cash: 1_948,
  /** 1,000 + 380 */
  bankClosing: 1_380,
  /** 200 + 100 + 50 + 50 - 0.33 */
  vat: 399.67,
  /** 1,000 + 500 + 250 + 250 */
  revenue: 2_000,
  /** 2,000 - 1.67 */
  netProfit: 1_998.33,
} as const;

/** MT940 date (YYMMDD) and amount (comma decimals). */
const mt940Date = (day: string): string => day.slice(2).replaceAll("-", "");
const mt940Amount = (value: number): string =>
  value.toFixed(2).replace(".", ",");

describe("a month of a service company (XX)", () => {
  const cleanups: (() => Promise<void>)[] = [];
  let company: WorkflowCompany;
  let customerId = "";
  const invoices: string[] = [];

  const recordPayment = async (
    step: string,
    invoiceId: string,
    data: {
      amount: number;
      writeOffAccountId?: string;
      writeOffReason?: string;
      overpaymentAsAdvance?: boolean;
    },
  ): Promise<void> => {
    await ok(
      step,
      sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: recordPaymentDefinition.POST,
        user: company.admin,
        urlPathParams: { invoiceId },
        data: {
          method: ManualPaymentMethod.CASH,
          accountNodeId: company.accountId(XX.cash),
          ...data,
        },
      }),
    );
  };

  const invoiceStatus = async (
    invoiceId: string,
  ): Promise<string | undefined> =>
    (
      await db
        .select({ status: paymentInvoices.status })
        .from(paymentInvoices)
        .where(
          and(
            eq(paymentInvoices.id, invoiceId),
            eq(paymentInvoices.companyId, company.companyId),
          ),
        )
    )[0]?.status;

  /** A direct invoice of one 20% service line, sent (posted). */
  const createInvoice = async (step: string, net: number): Promise<string> => {
    const created = await ok(
      `${step} create`,
      sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: invoiceCreateDefinition.POST,
        user: company.admin,
        data: {
          companyId: company.companyId,
          partnerId: customerId,
          currency: "EUR",
          lineItems: [
            {
              description: "Consulting",
              quantity: 1,
              unitPrice: net,
              taxRate: 0.2,
            },
          ],
        },
      }),
    );
    await ok(
      `${step} send`,
      sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: invoiceSendDefinition.POST,
        user: company.admin,
        urlPathParams: { invoiceId: created.invoice.id },
        data: {},
      }),
    );
    return created.invoice.id;
  };

  beforeAll(async () => {
    company = await createWorkflowCompany({
      name: `WF services month ${crypto.randomUUID().slice(0, 8)}`,
      country: "XX",
      cleanups,
    });
    await ok(
      "opening balance apply",
      sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: openingApplyDefinition.POST,
        user: company.admin,
        data: {
          companyId: company.companyId,
          goLiveDate: new Date(company.periodStart),
          trialBalance: [
            "accountCode;debit;credit",
            `${XX.bank};${M.openingBank};0`,
            `${XX.capital};0;${M.openingBank}`,
          ].join("\n"),
          confirmed: true,
        },
      }),
    );
    const customer = await ok(
      "contact create (customer)",
      sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: contactCreateDefinition.POST,
        user: company.admin,
        data: {
          companyId: company.companyId,
          kind: PartnerKind.COMPANY,
          name: CUSTOMER,
          isCustomer: true,
          city: "Example City",
        },
      }),
    );
    customerId = customer.partner.id;
  }, TIMEOUT);

  afterAll(async () => {
    for (const cleanup of cleanups) {
      await cleanup();
    }
  }, TIMEOUT);

  it(
    "quote to invoice, a partial payment, then the rest with a small write-off",
    async () => {
      const service = await ok(
        "product create (service)",
        sendTestRequest({
          toolExecutionContext: undefined,
          endpoint: productCreateDefinition.POST,
          user: company.admin,
          data: {
            details: {
              companyId: company.companyId,
              name: "Process audit",
              type: ProductType.SERVICE,
              basePrice: M.inv1.net,
              currency: "EUR",
              defaultTaxRate: 0.2,
              imageUrl: undefined,
              isSubscription: false,
            },
          },
        }),
      );
      const estimate = await ok(
        "quote create",
        sendTestRequest({
          toolExecutionContext: undefined,
          endpoint: estimateCreateDefinition.POST,
          user: company.admin,
          data: {
            companyId: company.companyId,
            partnerId: customerId,
            currency: "EUR",
            lines: [
              {
                description: "Process audit",
                productId: service.result.id,
                quantity: 1,
                unitPrice: M.inv1.net,
                taxRate: 0.2,
              },
            ],
          },
        }),
      );
      const estimateId = estimate.estimate.id;
      await ok(
        "quote send",
        sendTestRequest({
          toolExecutionContext: undefined,
          endpoint: estimateSendDefinition.POST,
          user: company.admin,
          urlPathParams: { estimateId },
          data: {},
        }),
      );
      const accepted = await ok(
        "quote accept",
        sendTestRequest({
          toolExecutionContext: undefined,
          endpoint: estimateAcceptDefinition.POST,
          user: company.admin,
          urlPathParams: { estimateId },
        }),
      );
      const orderId =
        accepted.orderId ?? expect.unreachable("quote accept opened no order");
      const invoiced = await ok(
        "sales order invoice",
        sendTestRequest({
          toolExecutionContext: undefined,
          endpoint: salesInvoiceDefinition.POST,
          user: company.admin,
          urlPathParams: { orderId },
          data: { mode: SalesInvoiceMode.DELIVERED },
        }),
      );
      expectAmount("invoice 1 total", invoiced.invoice.total, M.inv1.gross);
      const inv1 = invoiced.invoice.invoiceId;
      invoices.push(inv1);
      await ok(
        "invoice 1 send",
        sendTestRequest({
          toolExecutionContext: undefined,
          endpoint: invoiceSendDefinition.POST,
          user: company.admin,
          urlPathParams: { invoiceId: inv1 },
          data: {},
        }),
      );

      await recordPayment("invoice 1 partial payment", inv1, {
        amount: M.inv1First,
      });
      expect(await invoiceStatus(inv1)).toBe(InvoiceStatus.OPEN);
      // AR = 1,200 - 800 = 400 = aging.
      expectAmount(
        "receivables aging after the partial payment",
        (await receivablesAging(company)).total,
        M.inv1.gross - M.inv1First,
      );
      await recordPayment("invoice 1 final payment with write-off", inv1, {
        amount: M.inv1Second,
        writeOffAccountId: company.accountId(XX.writeOff),
        writeOffReason: "Settlement discount on the invoice",
      });
      expect(await invoiceStatus(inv1)).toBe(InvoiceStatus.PAID);
      const tb = await trialBalance(company);
      expectAmount(
        "trial balance AR after invoice 1",
        tb.balance(XX.receivable),
        0,
      );
      expectAmount(
        "trial balance write-off account",
        tb.balance(XX.writeOff),
        M.writeOff,
      );
    },
    TIMEOUT,
  );

  it(
    "an overpayment kept as an advance, then partly applied to the next invoice",
    async () => {
      const inv2 = await createInvoice("invoice 2", M.inv2.net);
      invoices.push(inv2);
      await recordPayment("invoice 2 overpayment", inv2, {
        amount: M.inv2Paid,
        overpaymentAsAdvance: true,
      });
      expect(await invoiceStatus(inv2)).toBe(InvoiceStatus.PAID);

      const inv3 = await createInvoice("invoice 3", M.inv3.net);
      invoices.push(inv3);
      const available = await ok(
        "apply advance (read)",
        sendTestRequest({
          toolExecutionContext: undefined,
          endpoint: applyAdvanceDefinition.GET,
          user: company.admin,
          urlPathParams: { invoiceId: inv3 },
        }),
      );
      expectAmount(
        "advance available before applying",
        available.availableAdvance,
        M.advance,
      );
      const applied = await ok(
        "apply advance",
        sendTestRequest({
          toolExecutionContext: undefined,
          endpoint: applyAdvanceDefinition.POST,
          user: company.admin,
          urlPathParams: { invoiceId: inv3 },
          data: { amount: M.advanceApplied },
        }),
      );
      expectAmount("advance applied", applied.appliedAmount, M.advanceApplied);
      expectAmount(
        "invoice 3 open after the advance",
        applied.openAmount,
        M.splitInv3,
      );
      expectAmount(
        "advance left per customer",
        applied.availableAdvance,
        M.advanceLeft,
      );

      // The advance account holds exactly what the customer has left.
      const tb = await trialBalance(company);
      expectAmount(
        "trial balance customer advance",
        -tb.balance(XX.advance),
        M.advanceLeft,
      );
    },
    TIMEOUT,
  );

  it(
    "a bank statement line split across two invoices",
    async () => {
      const inv4 = await createInvoice("invoice 4", M.inv4.net);
      invoices.push(inv4);
      const inv3 = invoices[2] ?? expect.unreachable("invoice 3 missing");
      const bank = company.accountId(XX.bank);
      const today = isoDay(new Date());
      // The opening balance is dated the day before the first booking.
      const yesterday = isoDay(new Date(Date.now() - DAY_MS));
      const closing = M.openingBank + M.statementLine;
      const statement = [
        ":20:WF-SERVICES",
        ":25:WF-ACCOUNT",
        `:60F:C${mt940Date(yesterday)}EUR${mt940Amount(M.openingBank)}`,
        `:61:${mt940Date(today)}C${mt940Amount(M.statementLine)}NTRFNONREF//WF-SPLIT-1`,
        `:86:${CUSTOMER} invoices 3 and 4`,
        `:62F:C${mt940Date(today)}EUR${mt940Amount(closing)}`,
      ].join("\n");
      const imported = await ok(
        "bank statement import",
        sendTestRequest({
          toolExecutionContext: undefined,
          endpoint: bankImportDefinition.POST,
          user: company.admin,
          data: {
            companyId: company.companyId,
            accountId: bank,
            csv: statement,
            format: "mt940",
            autoMatch: false,
          },
        }),
      );
      expect(imported.imported).toBe(1);
      const list = await ok(
        "bank list (open lines)",
        sendTestRequest({
          toolExecutionContext: undefined,
          endpoint: bankListDefinition.GET,
          user: company.admin,
          data: {
            companyId: company.companyId,
            accountId: bank,
            status: "open",
            page: 1,
          },
        }),
      );
      expect(list.lines).toHaveLength(1);
      const lineId =
        list.lines[0]?.id ?? expect.unreachable("statement line missing");
      await ok(
        "bank split",
        sendTestRequest({
          toolExecutionContext: undefined,
          endpoint: bankSplitDefinition.POST,
          user: company.admin,
          data: {
            companyId: company.companyId,
            lineId,
            allocations: [
              {
                targetType: "invoice",
                targetId: inv3,
                amount: M.splitInv3.toFixed(2),
              },
              {
                targetType: "invoice",
                targetId: inv4,
                amount: M.splitInv4.toFixed(2),
              },
            ],
            confirm: true,
          },
        }),
      );
      expect(await invoiceStatus(inv3)).toBe(InvoiceStatus.PAID);
      expect(await invoiceStatus(inv4)).toBe(InvoiceStatus.OPEN);

      // Bank ledger = statement closing balance (1,000 + 380).
      const after = await ok(
        "bank list (after split)",
        sendTestRequest({
          toolExecutionContext: undefined,
          endpoint: bankListDefinition.GET,
          user: company.admin,
          data: {
            companyId: company.companyId,
            accountId: bank,
            status: "all",
            page: 1,
          },
        }),
      );
      const comparison =
        after.statementComparison ??
        expect.unreachable("bank list has no statement comparison");
      expectAmount(
        "statement closing balance",
        Number(comparison.closingBalance),
        M.bankClosing,
      );
      expectAmount(
        "bank ledger closing (statement view)",
        Number(comparison.ledgerClosing),
        M.bankClosing,
      );
      expectAmount(
        "statement closing difference",
        Number(comparison.closingDifference),
        0,
      );
      expectAmount(
        "bank account ledger",
        (await ledgerMovement(company, bank)).movement,
        M.bankClosing,
      );
    },
    TIMEOUT,
  );

  it(
    "cross-checks: aging buckets = AR = open invoices, advance account = advance left, bank = statement",
    async () => {
      const tb = await trialBalance(company);
      expect(tb.isBalanced).toBe(true);
      expectAmount("trial balance cash", tb.balance(XX.cash), M.cash);
      expectAmount("trial balance bank", tb.balance(XX.bank), M.bankClosing);
      expectAmount("trial balance AR", tb.balance(XX.receivable), M.inv4Open);
      expectAmount("trial balance VAT payable", -tb.balance(XX.vat), M.vat);
      expectAmount(
        "trial balance advance",
        -tb.balance(XX.advance),
        M.advanceLeft,
      );

      const aging = await receivablesAging(company);
      expectAmount("receivables aging total", aging.total, M.inv4Open);
      expectAmount("receivables aging buckets", aging.bucketSum, M.inv4Open);
      expectAmount("receivables aging items", aging.itemSum, M.inv4Open);
      expectAmount(
        "receivables aging per customer",
        aging.perCustomer.get(CUSTOMER),
        M.inv4Open,
      );
      expectAmount(
        "open invoices",
        await openInvoicesTotal(company),
        M.inv4Open,
      );

      const pl = await profitLoss(company);
      expectAmount("P&L revenue", pl.totalRevenue, M.revenue);
      expectAmount(
        "P&L write-off expense",
        pl.expense(XX.writeOff),
        M.writeOff,
      );
      expectAmount("P&L net profit", pl.netProfit, M.netProfit);
    },
    TIMEOUT,
  );
});

/**
 * Documents of a new German company, booked through the endpoints: every rate
 * and tax treatment on its own DATEV account, in both charts. Amounts are
 * computed by hand.
 */

import { afterAll, describe, expect, it } from "bun:test";
import { and, asc, eq } from "drizzle-orm";
import { db } from "next-vibe/database";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";

import {
  accountNodes,
  coaTemplateNodes,
  coaTemplates,
  journalEntryLines,
} from "@/chart-of-accounts/db";
import {
  AccountSubtype,
  AccountType,
  LineType,
} from "@/chart-of-accounts/enum";
import contactCreateDefinition from "@/contacts/partner/create/definition";
import { PartnerKind } from "@/contacts/enum";
import {
  createWorkflowCompany,
  ok,
  todayUtc,
  type WorkflowCompany,
} from "@/erp-workflows/tests/month-fixture";
import billApproveDefinition from "@/payment/bill/[billId]/approve/definition";
import billCreateDefinition from "@/payment/bill/create/definition";
import creditNoteDefinition from "@/payment/credit-note/create/definition";
import {
  paymentBills,
  paymentInvoiceReceipts,
  paymentInvoices,
} from "@/payment/db";
import { BillStatus, ManualPaymentMethod } from "@/payment/enum";
import recordPaymentDefinition from "@/payment/invoice/[invoiceId]/record-payment/definition";
import invoiceCreateDefinition from "@/payment/invoice/create/definition";
import {
  VatTreatment,
  type VatTreatmentValue,
} from "@/tax/compliance/enum";

const TIMEOUT = 300_000;
const cleanups: (() => Promise<void>)[] = [];

afterAll(async () => {
  for (const cleanup of cleanups) {
    await cleanup();
  }
}, TIMEOUT);

/** "S 1400 2888.10": debit or credit, account, amount, in booking order. */
async function bookedLines(journalEntryId: string | null): Promise<string[]> {
  const rows = await db
    .select({
      type: journalEntryLines.type,
      code: accountNodes.code,
      amount: journalEntryLines.amount,
    })
    .from(journalEntryLines)
    .innerJoin(accountNodes, eq(accountNodes.id, journalEntryLines.accountId))
    .where(eq(journalEntryLines.journalEntryId, journalEntryId ?? ""))
    .orderBy(asc(journalEntryLines.sortOrder));
  return rows.map(
    ({ type, code, amount }) =>
      `${type === LineType.DEBIT ? "S" : "H"} ${code} ${amount.toFixed(2)}`,
  );
}

async function invoiceEntry(invoiceId: string): Promise<string | null> {
  const [invoice] = await db
    .select({ entry: paymentInvoices.journalEntryId })
    .from(paymentInvoices)
    .where(eq(paymentInvoices.id, invoiceId));
  return invoice?.entry ?? null;
}

async function issueInvoice(
  company: WorkflowCompany,
  partnerId: string,
  lines: readonly { unitPrice: number; taxRate: number; quantity?: number }[],
  vatTreatment: typeof VatTreatmentValue = VatTreatment.DOMESTIC,
): Promise<string> {
  const created = await ok(
    "invoice create",
    sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: invoiceCreateDefinition.POST,
      user: company.admin,
      data: {
        companyId: company.companyId,
        partnerId,
        currency: "EUR",
        supplyDate: todayUtc(),
        vatTreatment,
        issueNow: true,
        lineItems: lines.map(({ unitPrice, taxRate, quantity }, index) => ({
          description: `Item ${index + 1}`,
          quantity: quantity ?? 1,
          unitPrice,
          taxRate,
        })),
      },
    }),
  );
  return created.invoice.id;
}

async function createPartner(company: WorkflowCompany): Promise<string> {
  const created = await ok(
    "contact create",
    sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: contactCreateDefinition.POST,
      user: company.admin,
      data: {
        companyId: company.companyId,
        kind: PartnerKind.COMPANY,
        isCustomer: true,
        isVendor: true,
        name: "Huis en Hout B.V.",
        country: "NL",
        vatNumber: "NL123456789B01",
        addressLine1: "Voorbeeldstraat 1",
        postalCode: "1011 AB",
        city: "Amsterdam",
      },
    }),
  );
  return created.partner.id;
}

const charts = [
  {
    chart: "DE_SKR03",
    bank: "1200",
    receivable: "1400",
    payable: "1600",
    sales19: "8400",
    sales7: "8300",
    salesEu: "8336",
    vat19: "1776",
    vat7: "1771",
    input19: "1576",
    input7: "1571",
    cost: "4900",
    discount: "8730",
  },
  {
    chart: "DE_SKR04",
    bank: "1800",
    receivable: "1200",
    payable: "3300",
    sales19: "4400",
    sales7: "4300",
    salesEu: "4336",
    vat19: "3806",
    vat7: "3801",
    input19: "1406",
    input7: "1401",
    cost: "6300",
    discount: "4730",
  },
] as const;

describe.each(charts)("$chart", (code) => {
  let company: WorkflowCompany;
  let partnerId: string;

  const issue = (
    lines: Parameters<typeof issueInvoice>[2],
    vatTreatment?: typeof VatTreatmentValue,
  ): Promise<string> => issueInvoice(company, partnerId, lines, vatTreatment);

  it(
    "books an invoice with two rates on two revenue and two tax accounts",
    async () => {
      company = await createWorkflowCompany({
        name: `DATEV ${code.chart} ${crypto.randomUUID().slice(0, 8)}`,
        country: "DE",
        chart: code.chart,
        cleanups,
      });
      partnerId = await createPartner(company);

      // 2400 + 19 % = 2856.00, 30 + 7 % = 32.10
      const mixed = await issue([
        { unitPrice: 2400, taxRate: 0.19 },
        { unitPrice: 15, quantity: 2, taxRate: 0.07 },
      ]);
      expect(await bookedLines(await invoiceEntry(mixed))).toEqual([
        `S ${code.receivable} 2888.10`,
        `H ${code.sales19} 2400.00`,
        `H ${code.sales7} 30.00`,
        `H ${code.vat19} 456.00`,
        `H ${code.vat7} 2.10`,
      ]);

      // One of the two items at 7 % comes back: only its accounts move.
      const credit = await ok(
        "credit note",
        sendTestRequest({
          toolExecutionContext: undefined,
          endpoint: creditNoteDefinition.POST,
          user: company.admin,
          data: {
            companyId: company.companyId,
            invoiceId: mixed,
            reason: "One item returned",
            lineItems: [
              {
                description: "Item 2",
                quantity: 1,
                unitPrice: 15,
                taxRate: 7,
              },
            ],
          },
        }),
      );
      expect(
        await bookedLines(await invoiceEntry(credit.creditNote.id)),
      ).toEqual([
        `H ${code.receivable} 16.05`,
        `S ${code.sales7} 15.00`,
        `S ${code.vat7} 1.05`,
      ]);
    },
    TIMEOUT,
  );

  it(
    "books a service to an EU business without tax on its own account",
    async () => {
      const service = await issue(
        [{ unitPrice: 1200, taxRate: 0 }],
        VatTreatment.EU_SERVICES_REVERSE_CHARGE,
      );
      expect(await bookedLines(await invoiceEntry(service))).toEqual([
        `S ${code.receivable} 1200.00`,
        `H ${code.salesEu} 1200.00`,
      ]);
    },
    TIMEOUT,
  );

  it(
    "takes the tax of a discount back from the account of its rate",
    async () => {
      // 100 + 7 % = 107.00, 2 % discount = 2.14 (2.00 net + 0.14 tax)
      const invoiceId = await issue([{ unitPrice: 100, taxRate: 0.07 }]);
      await ok(
        "record payment",
        sendTestRequest({
          toolExecutionContext: undefined,
          endpoint: recordPaymentDefinition.POST,
          user: company.admin,
          urlPathParams: { invoiceId },
          data: {
            amount: 104.86,
            method: ManualPaymentMethod.BANK_TRANSFER,
            receiptKey: crypto.randomUUID(),
            writeOffAccountId: company.accountId(code.discount),
            writeOffReason: "2 % discount",
          },
        }),
      );
      const [receipt] = await db
        .select({ entry: paymentInvoiceReceipts.journalEntryId })
        .from(paymentInvoiceReceipts)
        .where(eq(paymentInvoiceReceipts.invoiceId, invoiceId));
      expect(
        (await bookedLines(receipt?.entry ?? null)).toSorted(),
      ).toEqual(
        [
          `S ${code.bank} 104.86`,
          `S ${code.discount} 2.00`,
          `S ${code.vat7} 0.14`,
          `H ${code.receivable} 107.00`,
        ].toSorted(),
      );
    },
    TIMEOUT,
  );

  it(
    "books a bill with two rates on two input tax accounts",
    async () => {
      const bill = await ok(
        "bill create",
        sendTestRequest({
          toolExecutionContext: undefined,
          endpoint: billCreateDefinition.POST,
          user: company.admin,
          data: {
            companyId: company.companyId,
            vendorId: partnerId,
            supplierName: "Huis en Hout B.V.",
            billNumber: `B-${code.chart}`,
            billDate: todayUtc(),
            currency: "EUR",
            lineItems: [
              {
                description: "Boards",
                quantity: 1,
                unitPrice: 320.5,
                taxRate: 0.19,
              },
              {
                description: "Books",
                quantity: 1,
                unitPrice: 50,
                taxRate: 0.07,
              },
            ],
          },
        }),
      );
      await ok(
        "bill approve",
        sendTestRequest({
          toolExecutionContext: undefined,
          endpoint: billApproveDefinition.POST,
          user: company.admin,
          urlPathParams: { billId: bill.id },
          data: { expectedStatus: BillStatus.DRAFT, approveNow: true },
        }),
      );
      const [row] = await db
        .select({ entry: paymentBills.journalEntryId })
        .from(paymentBills)
        .where(eq(paymentBills.id, bill.id));
      // 320.50 x 19 % = 60.895 -> 60.90, 50 x 7 % = 3.50
      expect(await bookedLines(row?.entry ?? null)).toEqual([
        `S ${code.cost} 320.50`,
        `S ${code.cost} 50.00`,
        `S ${code.input19} 60.90`,
        `S ${code.input7} 3.50`,
        `H ${code.payable} 434.90`,
      ]);
    },
    TIMEOUT,
  );
});

it(
  "keeps booking by account type for a company with the first German chart",
  async () => {
    const company = await createWorkflowCompany({
      name: `First chart ${crypto.randomUUID().slice(0, 8)}`,
      country: "DE",
      cleanups,
      beforeChart: async (companyId) => {
        const [bank] = await db
          .select({ id: coaTemplateNodes.id })
          .from(coaTemplateNodes)
          .innerJoin(
            coaTemplates,
            eq(coaTemplates.id, coaTemplateNodes.templateId),
          )
          .where(
            and(eq(coaTemplates.country, "DE"), eq(coaTemplateNodes.code, "1200")),
          );
        await db.insert(accountNodes).values({
          companyId,
          templateNodeId: bank?.id,
          code: "1200",
          name: "Bank",
          type: AccountType.ASSET,
          subtype: AccountSubtype.BANK,
        });
      },
    });
    const invoiceId = await issueInvoice(
      company,
      await createPartner(company),
      [
        { unitPrice: 2400, taxRate: 0.19 },
        { unitPrice: 15, quantity: 2, taxRate: 0.07 },
      ],
    );
    // What the version before the DATEV charts booked for the same invoice.
    expect(await bookedLines(await invoiceEntry(invoiceId))).toEqual([
      "S 1400 2888.10",
      "H 4400 2430.00",
      "H 1740 458.10",
    ]);
  },
  TIMEOUT,
);

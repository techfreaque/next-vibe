import { InvoiceStatus } from "@/payment/enum";
import get from "@/payment/invoice/[invoiceId]/get/definition";
import list, {
  type InvoiceListResponseOutput,
} from "@/payment/invoice/list/definition";
import { OVERDUE_INVOICE_FILTER } from "@/payment/invoice/list/filters";

import { vatRate } from "../../samples/app-samples";
import { samplePlace } from "../../samples/place";
import type { SampleCompany } from "../company";
import { found, sampleAnswer, toLookAt } from "./answer";

type Invoice = InvoiceListResponseOutput["invoices"][number];
type InvoiceDetail = typeof get.GET.types.ResponseOutput;

/** What getting there costs, on every invoice. */
const VISIT = 35;

/** What was done, by the number of the invoice. */
const WORK: Record<
  number,
  "lifts" | "rooms" | "intercom" | "oven" | "garden" | "gate"
> = {
  1048: "lifts",
  1047: "rooms",
  1046: "intercom",
  1045: "oven",
  1044: "garden",
  1043: "gate",
};

function cents(value: number): number {
  return Math.round(value * 100) / 100;
}

/** What was done for the customer of an invoice, and the way there. */
function linesOf(
  { t, locale }: SampleCompany,
  { id, amount, invoiceSequenceNumber, createdAt }: Invoice,
): InvoiceDetail["lines"] {
  const work = WORK[invoiceSequenceNumber ?? 0] ?? "check";
  const rate = vatRate(samplePlace(locale));
  const net = cents(Number(amount) / (1 + rate));
  const tax = cents(Number(amount) - net);
  const visitTax = cents(VISIT * rate);
  return [
    {
      description: t(`tasks.${work}`),
      lineTotal: cents(net - VISIT),
      taxAmount: cents(tax - visitTax),
    },
    { description: t("products.visit"), lineTotal: VISIT, taxAmount: visitTax },
  ].map(({ description, lineTotal, taxAmount }, index) => ({
    id: `${id.slice(0, -2)}8${String(index)}`,
    description,
    productId: null,
    quantity: 1,
    unitPrice: lineTotal,
    taxRate: rate,
    taxAmount,
    lineTotal,
    sortOrder: index,
    createdAt,
    updatedAt: createdAt,
  }));
}

/** When money came in for an invoice, and how much of it. */
const receipts = new WeakMap<
  SampleCompany,
  Map<string, { amount: number; date: string }>
>();

/** Books money on an invoice, or takes it off again with a negative amount. */
export function settleInvoice(
  company: SampleCompany,
  invoiceId: string,
  amount: number,
  date?: string,
): void {
  const received = receipts.get(company) ?? new Map();
  receipts.set(company, received);
  if (date) {
    received.set(invoiceId, { amount, date });
  } else {
    received.delete(invoiceId);
  }
  const { invoices } = company.records;
  company.change({
    invoices: {
      ...invoices,
      invoices: invoices.invoices.map((invoice) => {
        if (invoice.id !== invoiceId) {
          return invoice;
        }
        const amountDue = cents(invoice.amountDue - amount);
        return {
          ...invoice,
          amountPaid: cents(invoice.amountPaid + amount),
          amountDue,
          status: amountDue > 0 ? InvoiceStatus.OPEN : InvoiceStatus.PAID,
          isOverdue: invoice.isOverdue && amountDue > 0,
        };
      }),
    },
  });
}

function receiptsOf(
  company: SampleCompany,
  invoice: Invoice,
): InvoiceDetail["receipts"] {
  const received = receipts.get(company)?.get(invoice.id);
  // The bank line that paid it, for what came in before the visitor did.
  const earlier = company.records.bank.lines.find(
    ({ isMatched, description, amount }) =>
      isMatched &&
      description === invoice.invoiceNumber &&
      Number(amount) !== received?.amount,
  );
  return [
    ...(received ? [received] : []),
    ...(earlier
      ? [{ amount: Number(earlier.amount), date: earlier.bookedDate }]
      : []),
  ].map(({ amount, date }, index) => ({
    entryId: `${invoice.id.slice(0, -2)}7${String(index)}`,
    entryNumber: `B-${String(invoice.invoiceSequenceNumber)}-${String(index + 1)}`,
    reference: invoice.invoiceNumber ?? null,
    date: new Date(`${date}T12:00:00Z`),
    amount,
    reversed: false,
    reversalDate: null,
    reversalEntryNumber: null,
    reversalReason: null,
  }));
}

export const invoiceAnswers = [
  sampleAnswer(list.GET, ({ records }, { data }) => {
    const invoices = records.invoices.invoices.filter(
      (invoice) =>
        found(data.search, invoice.customerName, invoice.invoiceNumber) &&
        (!data.status ||
          (data.status === OVERDUE_INVOICE_FILTER
            ? invoice.isOverdue
            : invoice.status === data.status)),
    );
    return { ...records.invoices, total: invoices.length, invoices };
  }),

  toLookAt(
    sampleAnswer(get.GET, (company, { urlPathParams }) => {
      const invoice = company.records.invoices.invoices.find(
        ({ id }) => id === urlPathParams.invoiceId,
      );
      if (!invoice) {
        return undefined;
      }
      const received = receiptsOf(company, invoice);
      return {
        id: invoice.id,
        companyId: invoice.companyId,
        companyName: invoice.companyName,
        canManage: false,
        canCreateCreditNote: false,
        invoiceNumber: invoice.invoiceNumber ?? null,
        invoiceSequenceNumber: invoice.invoiceSequenceNumber,
        customerId: null,
        customerName: invoice.customerName,
        currency: invoice.currency,
        status: invoice.status,
        amount: invoice.amount,
        amountPaid: invoice.amountPaid,
        amountDue: invoice.amountDue,
        invoiceDate: invoice.invoiceDate,
        dueDate: invoice.dueDate,
        paidAt:
          invoice.status === InvoiceStatus.PAID
            ? (received[0]?.date ?? invoice.updatedAt)
            : null,
        notes: null,
        journalEntryId: null,
        createdAt: invoice.createdAt,
        updatedAt: invoice.updatedAt,
        receipts: received,
        lines: linesOf(company, invoice),
      };
    }),
  ),
];

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";

import type { AppSamples } from "@/_pages/_components/samples/app-samples";
import { EstimateStatus, InvoiceStatus } from "@/payment/enum";
import { SalesInvoiceStatus } from "@/sales/enum";

import type { Field } from "../fields";
import { noon, SALE_INVOICE_ID, SALE_LINE_ID } from "./app-samples";
import { BOOKS } from "./books";
import { sampleCalendar } from "./calendar";
import { companyTexts } from "./company-texts";
import { LAST_INVOICE, PAYMENT_TERM } from "./ledger";
import { numbered } from "./numbers";

type Invoice = AppSamples["invoices"]["invoices"][number];
type BankLine = AppSamples["bank"]["lines"][number];

/** One sale, from the quote a customer said yes to until its money is there. */
export interface Sale {
  customer: string;
  total: number;
  currency: string;
  quoteId: string;
  lineCount: number;
  orderId?: string;
  /** Once it is out. A draft is none yet. */
  invoice?: Invoice;
  line?: BankLine;
}

/** The newest quote a customer said yes to, and what came of it. */
export function saleOf({
  quotes,
  salesOrders,
  invoices,
  bank,
}: AppSamples): Sale | undefined {
  const quote = quotes?.estimates.find(
    ({ status }) => status === EstimateStatus.ACCEPTED,
  );
  if (!quote) {
    return undefined;
  }
  const { id, customerName, total, currency, lineCount } = quote;
  const customer = customerName ?? "";
  return {
    customer,
    total,
    currency,
    quoteId: id,
    lineCount,
    orderId: salesOrders.orders.find(
      (row) => row.partnerName === customer && row.total === total,
    )?.id,
    invoice: invoices.invoices.find(
      (row) =>
        row.customerName === customer &&
        Number(row.amount) === total &&
        row.status !== InvoiceStatus.DRAFT,
    ),
    line: bank.lines.find(
      (row) => row.counterparty === customer && Number(row.amount) === total,
    ),
  };
}

function firstOf<T extends { id: string }>(
  rows: readonly T[],
  id: string | undefined,
): T[] {
  return rows.toSorted((a, b) => Number(b.id === id) - Number(a.id === id));
}

/**
 * The lists with this sale on top, each at its own moment: the invoice is out
 * and open, in the bank is its money. Once the visitor writes the invoice, they
 * show how far it has come.
 */
export function withSale(
  samples: AppSamples,
  field: Field,
  locale: CountryLanguage,
): AppSamples {
  const sale = saleOf(samples);
  if (!sale) {
    return samples;
  }
  const { quotes, salesOrders, invoices, bank } = samples;
  const t = companyTexts(field, locale);
  const today = sampleCalendar().day(0);
  const day = noon(today);
  const invoiceNumber = numbered(
    { t, books: BOOKS[field] },
    "invoice",
    LAST_INVOICE + 1,
  );
  const invoice: Invoice = sale.invoice ?? {
    companyId: samples.settings.id,
    companyName: samples.settings.name,
    id: SALE_INVOICE_ID,
    invoiceNumber,
    invoiceSequenceNumber: LAST_INVOICE + 1,
    customerId: null,
    customerName: sale.customer,
    currency: sale.currency,
    status: InvoiceStatus.OPEN,
    amount: sale.total.toFixed(2),
    invoiceDate: day,
    dueDate: new Date(day.getTime() + PAYMENT_TERM * 24 * 60 * 60 * 1000),
    notes: null,
    lineCount: sale.lineCount,
    amountPaid: 0,
    amountDue: sale.total,
    isOverdue: false,
    createdAt: day,
    updatedAt: day,
  };
  const line: BankLine | undefined = sale.invoice
    ? sale.line
    : {
        accountId: bank.selectedAccountId ?? "",
        accountName: bank.selectedAccountName ?? "",
        id: SALE_LINE_ID,
        transactionId: SALE_LINE_ID,
        bookedDate: today,
        currency: sale.currency,
        amount: sale.total.toFixed(2),
        counterparty: sale.customer,
        // It comes within seconds, or nobody would believe the day.
        description: `${invoiceNumber}. ${t("thanks")}`,
        isMatched: true,
        matchKind: "exact",
      };
  const others = invoices.invoices.filter(
    ({ id, customerName, amount, status }) =>
      id !== invoice.id &&
      !(
        status === InvoiceStatus.DRAFT &&
        customerName === sale.customer &&
        Number(amount) === sale.total
      ),
  );
  return {
    ...samples,
    quotes: quotes && {
      ...quotes,
      estimates: firstOf(quotes.estimates, sale.quoteId),
    },
    salesOrders: {
      ...salesOrders,
      orders: firstOf(salesOrders.orders, sale.orderId).map((order) =>
        order.id === sale.orderId
          ? { ...order, invoiceStatus: SalesInvoiceStatus.INVOICED }
          : order,
      ),
    },
    invoices: {
      ...invoices,
      total: others.length + 1,
      invoices: [invoice, ...others],
    },
    bank: {
      ...bank,
      lines: line
        ? [line, ...bank.lines.filter(({ id }) => id !== line.id)]
        : bank.lines,
    },
  };
}

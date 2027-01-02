import { InvoiceStatus } from "@/payment/enum";
import deliver from "@/payment/invoice/[invoiceId]/deliver/definition";
import get from "@/payment/invoice/[invoiceId]/get/definition";
import recordPayment from "@/payment/invoice/[invoiceId]/record-payment/definition";
import send from "@/payment/invoice/[invoiceId]/send/definition";
import removeLine from "@/payment/invoice/line/[lineId]/remove/definition";
import list, {
  type InvoiceListResponseOutput,
} from "@/payment/invoice/list/definition";
import { OVERDUE_INVOICE_FILTER } from "@/payment/invoice/list/filters";

import { OVEN_INVOICE_ID, productOf } from "../../samples/app-samples";
import { LAST_INVOICE, PAYMENT_TERM } from "../../samples/ledger";
import { numbered } from "../../samples/numbers";
import { samplePlace } from "../../samples/place";
import {
  cents,
  measured,
  onPaper,
  type Position,
  type Priced,
  priced,
} from "../../samples/pricing";
import type { SampleCompany } from "../company";
import {
  found,
  ONLY_IN_PROGRAM,
  pageOf,
  sampleAnswer,
  toLookAt,
} from "./answer";

type Invoice = InvoiceListResponseOutput["invoices"][number];
type InvoiceDetail = typeof get.GET.types.ResponseOutput;

/** What stands on the invoices the visitor made. */
const own = new WeakMap<SampleCompany, Map<string, Position[]>>();

/** Every paper of the visitor has its own record, after the ones of the sample. */
function draftId({ ledger, records }: SampleCompany): string {
  const before = records.invoices.invoices.length - ledger.sold.length;
  return `00000000-0000-4000-8000-${String(LAST_INVOICE + 1 + before).padStart(12, "0")}`;
}

/** A draft for a customer, as the program writes it out of an order. */
export function draftInvoice(
  company: SampleCompany,
  customerName: string,
  positions: Position[],
  dueDate: Date | undefined,
): { id: string; sums: Priced } {
  const { invoices } = company.records;
  // A draft has no number yet: it gets one when it goes out.
  const id = draftId(company);
  const sums = priced(company.shop, positions);
  const drafts = own.get(company) ?? new Map<string, Position[]>();
  own.set(company, drafts.set(id, positions));
  const now = new Date();
  company.change({
    invoices: {
      ...invoices,
      total: invoices.total + 1,
      invoices: [
        {
          companyId: company.companyId,
          companyName: company.records.settings.name,
          id,
          invoiceNumber: null,
          invoiceSequenceNumber: null,
          customerId: null,
          customerName,
          currency: samplePlace(company.locale).currency,
          status: InvoiceStatus.DRAFT,
          amount: sums.total.toFixed(2),
          invoiceDate: now,
          dueDate: dueDate ?? daysFrom(now, PAYMENT_TERM),
          notes: null,
          lineCount: positions.length,
          amountPaid: 0,
          amountDue: sums.total,
          isOverdue: false,
          createdAt: now,
          updatedAt: now,
        },
        ...invoices.invoices,
      ],
    },
  });
  return { id, sums };
}

function daysFrom(date: Date, days: number): Date {
  return new Date(date.getTime() + days * 24 * 60 * 60 * 1000);
}

function lineId(invoiceId: string, index: number): string {
  return `${invoiceId.slice(0, -5)}8${invoiceId.slice(-3)}${String(index)}`;
}

/** Takes a line off a draft of the visitor. */
function withoutLine(
  company: SampleCompany,
  line: string,
): Invoice | undefined {
  const { invoices } = company.records;
  const draft = invoices.invoices.find(
    ({ id, status }) =>
      status === InvoiceStatus.DRAFT &&
      [...(own.get(company)?.get(id) ?? []).keys()].some(
        (index) => lineId(id, index) === line,
      ),
  );
  if (!draft) {
    return undefined;
  }
  const left = [...(own.get(company)?.get(draft.id) ?? []).entries()]
    .filter(([index]) => lineId(draft.id, index) !== line)
    .map(([, entry]) => entry);
  own.get(company)?.set(draft.id, left);
  const { total } = priced(company.shop, left);
  const next = {
    ...draft,
    amount: total.toFixed(2),
    amountDue: total,
    lineCount: left.length,
  };
  company.change({
    invoices: {
      ...invoices,
      invoices: invoices.invoices.map((row) => (row === draft ? next : row)),
    },
  });
  return next;
}

function linesOf(
  company: SampleCompany,
  { id, invoiceSequenceNumber, createdAt }: Invoice,
): InvoiceDetail["lines"] {
  const positions =
    own.get(company)?.get(id) ??
    company.ledger.sold.find(({ number }) => number === invoiceSequenceNumber)
      ?.positions ??
    [];
  return priced(company.shop, positions).lines.map((line, index) => ({
    ...onPaper(line),
    ...measured(company.shop, line.good),
    productId: productOf(line.good),
    id: lineId(id, index),
    createdAt,
    updatedAt: createdAt,
  }));
}

/** Where the mail with the invoice goes. */
function addressOf(
  { records }: SampleCompany,
  customer: string | null,
): string | null {
  return (
    records.contacts.partners.find(({ name }) => name === customer)?.email ??
    null
  );
}

interface Received {
  amount: number;
  date: string;
  /** When the visitor booked it. */
  bookedAt: Date;
}

/** When money came in for an invoice, and how much of it, newest first. */
const receipts = new WeakMap<SampleCompany, Map<string, Received[]>>();

/** Books money on an invoice, or takes it off again with a negative amount. */
export function settleInvoice(
  company: SampleCompany,
  invoiceId: string,
  amount: number,
  date?: string,
): void {
  const received = receipts.get(company) ?? new Map<string, Received[]>();
  receipts.set(company, received);
  const before = received.get(invoiceId) ?? [];
  if (date) {
    received.set(invoiceId, [
      { amount, date, bookedAt: new Date() },
      ...before,
    ]);
  } else {
    const undone = before.find((receipt) => receipt.amount === -amount);
    received.set(
      invoiceId,
      before.filter((receipt) => receipt !== undone),
    );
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

/** The mails that went out with an invoice of the visitor. */
const mails = new WeakMap<
  SampleCompany,
  Map<string, NonNullable<InvoiceDetail["sentEmails"]>>
>();

function receiptsOf(
  company: SampleCompany,
  invoice: Invoice,
): InvoiceDetail["receipts"] {
  const received = receipts.get(company)?.get(invoice.id) ?? [];
  const earlier =
    company.ledger.sold.find(
      ({ number }) => number === invoice.invoiceSequenceNumber,
    )?.payments ?? [];
  return [
    ...received,
    ...earlier.map(({ amount, day }) => ({ amount, date: day })),
  ].map(({ amount, date }, index) => ({
    entryId: `${invoice.id.slice(0, -2)}7${String(index)}`,
    entryNumber: numbered(
      company,
      "entry",
      `${/\d+$/.exec(invoice.invoiceNumber ?? "")?.[0] ?? ""}-${String(index + 1)}`,
    ),
    reference: invoice.invoiceNumber ?? null,
    date: new Date(`${date}T12:00:00Z`),
    amount,
    reversed: false,
    reversalDate: null,
    reversalEntryNumber: null,
    reversalReason: null,
  }));
}

/** The hours on this invoice now carry its number. False where it has none. */
function billedHours(
  { records: { timesheets }, change }: SampleCompany,
  { id }: Invoice,
  invoiceNumber: string,
): boolean {
  if (!timesheets?.entries.some(({ invoiceId }) => invoiceId === id)) {
    return false;
  }
  change({
    timesheets: {
      ...timesheets,
      entries: timesheets.entries.map((entry) =>
        entry.invoiceId === id
          ? {
              ...entry,
              inDraft: false,
              invoiceNumber,
            }
          : entry,
      ),
    },
  });
  return true;
}

/**
 * The customer pays at once, without naming the invoice. So the last step of
 * the sale waits in the bank for the visitor.
 */
function payLater(
  company: SampleCompany,
  { amount, currency, customerName }: Invoice,
): void {
  const { bank } = company.records;
  const number = bank.lines.length;
  company.change({
    bank: {
      ...bank,
      total: bank.total + 1,
      lines: [
        {
          accountId: bank.selectedAccountId ?? "",
          accountName: bank.selectedAccountName ?? "",
          id: `00000000-0000-4000-8000-${String(3100 + number).padStart(12, "0")}`,
          transactionId: `sample-${String(number)}`,
          bookedDate: new Date().toISOString().slice(0, 10),
          currency,
          amount,
          counterparty: customerName ?? "",
          description: company.t("thanks"),
          isMatched: false,
        },
        ...bank.lines,
      ],
    },
  });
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
    const { rows, at } = pageOf(invoices, data);
    return {
      ...records.invoices,
      ...at,
      total: invoices.length,
      invoices: rows,
    };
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
        canManage: true,
        canCreateCreditNote: false,
        invoiceNumber: invoice.invoiceNumber ?? null,
        invoiceSequenceNumber: invoice.invoiceSequenceNumber,
        customerId: null,
        customerName: invoice.customerName,
        paymentAccounts: {
          bank: company.t("account"),
          cash: company.t("cash"),
        },
        currency: invoice.currency,
        status: invoice.status,
        amount: invoice.amount,
        amountPaid: invoice.amountPaid,
        amountDue: invoice.amountDue,
        invoiceDate: invoice.invoiceDate,
        dueDate: invoice.dueDate,
        paidAt:
          invoice.status === InvoiceStatus.PAID
            ? (receipts.get(company)?.get(invoice.id)?.[0]?.bookedAt ??
              received[0]?.date ??
              invoice.updatedAt)
            : null,
        notes: null,
        journalEntryId: null,
        createdAt: invoice.createdAt,
        updatedAt: invoice.updatedAt,
        receipts: received,
        lines: linesOf(company, invoice),
        sentEmails: mails.get(company)?.get(invoice.id),
      };
    }),
    // The visitor still has to send a draft.
    ({ records }, { invoiceId }) =>
      records.invoices.invoices.find(({ id }) => id === invoiceId)?.status !==
      InvoiceStatus.DRAFT,
  ),

  sampleAnswer(recordPayment.POST, (company, { data, urlPathParams }) => {
    const { invoiceId } = urlPathParams;
    const open = company.records.invoices.invoices.find(
      ({ id, status }) => id === invoiceId && status === InvoiceStatus.OPEN,
    );
    if (!open) {
      return undefined;
    }
    const amount = data.amount ?? 0;
    const inOther =
      data.paymentCurrency && data.paymentCurrency !== open.currency;
    if (inOther || amount <= 0 || amount > open.amountDue) {
      return ONLY_IN_PROGRAM;
    }
    settleInvoice(
      company,
      invoiceId,
      amount,
      (data.paidAt ?? new Date()).toISOString().slice(0, 10),
    );
    if (invoiceId === OVEN_INVOICE_ID && amount === open.amountDue) {
      company.finish("cash");
    }
    return { success: true, message: null };
  }),

  sampleAnswer(removeLine.POST, (company, { urlPathParams }) => {
    const invoice = withoutLine(company, urlPathParams.lineId);
    return invoice && { success: true, message: null, invoiceId: invoice.id };
  }),

  sampleAnswer(deliver.GET, (company, { urlPathParams }) => {
    const invoice = company.records.invoices.invoices.find(
      ({ id }) => id === urlPathParams.invoiceId,
    );
    return (
      invoice && {
        documentNumber: invoice.invoiceNumber ?? "",
        defaultRecipientEmail: addressOf(company, invoice.customerName),
        defaultRecipientName: invoice.customerName,
        eInvoice: samplePlace(
          company.locale,
        ).profile.eInvoicing.formats.includes("xrechnung"),
        deliveries: [],
      }
    );
  }),

  sampleAnswer(send.GET, ({ records }, { urlPathParams }) => {
    const invoice = records.invoices.invoices.find(
      ({ id }) => id === urlPathParams.invoiceId,
    );
    return (
      invoice && {
        id: invoice.id,
        number: invoice.invoiceNumber ?? "",
        viewUrl: `${records.settings.website ?? ""}/${invoice.invoiceNumber ?? ""}`,
        recipient: null,
        deliveryStatus: "ready" as const,
      }
    );
  }),

  sampleAnswer(send.POST, (company, { data, urlPathParams }) => {
    const { invoices } = company.records;
    const draft = invoices.invoices.find(
      ({ id, status }) =>
        id === urlPathParams.invoiceId && status === InvoiceStatus.DRAFT,
    );
    if (!draft) {
      return undefined;
    }
    const invoiceSequenceNumber =
      Math.max(
        ...invoices.invoices.map((row) => row.invoiceSequenceNumber ?? 0),
      ) + 1;
    const invoiceNumber = numbered(company, "invoice", invoiceSequenceNumber);
    company.change({
      invoices: {
        ...invoices,
        invoices: invoices.invoices.map((invoice) =>
          invoice === draft
            ? {
                ...draft,
                status: InvoiceStatus.OPEN,
                invoiceSequenceNumber,
                invoiceNumber,
              }
            : invoice,
        ),
      },
    });
    if (data.emailTo) {
      const sent = mails.get(company) ?? new Map();
      mails.set(
        company,
        sent.set(draft.id, [
          {
            id: `${draft.id}-mail`,
            sentAt: new Date().toISOString(),
            recipientEmail: data.emailTo,
          },
        ]),
      );
    }
    payLater(company, draft);
    if (!billedHours(company, draft, invoiceNumber)) {
      company.finish("quoteToInvoice");
    }
    return {
      success: true,
      message: null,
      viewUrl: null,
      emailedTo: data.emailTo ?? null,
    };
  }),
];

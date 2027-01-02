import type { CountryLanguage } from "next-vibe/core/i18n/core/config";

import type { AppSamples } from "@/_pages/_components/samples/app-samples";
import { formatPartnerCurrencyAmounts } from "@/contacts/partner/shared/balance";
import type candidates from "@/finance/bank/candidates/definition";
import { InvoiceStatus } from "@/payment/enum";
import { SalesInvoiceStatus } from "@/sales/enum";

import { sumOf } from "./pricing";

type BankLine = AppSamples["bank"]["lines"][number];

type Candidate = NonNullable<
  typeof candidates.GET.types.ResponseOutput.documentCandidates
>[number];
interface OpenPaper extends Pick<
  Candidate,
  "id" | "documentType" | "documentNumber" | "counterpartyName" | "currency"
> {
  due: number;
}

/**
 * The open invoices a payment could belong to, or the open bills a transfer
 * could have paid, the most likely one first.
 */
export function documentsFor(
  { invoices, bills }: Pick<AppSamples, "invoices" | "bills">,
  line: BankLine,
): Candidate[] {
  const amount = Number(line.amount);
  const open: OpenPaper[] =
    amount > 0
      ? invoices.invoices
          .filter(({ status }) => status === InvoiceStatus.OPEN)
          .map((invoice) => ({
            id: invoice.id,
            documentType: "invoice",
            documentNumber: invoice.invoiceNumber ?? "",
            counterpartyName: invoice.customerName ?? "",
            due: invoice.amountDue,
            currency: invoice.currency,
          }))
      : bills.bills.map((bill) => ({
          id: bill.id,
          documentType: "bill",
          documentNumber: bill.billNumber ?? "",
          counterpartyName: bill.supplierName,
          due: bill.openAmount ?? 0,
          currency: bill.currency,
        }));
  return open
    .filter(({ due }) => due > 0)
    .map(({ due, ...paper }) => ({
      ...paper,
      openAmount: due.toFixed(2),
      reasons: [
        ...(due === Math.abs(amount) ? (["amount"] as const) : []),
        ...(paper.counterpartyName === line.counterparty
          ? (["counterparty"] as const)
          : []),
      ],
    }))
    .toSorted((a, b) => b.reasons.length - a.reasons.length);
}

/** The program proposes a paper where both the name and the amount fit. */
function withSuggestion(
  samples: Pick<AppSamples, "invoices" | "bills">,
  line: BankLine,
): BankLine {
  const [best] = line.isMatched ? [] : documentsFor(samples, line);
  return best?.reasons?.length === 2
    ? {
        ...line,
        suggestion: {
          lineId: line.id,
          transactionId: line.transactionId,
          bookedDate: line.bookedDate,
          amount: line.amount,
          currency: line.currency,
          targetType: best.documentType,
          targetId: best.id,
          targetLabel: best.documentNumber,
          matchKind: "exact",
          basis: "amount_date",
          fee: 0,
          fx: 0,
          applied: false,
          canAccept: false,
        },
      }
    : { ...line, suggestion: undefined };
}

/**
 * What the tax adviser gets for the month: a booking for each paper (for one
 * the file is missing), two for the wages, and one for each payment that
 * belongs to something.
 */
function withBookings({
  taxAdviser: page,
  bank,
}: AppSamples): AppSamples["taxAdviser"] {
  return (
    page && {
      ...page,
      bookingCount:
        page.documentCount +
        1 +
        2 +
        bank.lines.filter(
          ({ bookedDate, isMatched }) =>
            isMatched && bookedDate >= page.fromOut && bookedDate <= page.toOut,
        ).length,
    }
  );
}

/**
 * What the program works out from the other records: what each contact owes and
 * is owed, and which invoice a payment belongs to. After every change again.
 */
export function settled(
  samples: AppSamples,
  locale: CountryLanguage,
): AppSamples {
  const { invoices, bills, salesOrders, bank, contacts } = samples;
  const amount = (values: readonly number[]): string | undefined => {
    const total = sumOf(values);
    return total > 0 && bank.selectedCurrency
      ? formatPartnerCurrencyAmounts(
          [{ currency: bank.selectedCurrency, amount: total }],
          locale,
        )
      : undefined;
  };
  return {
    ...samples,
    taxAdviser: withBookings(samples),
    bank: {
      ...bank,
      lines: bank.lines.map((line) => withSuggestion(samples, line)),
    },
    contacts: {
      ...contacts,
      partners: contacts.partners.map((partner) => ({
        ...partner,
        openBalance: amount(
          invoices.invoices
            .filter(
              ({ customerName, status }) =>
                customerName === partner.name && status === InvoiceStatus.OPEN,
            )
            .map(({ amountDue }) => amountDue),
        ),
        payable: amount(
          bills.bills
            .filter(({ supplierName }) => supplierName === partner.name)
            .map(({ openAmount }) => openAmount ?? 0),
        ),
        toBill: amount(
          salesOrders.orders
            .filter(
              ({ partnerName, invoiceStatus }) =>
                partnerName === partner.name &&
                invoiceStatus === SalesInvoiceStatus.TO_INVOICE,
            )
            .map(({ total }) => total),
        ),
      })),
    },
  };
}

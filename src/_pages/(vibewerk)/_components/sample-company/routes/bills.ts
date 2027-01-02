import get from "@/payment/bill/[billId]/get/definition";
import list, {
  type BillListResponseOutput,
} from "@/payment/bill/list/definition";
import { BillStatus, BillStatusDB } from "@/payment/enum";

import { BILL_LINES } from "../../samples/app-samples";
import type { SampleCompany } from "../company";
import { found, sampleAnswer, toLookAt } from "./answer";
import { fromCatalogue, type Priced, priced } from "./pricing";

type Bill = BillListResponseOutput["bills"][number];

/** The list also knows bills that wait for the bank. The sample has none. */
export function statusOf({ status }: Bill): (typeof BillStatusDB)[number] {
  return BillStatusDB.find((own) => own === status) ?? BillStatus.APPROVED;
}

function isOpen({ openAmount }: Bill): boolean {
  return (openAmount ?? 0) > 0;
}

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

function sumsOf(company: SampleCompany, { billNumber }: Bill): Priced {
  return priced(
    company,
    fromCatalogue(company, BILL_LINES[billNumber ?? ""] ?? [], "cost"),
  );
}

export const billAnswers = [
  sampleAnswer(list.GET, ({ records }, { data }) => {
    const soon = Date.now() + WEEK_MS;
    const bills = records.bills.bills.filter(
      (row) =>
        found(data.search, row.supplierName, row.billNumber) &&
        (!data.status || row.status === data.status) &&
        (!data.unpaid || isOpen(row)) &&
        (!data.overdue || row.isOverdue) &&
        (!data.dueInSevenDays ||
          (isOpen(row) && Number(row.dueDate) <= soon)) &&
        // Every bill of the sample is checked, and none came twice.
        !data.needsReview &&
        !data.duplicateReview,
    );
    return { ...records.bills, totalCount: bills.length, bills };
  }),

  toLookAt(
    sampleAnswer(get.GET, (company, { urlPathParams }) => {
      const { bills, contacts, purchasing } = company.records;
      const bill = bills.bills.find(({ id }) => id === urlPathParams.billId);
      if (!bill) {
        return undefined;
      }
      const { lines, subtotal, taxAmount } = sumsOf(company, bill);
      const order = purchasing.result.find(
        ({ vendorName, total }) =>
          vendorName === bill.supplierName && total === bill.billTotal,
      );
      const paid = bill.openAmount === 0;
      return {
        id: bill.id,
        companyId: company.companyId,
        companyName: bill.companyName,
        canManage: false,
        purchaseOrderId: order?.id ?? null,
        supplierName: bill.supplierName,
        supplierVatNumber:
          contacts.partners.find(({ name }) => name === bill.supplierName)
            ?.vatNumber ?? null,
        billNumber: bill.billNumber,
        billDate: bill.billDate,
        dueDate: bill.dueDate,
        currency: bill.currency,
        subtotal,
        taxAmount,
        total: bill.billTotal,
        status: statusOf(bill),
        notes: null,
        journalEntryId: null,
        paidAt: paid ? paidOn(company, bill) : null,
        amountPaid: paid ? bill.billTotal : 0,
        openAmount: bill.openAmount,
        amountCredited: 0,
        discount: { taken: 0 },
        creditNotes: [],
        createdAt: bill.createdAt,
        updatedAt: bill.createdAt,
        lines: lines.map((line, index) => ({
          id: `${bill.id.slice(0, -5)}7${bill.id.slice(-3)}${String(index)}`,
          description: line.description,
          quantity: line.quantity,
          unitPrice: line.unitPrice,
          taxRate: line.taxRate,
          taxAmount: line.taxAmount,
          lineTotal: line.net,
        })),
      };
    }),
  ),
];

/** The day the money left the account. */
function paidOn({ records }: SampleCompany, { billNumber }: Bill): Date | null {
  const line = records.bank.lines.find(
    ({ description }) => description === billNumber,
  );
  return line ? new Date(line.bookedDate) : null;
}

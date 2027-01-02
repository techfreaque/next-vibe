import get from "@/payment/bill/[billId]/get/definition";
import list, {
  type BillListResponseOutput,
} from "@/payment/bill/list/definition";
import { BillStatus, BillStatusDB } from "@/payment/enum";

import { noon } from "../../samples/app-samples";
import { found, pageOf, sampleAnswer, toLookAt } from "./answer";

type Bill = BillListResponseOutput["bills"][number];

/** The list also knows bills that wait for the bank. The sample has none. */
export function statusOf({ status }: Bill): (typeof BillStatusDB)[number] {
  return BillStatusDB.find((own) => own === status) ?? BillStatus.APPROVED;
}

function isOpen({ openAmount }: Bill): boolean {
  return (openAmount ?? 0) > 0;
}

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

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
    const { rows, at } = pageOf(bills, data);
    return {
      ...records.bills,
      ...at,
      totalCount: bills.length,
      bills: rows,
    };
  }),

  toLookAt(
    sampleAnswer(get.GET, (company, { urlPathParams }) => {
      const { bills, contacts, purchasing } = company.records;
      const bill = bills.bills.find(({ id }) => id === urlPathParams.billId);
      if (!bill) {
        return undefined;
      }
      const source = company.ledger.bought.find(
        ({ number }) => number === bill.billNumber,
      );
      if (!source) {
        return undefined;
      }
      const { lines, subtotal, taxAmount } = source.sums;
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
        paidAt: source.paidOn ? noon(source.paidOn) : null,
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

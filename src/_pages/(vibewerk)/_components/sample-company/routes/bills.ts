import accounts from "@/chart-of-accounts/account/list/definition";
import { AccountSubtype, AccountType } from "@/chart-of-accounts/enum";
import get from "@/payment/bill/[billId]/get/definition";
import pay from "@/payment/bill/[billId]/pay/definition";
import list, {
  type BillListResponseOutput,
} from "@/payment/bill/list/definition";
import { BillStatus, BillStatusDB } from "@/payment/enum";

import { noon } from "../../samples/app-samples";
import { newestBill } from "../../samples/ledger";
import { samplePlace } from "../../samples/place";
import { cents, onPaper } from "../../samples/pricing";
import type { SampleCompany } from "../company";
import {
  found,
  ONLY_IN_PROGRAM,
  pageOf,
  sampleAnswer,
  toLookAt,
} from "./answer";

type Bill = BillListResponseOutput["bills"][number];

/** The list also knows bills that wait for the bank. The sample has none. */
export function statusOf({ status }: Bill): (typeof BillStatusDB)[number] {
  return BillStatusDB.find((own) => own === status) ?? BillStatus.APPROVED;
}

function isOpen({ openAmount }: Bill): boolean {
  return (openAmount ?? 0) > 0;
}

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

/** The cash box. The bank account has its record on the bank screen. */
const CASH_ACCOUNT_ID = "00000000-0000-4000-8000-000000000032";

/** The day the visitor paid a bill. */
const paidByVisitor = new WeakMap<SampleCompany, Map<string, Date>>();

/** Takes money off what is open on a bill, or puts it back. */
export function settleBill(
  company: SampleCompany,
  billId: string,
  amount: number,
  paidAt?: Date,
): void {
  const { bills } = company.records;
  const bill = bills.bills.find(({ id }) => id === billId);
  if (!bill) {
    return;
  }
  const openAmount = cents((bill.openAmount ?? 0) - amount);
  if (paidAt) {
    const paid = paidByVisitor.get(company) ?? new Map<string, Date>();
    paidByVisitor.set(company, paid.set(bill.id, paidAt));
  }
  company.change({
    bills: {
      ...bills,
      bills: bills.bills.map((row) =>
        row === bill
          ? {
              ...bill,
              openAmount,
              status: openAmount > 0 ? BillStatus.APPROVED : BillStatus.PAID,
            }
          : row,
      ),
    },
  });
  if (bill.billNumber !== newestBill(company.ledger, "kabel")?.number) {
    return;
  }
  if (openAmount === 0) {
    company.finish("payBill");
  } else if (company.isDone("payBill")) {
    company.reopen("payBill");
  }
}

/** The transfer on the account that paid a bill is explained with it. */
function explainTransfer(company: SampleCompany, bill: Bill): void {
  const { bank } = company.records;
  company.change({
    bank: {
      ...bank,
      lines: bank.lines.map((line) =>
        !line.isMatched &&
        line.description === bill.billNumber &&
        Number(line.amount) === -bill.billTotal
          ? { ...line, isMatched: true, matchKind: "exact" }
          : line,
      ),
    },
  });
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
    const { rows, at } = pageOf(bills, data);
    return {
      ...records.bills,
      ...at,
      totalCount: bills.length,
      bills: rows,
    };
  }),

  /** Where money lies: what a bill can be paid from. */
  sampleAnswer(accounts.GET, ({ records, companyId, locale, t }, { data }) => {
    const { money } = samplePlace(locale).accounts;
    const all = [
      {
        id: records.bank.selectedAccountId ?? "",
        code: money.bank,
        name: t("account"),
        subtype: AccountSubtype.BANK,
      },
      {
        id: CASH_ACCOUNT_ID,
        code: money.cash,
        name: t("cash"),
        subtype: AccountSubtype.CASH,
      },
    ].filter(
      ({ name, code, subtype }) =>
        found(data.search, name, code) &&
        (!data.subtypes || data.subtypes.includes(subtype)),
    );
    return {
      total: all.length,
      accounts: all.map((account, sortOrder) => ({
        ...account,
        officialName: null,
        type: AccountType.ASSET,
        parentId: null,
        isPostable: true,
        isActive: true,
        isSystem: false,
        description: null,
        sortOrder,
        companyId,
      })),
    };
  }),

  sampleAnswer(pay.POST, (company, { data, urlPathParams }) => {
    const { bills } = company.records;
    const bill = bills.bills.find(
      (row) =>
        row.id === urlPathParams.billId &&
        statusOf(row) === BillStatus.APPROVED &&
        isOpen(row),
    );
    if (!bill) {
      return undefined;
    }
    const open = bill.openAmount ?? 0;
    const amount = data.amount ?? open;
    const inOther =
      data.paymentCurrency && data.paymentCurrency !== bill.currency;
    if (inOther || data.writeOffAccountId || amount > open) {
      return ONLY_IN_PROGRAM;
    }
    const openAmount = cents(open - amount);
    const paidAt = data.paidAt ?? new Date();
    settleBill(company, bill.id, amount, paidAt);
    if (openAmount === 0) {
      explainTransfer(company, bill);
    }
    return {
      status: openAmount > 0 ? BillStatus.APPROVED : BillStatus.PAID,
      paidAtResponse: openAmount > 0 ? null : paidAt,
      amountPaid: cents(bill.billTotal - openAmount),
      openAmount,
      writtenOff: 0,
      advance: 0,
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
        paidAt: source.paidOn
          ? noon(source.paidOn)
          : bill.openAmount === 0
            ? (paidByVisitor.get(company)?.get(bill.id) ?? null)
            : null,
        amountPaid: cents(bill.billTotal - (bill.openAmount ?? 0)),
        openAmount: bill.openAmount,
        amountCredited: 0,
        discount: { taken: 0 },
        creditNotes: [],
        createdAt: bill.createdAt,
        updatedAt: bill.createdAt,
        lines: lines.map((line, index) => ({
          id: `${bill.id.slice(0, -5)}7${bill.id.slice(-3)}${String(index)}`,
          ...onPaper(line),
        })),
      };
    }),
  ),
];

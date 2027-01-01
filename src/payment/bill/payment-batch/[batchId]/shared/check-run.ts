import "server-only";

import { asc, eq } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  type ErrorResponseType,
  ErrorResponseTypes,
  fail,
} from "next-vibe/core/route/response.schema";

import type { LedgerTransaction } from "@/chart-of-accounts/shared/ledger-write";
import { BillStatus } from "@/payment/enum";

import {
  type EarlyDiscount,
  isDiscountOver,
} from "../../../../payment-terms/early-discount";
import {
  loadPaymentPlan,
  todayIso,
} from "../../../payment-plan/shared/load-plan";
import {
  checkPayments,
  findPayingRuns,
  findPaymentWarnings,
} from "../../check-payments";
import {
  type PaymentBatch,
  type PaymentBatchItem,
  paymentBatchItems,
} from "../../db";
import { isOpenPaymentRun, type PaymentRunStage } from "../../enum";
import { scopedTranslation } from "../../i18n";
import {
  type BillOpenSnapshot,
  loadBillOpenSnapshots,
  unpaidRunCents,
} from "../../model";
import {
  bankPayDay,
  payDayWarnings,
  type PaymentProblem,
  paymentProblemText,
} from "../../problems";
import { amountToCents } from "../../sepa-pain001";

export interface CheckedRun {
  items: PaymentBatchItem[];
  /** The bills as the books know them now. */
  bills: Map<string, BillOpenSnapshot>;
  /** By bill. */
  problems: Map<string, PaymentProblem[]>;
  stage: PaymentRunStage;
}

/** The discount a line of the run keeps back. */
export function itemDiscount(
  item: Pick<PaymentBatchItem, "discountAmount" | "discountUntil">,
): EarlyDiscount | null {
  return item.discountAmount && item.discountUntil
    ? { cents: amountToCents(item.discountAmount), until: item.discountUntil }
    : null;
}

/**
 * What a line pays when it is brought up to date: one with a discount pays
 * what the terms allow on its pay day, any other its amount at most.
 */
export function payableToday(
  item: Pick<PaymentBatchItem, "amount" | "discountAmount" | "discountUntil">,
  openCents: number,
  /** What the terms give on the open amount. */
  allowed: EarlyDiscount | null,
  payDay: string,
): { amountCents: number; discount: EarlyDiscount | null } {
  if (!itemDiscount(item)) {
    return {
      amountCents: Math.min(amountToCents(item.amount), openCents),
      discount: null,
    };
  }
  const discount =
    allowed && !isDiscountOver(allowed.until, payDay) ? allowed : null;
  return { amountCents: openCents - (discount?.cents ?? 0), discount };
}

/** A run as it stands today: its bills, what is wrong, and whether it is paid. */
export async function checkRun(
  tx: LedgerTransaction,
  run: PaymentBatch,
): Promise<CheckedRun> {
  const items = await tx
    .select()
    .from(paymentBatchItems)
    .where(eq(paymentBatchItems.batchId, run.id))
    .orderBy(asc(paymentBatchItems.createdAt), asc(paymentBatchItems.id));
  const bills = await loadBillOpenSnapshots(
    tx,
    run.companyId,
    items.map((item) => item.billId),
  );
  const unpaid = items.filter(
    (item) => unpaidRunCents(item, bills.get(item.billId)?.openCents ?? 0) > 0,
  );
  const stage =
    run.status === "EXPORTED" && items.length > 0 && unpaid.length === 0
      ? "PAID"
      : run.status;
  const isOpen = isOpenPaymentRun(stage);
  const otherRuns = await findPayingRuns(
    tx,
    run.companyId,
    new Map(
      items.map(({ billId }) => [billId, bills.get(billId)?.openCents ?? 0]),
    ),
    run.id,
  );
  const payDay = bankPayDay(run.requestedExecutionDate, todayIso());
  const isLate = (discount: EarlyDiscount): boolean =>
    isOpen && isDiscountOver(discount.until, payDay);
  const found = await checkPayments(
    tx,
    run.companyId,
    (isOpen ? items : stage === "EXPORTED" ? unpaid : []).map((item) => {
      const bill = bills.get(item.billId);
      const discount = itemDiscount(item);
      return {
        billId: item.billId,
        billNumber: item.billNumber,
        supplierName: item.supplierName,
        vendorId: bill?.vendorId ?? null,
        iban: item.creditorIban,
        // A file that is out cannot take over a new account, so there the
        // question is only whether its own account was ever reviewed.
        supplierIban: isOpen
          ? (bill?.bankDetails.iban ?? null)
          : item.creditorIban,
        isApproved: bill?.status === BillStatus.APPROVED,
        hasReceipt: bill?.hasReceipt ?? false,
        isHeld: false,
        amountCents: amountToCents(item.amount),
        openCents: bill?.openCents ?? 0,
        otherRun: otherRuns.get(item.billId) ?? null,
        lostDiscount: discount && isLate(discount) ? discount : null,
      };
    }),
    run.debtorIban,
  );
  // Once the bank file is out, only a changed account still stops it.
  const problems = isOpen
    ? found
    : new Map(
        [...found].flatMap(([billId, list]) => {
          const open = list.filter(({ kind }) => kind === "unreviewedAccount");
          return open.length > 0 ? [[billId, open] as const] : [];
        }),
      );
  return { items, bills, problems, stage };
}

export interface RunWarnings {
  /** About the pay day, whatever the run pays. */
  day: PaymentProblem[];
  /** By bill. */
  bills: Map<string, PaymentProblem[]>;
}

/** What somebody should know before this run pays, or still can look up after. */
export async function findRunWarnings(
  tx: LedgerTransaction,
  run: PaymentBatch,
  { items, bills, stage }: CheckedRun,
): Promise<RunWarnings> {
  const today = todayIso();
  const isOpen = isOpenPaymentRun(stage);
  const plan = new Map(
    isOpen
      ? (await loadPaymentPlan(tx, run.companyId, today, run.id)).map(
          (row) => [row.billId, row] as const,
        )
      : [],
  );
  const day = {
    payDay: run.requestedExecutionDate,
    today,
    currency: run.currency,
  };
  const found = await findPaymentWarnings(
    tx,
    run.companyId,
    items.map((item) => ({
      billId: item.billId,
      supplierName: item.supplierName,
      vendorId: bills.get(item.billId)?.vendorId ?? null,
      iban: item.creditorIban,
      amountCents: amountToCents(item.amount),
      openCents: bills.get(item.billId)?.openCents ?? 0,
      dueDate: plan.get(item.billId)?.dueDate ?? null,
      discount: plan.get(item.billId)?.discount ?? null,
      keepsDiscount: itemDiscount(item) !== null,
    })),
    day,
  );
  if (isOpen) {
    return { day: payDayWarnings(day), bills: found };
  }
  // Once the money is on its way, only who confirmed the account still counts.
  return {
    day: [],
    bills: new Map(
      [...found].flatMap(([billId, list]) => {
        const kept = list.filter(({ kind }) => kind === "sharedConfirmed");
        return kept.length > 0 ? [[billId, kept] as const] : [];
      }),
    ),
  };
}

/** The refusal that names every bill and what is wrong with it. */
export function refusePayment(
  wrong: readonly {
    supplierName: string;
    billNumber: string | null;
    problems: readonly PaymentProblem[];
  }[],
  currency: string,
  locale: CountryLanguage,
): ErrorResponseType {
  const { t } = scopedTranslation.scopedT(locale);
  const kinds = wrong.flatMap(({ problems }) =>
    problems.map(({ kind }) => kind),
  );
  return fail({
    message: t("errors.solveFirst", {
      bills: wrong
        .map(
          ({ supplierName, billNumber, problems }) =>
            `${[supplierName, billNumber].filter(Boolean).join(", ")}: ${problems
              .map((problem) => paymentProblemText(problem, currency, locale))
              .join(" ")}`,
        )
        .join(" "),
    }),
    errorType: kinds.every(
      (kind) => kind === "noAccount" || kind === "invalidAccount",
    )
      ? ErrorResponseTypes.VALIDATION_ERROR
      : ErrorResponseTypes.CONFLICT,
  });
}

/** The refusal of a run with problems, undefined when nothing is wrong. */
export function refuseRun(
  run: PaymentBatch,
  { items, problems }: CheckedRun,
  locale: CountryLanguage,
): ErrorResponseType | undefined {
  return problems.size > 0
    ? refusePayment(
        items.flatMap((item) => {
          const found = problems.get(item.billId);
          return found ? [{ ...item, problems: found }] : [];
        }),
        run.currency,
        locale,
      )
    : undefined;
}

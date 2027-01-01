/** Which bills a new payment run offers, which are ticked, and why others stay out. */

import { nextBankingDay } from "../../../payment-terms/banking-day";
import { isDiscountOver } from "../../../payment-terms/early-discount";
import { PlanStatus } from "../../payment-plan/enum";
import type { PlanRowOut } from "../../payment-plan/shared/endpoint-basics";
import type { PaymentBatchCreateRequestOutput } from "./definition";

type RequestItem = NonNullable<
  PaymentBatchCreateRequestOutput["items"]
>[number];

/** Nothing has to be solved and no run has the bill yet. */
export function canGoIntoRun(
  row: Pick<PlanRowOut, "status" | "problems">,
): boolean {
  return row.status !== PlanStatus.IN_BATCH && row.problems.length === 0;
}

interface RunPlan {
  rows: PlanRowOut[];
  today: string;
  companyCurrency: string;
}

/** One run has one currency: the chosen one, else the company's if it has bills. */
export function runCurrencies(
  { rows, companyCurrency }: RunPlan,
  preselected: readonly string[] | undefined,
): { currencies: string[]; preferred: string } {
  const payable = rows.filter(canGoIntoRun);
  const currencies = [...new Set(payable.map((bill) => bill.currency))];
  const first = payable.find((bill) => preselected?.includes(bill.billId));
  return {
    currencies,
    preferred:
      first?.currency ??
      (currencies.includes(companyCurrency)
        ? companyCurrency
        : (currencies[0] ?? companyCurrency)),
  };
}

/**
 * The day a new run starts with: today if something is due, else the next day
 * the plan pays a bill, and always one on which banks work. Preselected bills
 * count alone, so none goes out early.
 */
export function firstPayDay(
  { rows, today }: RunPlan,
  currency: string,
  preselected: readonly string[] | undefined,
): string {
  const [first] = rows
    .filter(
      (bill) =>
        bill.currency === currency &&
        canGoIntoRun(bill) &&
        (!preselected || preselected.includes(bill.billId)),
    )
    .map((bill) => bill.plannedDate)
    .toSorted();
  return nextBankingDay(first && first > today ? first : today, currency);
}

/** After the last day of the discount the bill costs its full amount. */
function amountOnDay(bill: PlanRowOut, payDate: string): PlanRowOut {
  return !bill.manualAmount &&
    bill.discountAmount &&
    bill.discountUntil &&
    isDiscountOver(bill.discountUntil, payDate)
    ? { ...bill, plannedAmount: bill.openAmount }
    : bill;
}

/** The bills of one currency, sorted into what the form shows. */
export function runBills({
  rows,
  currency,
  payDate,
  preselected,
  inRun,
  picked,
}: {
  rows: PlanRowOut[];
  currency: string;
  payDate: string;
  preselected: readonly string[] | undefined;
  /** The bills of the run that is being changed: only they come ticked. */
  inRun: readonly string[] | undefined;
  picked: Readonly<Record<string, boolean>>;
}): Record<"due" | "later" | "toSolve" | "otherRun" | "chosen", PlanRowOut[]> {
  const bills = rows
    .filter((bill) => bill.currency === currency)
    .map((bill) => amountOnDay(bill, payDate));
  const payable = bills.filter(canGoIntoRun);
  const isDue = (bill: PlanRowOut): boolean =>
    preselected
      ? preselected.includes(bill.billId)
      : bill.plannedDate <= payDate || inRun?.includes(bill.billId) === true;
  return {
    due: payable.filter(isDue),
    later: payable.filter((bill) => !isDue(bill)),
    toSolve: bills.filter(
      (bill) =>
        bill.status !== PlanStatus.IN_BATCH &&
        // Paid by receipt: it only matters to who ticked it.
        (bill.status !== PlanStatus.AWAITING_BANK ||
          preselected?.includes(bill.billId) === true) &&
        bill.problems.length > 0,
    ),
    otherRun: bills.filter((bill) => bill.status === PlanStatus.IN_BATCH),
    chosen: payable.filter(
      (bill) =>
        picked[bill.billId] ??
        (inRun ? inRun.includes(bill.billId) : isDue(bill)),
    ),
  };
}

/** What the server pays: the planned amount and the reference typed in. */
export function runItems(
  chosen: readonly PlanRowOut[],
  purposes: Readonly<Record<string, string>>,
): RequestItem[] {
  return chosen.map(({ billId, plannedAmount }) => ({
    billId,
    amount: Number(plannedAmount),
    remittanceInfo: purposes[billId]?.trim() || undefined,
  }));
}

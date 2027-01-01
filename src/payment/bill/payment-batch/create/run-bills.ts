/** Which bills a new payment run offers, which are ticked, and why others stay out. */

import { canGoIntoRun } from "../../payment-plan/shared/blockers";
import type { PlanRowOut } from "../../payment-plan/shared/endpoint-basics";
import type { PaymentBatchCreateRequestOutput } from "./definition";

type RequestItem = NonNullable<
  PaymentBatchCreateRequestOutput["items"]
>[number];
export type PaymentDetails = Pick<
  RequestItem,
  "creditorIban" | "creditorBic" | "remittanceInfo"
>;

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
 * the plan pays a bill. Preselected bills count alone, so none goes out early.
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
  return first && first > today ? first : today;
}

/** The bills of one currency, sorted into what the form shows. */
export function runBills({
  rows,
  currency,
  payDate,
  preselected,
  picked,
}: {
  rows: PlanRowOut[];
  currency: string;
  payDate: string;
  preselected: readonly string[] | undefined;
  picked: Readonly<Record<string, boolean>>;
}): Record<"due" | "later" | "left" | "chosen", PlanRowOut[]> {
  const bills = rows.filter((bill) => bill.currency === currency);
  const payable = bills.filter(canGoIntoRun);
  const isDue = (bill: PlanRowOut): boolean =>
    preselected
      ? preselected.includes(bill.billId)
      : bill.plannedDate <= payDate;
  return {
    due: payable.filter(isDue),
    later: payable.filter((bill) => !isDue(bill)),
    left: bills.filter((bill) => !canGoIntoRun(bill)),
    chosen: payable.filter(
      (bill) =>
        picked[bill.billId] ??
        (isDue(bill) && (preselected !== undefined || bill.hasIban)),
    ),
  };
}

/** What the server pays: the planned amount and what someone typed in. */
export function runItems(
  chosen: readonly PlanRowOut[],
  details: Readonly<Record<string, PaymentDetails>>,
): RequestItem[] {
  return chosen.map((bill) => {
    const typed = details[bill.billId];
    return {
      billId: bill.billId,
      amount: Number(bill.plannedAmount),
      creditorIban: typed?.creditorIban?.trim() || undefined,
      creditorBic: typed?.creditorBic?.trim() || undefined,
      remittanceInfo: typed?.remittanceInfo?.trim() || undefined,
    };
  });
}

/** The booking behind a simple expense, and the way back from its lines. */

import { AccountSubtype, AccountType, LineType } from "../../enum";
import { journalLineType } from "../../shared/journal-validation";

/** Money leaves the company from here. */
export const PAID_FROM_SUBTYPES = [
  AccountSubtype.CASH,
  AccountSubtype.BANK,
] as const;

export function isPaidFrom(subtype: string | null): boolean {
  return PAID_FROM_SUBTYPES.some((allowed) => allowed === subtype);
}

/** Splits what was paid into cost and VAT, to the cent. */
export function splitGross(
  gross: number,
  taxRate: number,
): { net: number; tax: number } {
  const cents = Math.round(gross * 100);
  const taxCents = Math.round((cents * taxRate) / (1 + taxRate));
  return { net: (cents - taxCents) / 100, tax: taxCents / 100 };
}

export interface SimpleExpense {
  amount: number;
  accountId: string;
  paidFromAccountId: string;
  taxRate: number;
}

/**
 * Reads an entry as a simple expense: one cost, its VAT and one place the
 * money came from. Undefined when the lines say more than that.
 */
export function expenseFromLines(
  lines: readonly {
    accountId: string;
    accountType: string | null;
    subtype: string | null;
    lineType: string;
    amount: number;
    currency: string;
  }[],
  currency: string,
): SimpleExpense | undefined {
  const on = (side: string): typeof lines =>
    lines.filter(({ lineType }) => journalLineType(lineType) === side);
  const isTax = (line: (typeof lines)[number]): boolean =>
    line.subtype === AccountSubtype.VAT_RECEIVABLE;
  const [paid, ...morePaid] = on(LineType.CREDIT);
  const debits = on(LineType.DEBIT);
  const [cost, ...moreCosts] = debits.filter((line) => !isTax(line));
  const [tax, ...moreTax] = debits.filter(isTax);
  if (
    !paid ||
    !cost ||
    morePaid.length + moreCosts.length + moreTax.length > 0 ||
    cost.accountType !== AccountType.EXPENSE ||
    !isPaidFrom(paid.subtype) ||
    lines.some((line) => line.currency !== currency)
  ) {
    return undefined;
  }
  // Cents alone would give 19.05 %, so the nearest usual rate is tried first.
  const taxRate = tax
    ? Math.round((tax.amount / cost.amount) * 1000) / 1000
    : 0;
  const nearest = Math.round(taxRate * 200) / 200;
  const rate = [nearest, taxRate].find(
    (candidate) =>
      splitGross(paid.amount, candidate).tax === (tax?.amount ?? 0),
  );
  return rate === undefined
    ? undefined
    : {
        amount: paid.amount,
        accountId: cost.accountId,
        paidFromAccountId: paid.accountId,
        taxRate: rate,
      };
}

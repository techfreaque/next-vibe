import { amountToCents, centsToMajor } from "./model";

export const MONTHS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] as const;

/** Amount per account, January to December. */
export type BudgetPlan = Record<string, number[]>;

interface PlanLine {
  accountId: string;
  month: number;
  budgetAmount: number;
  note?: string | null;
}

export function planTotal(months: readonly number[] | undefined): number {
  return centsToMajor(
    (months ?? []).reduce((sum, amount) => sum + amountToCents(amount), 0),
  );
}

/** A year's amount in twelve equal months; December takes the odd cents. */
export function spreadOverYear(total: number): number[] {
  const cents = amountToCents(total);
  const share = Math.floor(cents / 12);
  return MONTHS.map((month) =>
    centsToMajor(month === 12 ? cents - share * 11 : share),
  );
}

export function planFromLines(lines: readonly PlanLine[]): BudgetPlan {
  const plan: BudgetPlan = {};
  for (const line of lines) {
    const months = (plan[line.accountId] ??= MONTHS.map(() => 0));
    months[line.month - 1] = line.budgetAmount;
  }
  return plan;
}

/** The plan as lines to save; notes already written on a line stay on it. */
export function planToLines(
  plan: BudgetPlan,
  saved: readonly PlanLine[],
): PlanLine[] {
  const notes = new Map(
    saved.map((line) => [`${line.accountId}:${line.month}`, line.note ?? null]),
  );
  return Object.entries(plan).flatMap(([accountId, months]) =>
    months.flatMap((budgetAmount, index) => {
      const note = notes.get(`${accountId}:${index + 1}`) ?? null;
      return budgetAmount > 0 || note
        ? [{ accountId, month: index + 1, budgetAmount, note }]
        : [];
    }),
  );
}

/** Last year's bookings as a plan. A credit balance cannot be planned. */
export function planFromLastYear(
  accounts: readonly { accountId: string; lastYear: readonly number[] }[],
): BudgetPlan {
  return Object.fromEntries(
    accounts
      .filter((account) => account.lastYear.some((amount) => amount > 0))
      .map((account) => [
        account.accountId,
        account.lastYear.map((amount) => Math.max(0, amount)),
      ]),
  );
}

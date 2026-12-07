import { bankUnits, formatUnits } from "./reconciliation-plan";
import type { StatementBalances, StatementSourceRow } from "./statement-format";

export function nextStatementDay(date: string): string {
  const day = new Date(`${date}T00:00:00Z`);
  day.setUTCDate(day.getUTCDate() + 1);
  return day.toISOString().slice(0, 10);
}

export function statementBalanceCheck(
  statement: StatementBalances,
  rows: readonly StatementSourceRow[],
): "balanceDetails" | "balanceMismatch" | undefined {
  const opening = bankUnits(statement.openingBalance);
  const closing = bankUnits(statement.closingBalance);
  if (
    opening === null ||
    closing === null ||
    statement.startDate > statement.endDate
  ) {
    return "balanceDetails";
  }
  let movement = BigInt(0);
  for (const row of rows) {
    const units = bankUnits(row.amount);
    if (
      units === null ||
      row.currency !== statement.currency ||
      row.bookedDate < statement.startDate ||
      row.bookedDate > statement.endDate
    ) {
      return "balanceDetails";
    }
    movement += units;
  }
  return opening + movement === closing ? undefined : "balanceMismatch";
}

export function statementMovement(statement: StatementBalances): string {
  return formatUnits(
    (bankUnits(statement.closingBalance) ?? BigInt(0)) -
      (bankUnits(statement.openingBalance) ?? BigInt(0)),
  );
}

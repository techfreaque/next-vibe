import "server-only";

import { and, between, eq, sql } from "drizzle-orm";
import { db } from "next-vibe/database";

import { bankUnits, formatUnits } from "../../bank/reconciliation-plan";
import type { BankFeedWindow } from "../adapter";
import { bankFeedDays } from "../db";
import type { BankFeedBalance } from "./balance";

type Writer = Pick<typeof db, "insert" | "update">;

export interface OutsideMovement {
  bookedDate: string;
  amount: string;
}

/** Sum movements per booking day; one amount that does not parse makes the whole result undefined. */
export function sumByDay(
  rows: readonly OutsideMovement[],
): Map<string, { units: bigint; count: number }> | undefined {
  const days = new Map<string, { units: bigint; count: number }>();
  for (const row of rows) {
    const units = bankUnits(row.amount);
    if (units === null) {
      return undefined;
    }
    const day = days.get(row.bookedDate) ?? { units: BigInt(0), count: 0 };
    days.set(row.bookedDate, {
      units: day.units + units,
      count: day.count + 1,
    });
  }
  return days;
}

/**
 * Replace the out-of-books totals for every booking day the window read in full. A window
 * re-reads the last seven days, so totals are recomputed from the bank's rows, never added up
 * twice. Rows dated after the window end are settled again by the next window.
 */
export async function replacePrivateDays(
  writer: Writer,
  mappingId: string,
  period: BankFeedWindow,
  rows: readonly OutsideMovement[],
): Promise<boolean> {
  const inside = rows.filter(
    ({ bookedDate }) => bookedDate >= period.from && bookedDate <= period.to,
  );
  const days = sumByDay(inside);
  if (!days) {
    return false;
  }
  await writer
    .update(bankFeedDays)
    .set({ privateSum: "0", privateCount: 0 })
    .where(
      and(
        eq(bankFeedDays.mappingId, mappingId),
        between(bankFeedDays.day, period.from, period.to),
      ),
    );
  for (const [day, total] of days) {
    const values = {
      privateSum: formatUnits(total.units),
      privateCount: total.count,
    };
    await writer
      .insert(bankFeedDays)
      .values({ mappingId, day, ...values })
      .onConflictDoUpdate({
        target: [bankFeedDays.mappingId, bankFeedDays.day],
        set: values,
      });
  }
  return true;
}

/** Add movements whose details are about to be erased (owner said private, or review expired). */
export async function addPrivateDays(
  writer: Writer,
  mappingId: string,
  rows: readonly OutsideMovement[],
): Promise<void> {
  const days = sumByDay(rows);
  if (!days) {
    return;
  }
  for (const [day, total] of days) {
    const sum = formatUnits(total.units);
    await writer
      .insert(bankFeedDays)
      .values({ mappingId, day, privateSum: sum, privateCount: total.count })
      .onConflictDoUpdate({
        target: [bankFeedDays.mappingId, bankFeedDays.day],
        set: {
          privateSum: sql`${bankFeedDays.privateSum} + ${sum}::numeric`,
          privateCount: sql`${bankFeedDays.privateCount} + ${total.count}`,
        },
      });
  }
}

export async function storeBankBalance(
  mappingId: string,
  balance: BankFeedBalance,
  now: Date,
): Promise<void> {
  const values = {
    closingBalance: balance.amount,
    balanceType: balance.type,
    balanceCurrency: balance.currency,
    balanceReadAt: now,
  };
  await db
    .insert(bankFeedDays)
    .values({ mappingId, day: balance.day, ...values })
    .onConflictDoUpdate({
      target: [bankFeedDays.mappingId, bankFeedDays.day],
      set: values,
    });
}

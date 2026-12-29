import "server-only";

import { and, eq, inArray, sql } from "drizzle-orm";
import type { db } from "next-vibe/database";

import { posOrders, posPayments, posRefunds } from "../../db";
import { PosOrderStatus, PosPaymentMethod } from "../../enum";

type PosReader =
  | typeof db
  | Parameters<Parameters<typeof db.transaction>[0]>[0];

export interface PosSessionCash {
  /** Cash kept from completed sales in this session (tendered minus change). */
  cashSalesTotal: number;
  /** Cash paid out of this session's drawer for refunds. */
  cashRefundsTotal: number;
  /** Opening float + cash sales - cash refunds. */
  expectedCash: number;
}

interface ShiftFloat {
  id: string;
  openingFloat: number;
}

/** The summed amount of one shift in ten-thousandths. */
function unitsOf(
  rows: readonly { id: string | null; total: string }[],
  id: string,
): number {
  return Math.round(
    Number(rows.find((row) => row.id === id)?.total ?? 0) * 10_000,
  );
}

/** Drawer math of several shifts at once, by shift id. */
export async function getPosSessionsCash(
  reader: PosReader,
  shifts: readonly ShiftFloat[],
): Promise<Map<string, PosSessionCash>> {
  const ids = shifts.map(({ id }) => id);
  const sales = await reader
    .select({
      id: posOrders.sessionId,
      total: sql<string>`sum(${posPayments.amount} - ${posPayments.change})`,
    })
    .from(posPayments)
    .innerJoin(posOrders, eq(posOrders.id, posPayments.orderId))
    .where(
      and(
        inArray(posOrders.sessionId, ids),
        eq(posOrders.status, PosOrderStatus.COMPLETED),
        eq(posPayments.method, PosPaymentMethod.CASH),
      ),
    )
    .groupBy(posOrders.sessionId);
  const refunds = await reader
    .select({
      id: posRefunds.sessionId,
      total: sql<string>`sum(${posRefunds.total})`,
    })
    .from(posRefunds)
    .where(
      and(
        inArray(posRefunds.sessionId, ids),
        eq(posRefunds.method, PosPaymentMethod.CASH),
      ),
    )
    .groupBy(posRefunds.sessionId);
  return new Map(
    shifts.map(({ id, openingFloat }) => {
      const salesUnits = unitsOf(sales, id);
      const refundUnits = unitsOf(refunds, id);
      return [
        id,
        {
          cashSalesTotal: salesUnits / 10_000,
          cashRefundsTotal: refundUnits / 10_000,
          expectedCash:
            (Math.round(openingFloat * 10_000) + salesUnits - refundUnits) /
            10_000,
        },
      ];
    }),
  );
}

/** Drawer math shared by session close, session get and cash refunds. */
export async function getPosSessionCash(
  reader: PosReader,
  sessionId: string,
  openingFloat: number,
): Promise<PosSessionCash> {
  const cash = await getPosSessionsCash(reader, [
    { id: sessionId, openingFloat },
  ]);
  return (
    cash.get(sessionId) ?? {
      cashSalesTotal: 0,
      cashRefundsTotal: 0,
      expectedCash: openingFloat,
    }
  );
}

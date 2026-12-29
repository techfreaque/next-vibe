import "server-only";

import { sql } from "drizzle-orm";

import { purchaseOrderLines, purchaseOrders } from "../db";

/** The share of the agreed price, including tax, for quantities still to arrive. */
export const outstandingLineValue = sql<number>`coalesce(round(
  ${purchaseOrderLines.lineTotal} *
  greatest(0, ${purchaseOrderLines.quantity} - ${purchaseOrderLines.quantityReceived}) /
  nullif(${purchaseOrderLines.quantity}, 0), 4
), 0)`.mapWith(Number);

export const outstandingOrderValue = sql<number>`(
  select coalesce(sum(${outstandingLineValue}), 0)
  from ${purchaseOrderLines}
  where ${purchaseOrderLines.poId} = ${purchaseOrders.id}
)`.mapWith(Number);

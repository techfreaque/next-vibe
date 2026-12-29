import "server-only";

import { sql } from "drizzle-orm";
import { z } from "zod";

import { purchaseOrderLines, purchaseOrders } from "../db";

const outstandingQuantity = sql`greatest(0, ${purchaseOrderLines.quantity} - ${purchaseOrderLines.quantityReceived})`;

/** The share of the agreed price, including tax, for quantities still to arrive. */
export const outstandingLineValue = sql<number>`coalesce(round(
  ${purchaseOrderLines.lineTotal} *
  ${outstandingQuantity} /
  nullif(${purchaseOrderLines.quantity}, 0), 4
), 0)`.mapWith(Number);

export const outstandingOrderValue = sql<number>`(
  select coalesce(sum(${outstandingLineValue}), 0)
  from ${purchaseOrderLines}
  where ${purchaseOrderLines.poId} = ${purchaseOrders.id}
)`.mapWith(Number);

/** One order row previews its first two outstanding products at any width. */
export const outstandingOrderItems = sql`(
  select coalesce(jsonb_agg(item), '[]'::jsonb)
  from (
    select jsonb_build_object(
      'description', ${purchaseOrderLines.description},
      'quantity', ${outstandingQuantity}
    ) as item
    from ${purchaseOrderLines}
    where ${purchaseOrderLines.poId} = ${purchaseOrders.id}
      and ${outstandingQuantity} > 0
    order by ${purchaseOrderLines.sortOrder}, ${purchaseOrderLines.id}
    limit 3
  ) as pending
)`.mapWith((value) => outstandingItemsSchema.parse(value));

const outstandingItemsSchema = z.array(
  z.object({ description: z.string(), quantity: z.number() }),
);
